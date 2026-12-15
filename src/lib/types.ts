export type SupplyCategory = "eco_packaging" | "artisan_craftware" | "clean_fuel";
export type DishType = "waakye_rice" | "kenkey" | "hot_soup_stew" | "khebab_grill";

export interface Supplier {
  id: string;
  business_name: string;
  category: SupplyCategory;
  accra_zone: string;
  whatsapp_phone: string;
  product_summary: string;
  unit_label: string;
  indicative_price_ghs: number;
  min_order_qty: number;
  badges: string[];
  melamine_free_attested: boolean;
  uses_sorted_feedstock: boolean;
  verified: boolean;
}

export interface VendorRequest {
  id: string;
  event_uuid: string;
  vendor_name: string;
  vendor_phone: string;
  dish_type: DishType;
  category: SupplyCategory;
  item_needed: string;
  weekly_qty: number;
  unit_label: string;
  accra_zone: string;
  delivery_mode: "walk_in" | "okada" | "aboboyaa";
  join_bulk_pool: boolean;
  has_sorted_backhaul: boolean;
  backhaul_stream?: string | null;
  status: "open" | "quoted" | "matched" | "closed";
  created_at: string;
}

export interface MatchRecord {
  id: string;
  event_uuid: string;
  vendor_name: string;
  supplier_name: string;
  supplier_whatsapp: string;
  item_needed: string;
  weekly_qty: number;
  unit_label: string;
  unit_price_ghs: number;
  accra_zone: string;
  eps_packs_displaced: number;
  sorted_backhaul_kg: number;
  sorting_workdays_supported: number;
  status: "connected" | "delivered" | "reordered";
  created_at: string;
  is_sample?: boolean;
}

export interface PackCheckResult {
  material: string;
  needs_bowl_physical_check: boolean;
  eps_ban_2027_legal: boolean;
  microwave_safe: boolean;
  hot_acidic_food_safe: boolean;
  recyclable_or_compostable: boolean;
  sorting_guidance: string;
  recommended_swap_category: SupplyCategory | "none";
  verdict_note: string;
}

export const ACCRA_ZONES = [
  "UG Night Market",
  "East Legon",
  "Madina Market",
  "Osu / Oxford St",
  "Ablekuma Central",
  "Chorkor / Jamestown",
];

export const SAMPLE_SUPPLIERS: Supplier[] = [
  {
    id: "00000000-0000-4000-8000-000000000101",
    business_name: "Accra Leaf & Bagasse Co-op",
    category: "eco_packaging",
    accra_zone: "Madina Market",
    whatsapp_phone: "233500000101",
    product_summary: "Unlined sugarcane bagasse clamshells & saline-washed waakye leaf bundles",
    unit_label: "pack",
    indicative_price_ghs: 1.35,
    min_order_qty: 100,
    badges: ["EPS-Free", "Unlined Compostable", "Saline-Washed"],
    melamine_free_attested: true,
    uses_sorted_feedstock: true,
    verified: true,
  },
  {
    id: "00000000-0000-4000-8000-000000000102",
    business_name: "Dodowa Clay & Asanka Guild",
    category: "artisan_craftware",
    accra_zone: "East Legon",
    whatsapp_phone: "233500000102",
    product_summary: "High-fired lead-free clay stew bowls, asanka, & solid wood servers",
    unit_label: "bowl",
    indicative_price_ghs: 28.0,
    min_order_qty: 20,
    badges: ["Lead-Free Ceramic", "Zero Melamine", "Local Artisan"],
    melamine_free_attested: true,
    uses_sorted_feedstock: false,
    verified: true,
  },
  {
    id: "00000000-0000-4000-8000-000000000103",
    business_name: "Coastal Husk Briquettes",
    category: "clean_fuel",
    accra_zone: "Ablekuma Central",
    whatsapp_phone: "233500000103",
    product_summary: "Carbonized coconut-shell briquettes (khebab/fish) & non-carb kenkey logs",
    unit_label: "kg",
    indicative_price_ghs: 4.4,
    min_order_qty: 50,
    badges: ["Sorted Husk Feedstock", "Sorters Paid", "Low Smoke"],
    melamine_free_attested: true,
    uses_sorted_feedstock: true,
    verified: true,
  },
];
