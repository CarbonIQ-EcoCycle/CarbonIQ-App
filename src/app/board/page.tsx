"use client";

import { useEffect, useState } from "react";
import { Layers, Recycle } from "lucide-react";
import { enqueueOrSend, supabase } from "@/lib/offlineQueue";
import type { SupplyCategory, VendorRequest } from "@/lib/types";

const SAMPLE_REQUESTS: VendorRequest[] = [
  {
    id: "req-1",
    event_uuid: "00000000-0000-4000-8000-000000000001",
    vendor_name: "Sister Akosua Waakye",
    vendor_phone: "233240000201",
    dish_type: "waakye_rice",
    category: "eco_packaging",
    item_needed: "Unlined Bagasse Clamshell (750ml)",
    weekly_qty: 500,
    unit_label: "packs",
    accra_zone: "UG Night Market",
    delivery_mode: "okada",
    join_bulk_pool: true,
    has_sorted_backhaul: true,
    backhaul_stream: "clean_pet",
    status: "open",
    created_at: new Date().toISOString(),
  },
  {
    id: "req-2",
    event_uuid: "00000000-0000-4000-8000-000000000002",
    vendor_name: "Legon Kenkey Collective",
    vendor_phone: "233240000202",
    dish_type: "kenkey",
    category: "clean_fuel",
    item_needed: "Non-Carbonized Decomposed-Waste Briquettes",
    weekly_qty: 180,
    unit_label: "kg",
    accra_zone: "UG Night Market",
    delivery_mode: "aboboyaa",
    join_bulk_pool: true,
    has_sorted_backhaul: true,
    backhaul_stream: "dry_corn_husks",
    status: "open",
    created_at: new Date().toISOString(),
  },
  {
    id: "req-3",
    event_uuid: "00000000-0000-4000-8000-000000000003",
    vendor_name: "East Legon Chop Bar",
    vendor_phone: "233240000203",
    dish_type: "hot_soup_stew",
    category: "artisan_craftware",
    item_needed: "Lead-Free Fired Clay Stew Bowls",
    weekly_qty: 60,
    unit_label: "bowls",
    accra_zone: "East Legon",
    delivery_mode: "okada",
    join_bulk_pool: false,
    has_sorted_backhaul: false,
    status: "open",
    created_at: new Date().toISOString(),
  },
];

