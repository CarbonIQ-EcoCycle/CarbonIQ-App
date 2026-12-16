drop policy if exists "Insert suppliers" on public.suppliers;
create policy "Insert suppliers" on public.suppliers
  for insert with check (true);

drop policy if exists "Update vendor requests" on public.vendor_requests;
create policy "Update vendor requests" on public.vendor_requests
  for update using (true) with check (true);

drop policy if exists "Update supplier quotes" on public.supplier_quotes;
create policy "Update supplier quotes" on public.supplier_quotes
  for update using (true) with check (true);

drop policy if exists "Update matches" on public.matches;
create policy "Update matches" on public.matches
  for update using (true) with check (true);
