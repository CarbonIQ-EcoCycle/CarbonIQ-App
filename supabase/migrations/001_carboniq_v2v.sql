-- ============================================================================
-- CarbonIQ v2: Vendor-to-Vendor Green Supply, Pack Safety & Sorting-Jobs Schema
-- Non-custodial (Ghana Act 987): settlement occurs off-platform (WhatsApp/POD)
-- ============================================================================

create extension if not exists "pgcrypto";

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  business_name text not null,
  category text not null check (category in ('eco_packaging', 'artisan_craftware', 'clean_fuel')),
  accra_zone text not null,
  whatsapp_phone text not null,
  product_summary text not null,
  unit_label text not null,
  indicative_price_ghs numeric(10,2) not null check (indicative_price_ghs > 0),
  min_order_qty integer not null default 50,
  badges text[] not null default '{}',
  melamine_free_attested boolean not null default true,
  uses_sorted_feedstock boolean not null default false,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  constraint craftware_must_be_melamine_free
    check (category <> 'artisan_craftware' or melamine_free_attested = true)
);

create table if not exists public.batch_manifests (
  id uuid primary key default gen_random_uuid(),
  batch_code text unique not null,
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  origin_zone text not null,
  stream_type text not null check (
    stream_type in ('corn_husks', 'coconut_shells', 'waakye_leaves', 'clean_pet', 'clay_wood_craft')
  ),
  sorted_input_kg numeric(10,2) not null check (sorted_input_kg > 0),
  contamination_reject_pct numeric(5,2) not null default 0 check (contamination_reject_pct between 0 and 100),
  sorters_paid_count integer not null default 1 check (sorters_paid_count >= 1),
  workdays_created numeric(6,2) not null default 1.0 check (workdays_created > 0),
  ecocycle_hub_ref text,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.vendor_requests (
  id uuid primary key default gen_random_uuid(),
  event_uuid uuid unique not null,
  user_id uuid references auth.users(id) on delete set null,
  vendor_name text not null,
  vendor_phone text not null,
  dish_type text not null check (
    dish_type in ('waakye_rice', 'kenkey', 'hot_soup_stew', 'khebab_grill')
  ),
  category text not null check (category in ('eco_packaging', 'artisan_craftware', 'clean_fuel')),
  item_needed text not null,
  weekly_qty integer not null check (weekly_qty > 0),
  unit_label text not null default 'packs',
  accra_zone text not null,
  delivery_mode text not null default 'okada' check (delivery_mode in ('walk_in', 'okada', 'aboboyaa')),
  join_bulk_pool boolean not null default true,
  has_sorted_backhaul boolean not null default false,
  backhaul_stream text,
  status text not null default 'open' check (status in ('open', 'quoted', 'matched', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.supplier_quotes (
  id uuid primary key default gen_random_uuid(),
  event_uuid uuid unique not null,
  request_id uuid not null references public.vendor_requests(id) on delete cascade,
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  batch_manifest_id uuid references public.batch_manifests(id) on delete set null,
  unit_price_ghs numeric(10,2) not null check (unit_price_ghs > 0),
  delivery_fee_ghs numeric(10,2) not null default 0,
  lead_time_hours integer not null default 24,
  melamine_free_confirmed boolean not null default true,
  backhaul_pickup_offered boolean not null default false,
  note text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  constraint quote_must_confirm_melamine_free check (melamine_free_confirmed = true)
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  event_uuid uuid unique not null,
  request_id uuid not null references public.vendor_requests(id) on delete cascade,
  quote_id uuid not null references public.supplier_quotes(id) on delete cascade,
  eps_packs_displaced integer not null default 0,
  sorted_backhaul_kg numeric(10,2) not null default 0,
  sorting_workdays_supported numeric(6,2) not null default 0,
  status text not null default 'connected' check (status in ('connected', 'delivered', 'reordered')),
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.pack_checks (
  id uuid primary key default gen_random_uuid(),
  event_uuid uuid unique not null,
  accra_zone text,
  detected_material text not null,
  bowl_physical_check text check (bowl_physical_check in ('heavy_ceramic', 'light_melamine', 'pp_plastic', 'not_applicable')),
  eps_ban_2027_legal boolean not null,
  microwave_safe boolean not null,
  recyclable_or_compostable boolean not null,
  verdict_summary text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_vendor_requests_zone_status on public.vendor_requests (accra_zone, status, category);
create index if not exists idx_suppliers_zone_cat on public.suppliers (accra_zone, category);
create index if not exists idx_matches_created on public.matches (created_at desc);

alter table public.suppliers enable row level security;
alter table public.batch_manifests enable row level security;
alter table public.vendor_requests enable row level security;
alter table public.supplier_quotes enable row level security;
alter table public.matches enable row level security;
alter table public.pack_checks enable row level security;

create policy "Public read suppliers" on public.suppliers for select using (true);
create policy "Public read batch manifests" on public.batch_manifests for select using (true);
create policy "Public read open requests" on public.vendor_requests for select using (true);
create policy "Public read quotes" on public.supplier_quotes for select using (true);
create policy "Public read matches" on public.matches for select using (true);

create policy "Insert vendor requests" on public.vendor_requests for insert with check (true);
create policy "Insert supplier quotes" on public.supplier_quotes for insert with check (true);
create policy "Insert matches" on public.matches for insert with check (true);
create policy "Insert pack checks" on public.pack_checks for insert with check (true);

-- Seed 3 initial vetted Accra suppliers (safe to re-run)
insert into public.suppliers (
  id, business_name, category, accra_zone, whatsapp_phone, product_summary,
  unit_label, indicative_price_ghs, min_order_qty, badges,
  melamine_free_attested, uses_sorted_feedstock, verified
) values
(
  '00000000-0000-4000-8000-000000000101',
  'Accra Leaf & Bagasse Co-op', 'eco_packaging', 'Madina Market', '233500000101',
  'Unlined sugarcane bagasse clamshells & saline-washed waakye leaf bundles',
  'pack', 1.35, 100, array['EPS-Free','Unlined Compostable','Saline-Washed'],
  true, true, true
),
(
  '00000000-0000-4000-8000-000000000102',
  'Dodowa Clay & Asanka Guild', 'artisan_craftware', 'East Legon', '233500000102',
  'High-fired lead-free clay stew bowls, asanka, & solid wood servers',
  'bowl', 28.00, 20, array['Lead-Free Ceramic','Zero Melamine','Local Artisan'],
  true, false, true
),
(
  '00000000-0000-4000-8000-000000000103',
  'Coastal Husk Briquettes', 'clean_fuel', 'Ablekuma Central', '233500000103',
  'Carbonized coconut-shell briquettes (khebab/fish) & non-carb kenkey logs',
  'kg', 4.40, 50, array['Sorted Husk Feedstock','Sorters Paid','Low Smoke'],
  true, true, true
)
on conflict (id) do nothing;
