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

export interface SupplierQuoteItem {
  id: string;
  event_uuid: string;
  request_id: string;
  supplier_id: string;
  unit_price_ghs: number;
  delivery_fee_ghs: number;
  lead_time_hours: number;
  melamine_free_confirmed: boolean;
  backhaul_pickup_offered: boolean;
  note?: string | null;
  status: "pending" | "accepted" | "declined";
  created_at: string;
  supplier_name: string;
  supplier_zone: string;
  supplier_whatsapp: string;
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