export default function SupplierBoardPage() {
  const [requests, setRequests] = useState<VendorRequest[]>(SAMPLE_REQUESTS);
  const [isLive, setIsLive] = useState(false);
  const [filter, setFilter] = useState<SupplyCategory | "all">("all");
  const [selected, setSelected] = useState<VendorRequest | null>(null);
  const [unitPrice, setUnitPrice] = useState("1.30");
  const [melamineFree, setMelamineFree] = useState(false);
  const [offerBackhaul, setOfferBackhaul] = useState(true);
  const [quoteMsg, setQuoteMsg] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from("vendor_requests")
      .select("*")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data && data.length > 0) {
          setRequests(data as VendorRequest[]);
          setIsLive(true);
        }
      });
  }, []);

  const visible = filter === "all" ? requests : requests.filter((r) => r.category === filter);

  const pooledTotal = visible
    .filter((r) => r.join_bulk_pool && r.accra_zone === "UG Night Market")
    .reduce((sum, r) => sum + r.weekly_qty, 0);

  async function sendQuote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    if (!melamineFree) {
      setQuoteMsg("You must confirm zero melamine/resin and EPS-free compliance.");
      return;
    }

    const { synced } = await enqueueOrSend("supplier_quotes", {
      request_id: selected.id,
      supplier_id: "00000000-0000-4000-8000-000000000101",
      unit_price_ghs: Number(unitPrice),
      delivery_fee_ghs: 15,
      lead_time_hours: 24,
      melamine_free_confirmed: true,
      backhaul_pickup_offered: offerBackhaul,
      note: "Pay on delivery via MoMo or cash.",
    });

    setQuoteMsg(synced ? "Quote sent to vendor!" : "Quote queued locally â€” will sync when Supabase is connected.");
    setSelected(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold">Live Vendor Demand</h2>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#EEF6F2] text-[#193B33]">
          {isLive ? "Live Supabase" : "Sample Preview"}
        </span>
      </div>

      {pooledTotal > 0 && (
        <div className="rounded-xl bg-[#193B33] text-white p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#AEEDCB]">
            <Layers className="h-4 w-4" />
            Smart Bulk-Pool Â· UG Night Market
          </div>
          <p className="text-xs">
            <span className="font-mono font-bold">{pooledTotal} units/wk</span> pooled for single-trip delivery + sorted backhaul pickup.
          </p>
        </div>
      )}

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {(
          [
            ["all", "All"],
            ["eco_packaging", "Eco Packs"],
            ["artisan_craftware", "Craftware"],
            ["clean_fuel", "Briquettes"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border ${
              filter === id
                ? "bg-[#306D52] text-white border-[#306D52]"
                : "bg-white dark:bg-[#132924] border-[#D6E3DC] dark:border-[#24483F]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {quoteMsg && <p className="text-xs font-semibold text-[#306D52]">{quoteMsg}</p>}

      <div className="space-y-2.5">
        {visible.map((req) => (
          <div
            key={req.id}
            className="rounded-xl border border-[#D6E3DC] dark:border-[#24483F] bg-white dark:bg-[#132924] p-3.5 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold">{req.item_needed}</h3>
                <p className="text-xs text-[#4A635C] dark:text-[#A8C7BC]">
                  {req.vendor_name} Â· {req.accra_zone}
                </p>
              </div>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#EEF6F2] text-[#193B33]">
                {req.weekly_qty} {req.unit_label}/wk
              </span>
            </div>

            {req.has_sorted_backhaul && (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#306D52] dark:text-[#AEEDCB]">
                <Recycle className="h-3.5 w-3.5" />
                Pre-sorted backhaul ready ({req.backhaul_stream?.replace(/_/g, " ")}) â€” earn hub gate payout
              </div>
            )}

            <button
              onClick={() => {
                setSelected(req);
                setMelamineFree(false);
                setQuoteMsg("");
              }}
              className="w-full rounded-lg bg-[#193B33] text-white py-2 text-xs font-bold"
            >
              Send Quote
            </button>
          </div>
        ))}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center">
          <form
            onSubmit={sendQuote}
            className="w-full max-w-md rounded-t-2xl bg-white dark:bg-[#10221E] p-5 space-y-3"
          >
            <h3 className="text-sm font-bold">Quote for {selected.vendor_name}</h3>
            <p className="text-xs text-[#4A635C]">
              {selected.weekly_qty} {selected.unit_label}/wk Â· {selected.item_needed}
            </p>
            <label className="block text-xs font-semibold">
              Unit Price (GHS / {selected.unit_label})
              <input
                type="number"
                step="0.05"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D6E3DC] px-3 py-2 font-mono text-sm bg-transparent"
              />
            </label>

            <label className="flex items-start gap-2 text-xs font-medium text-[#193B33] dark:text-[#AEEDCB]">
              <input
                type="checkbox"
                checked={melamineFree}
                onChange={(e) => setMelamineFree(e.target.checked)}
                className="mt-0.5"
              />
              <span>I attest this batch is 100% EPS-free, lead-free, and contains ZERO melamine/bamboo-resin.</span>
            </label>

            {selected.has_sorted_backhaul && (
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={offerBackhaul}
                  onChange={(e) => setOfferBackhaul(e.target.checked)}
                />
                <span>Collect vendor&apos;s pre-sorted waste on return trip to EcoCycle hub</span>
              </label>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-[#D6E3DC] py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-[#306D52] text-white py-2 text-xs font-bold">
                Submit Quote
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
