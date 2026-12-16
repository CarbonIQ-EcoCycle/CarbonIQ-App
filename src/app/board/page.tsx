"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Layers, Recycle } from "lucide-react";
import { enqueueOrSend, supabase } from "@/lib/offlineQueue";
import type { Supplier, SupplyCategory, VendorRequest } from "@/lib/types";

export default function SupplierBoardPage() {
  const [requests, setRequests] = useState<VendorRequest[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<SupplyCategory | "all">("all");
  const [selected, setSelected] = useState<VendorRequest | null>(null);
  const [supplierId, setSupplierId] = useState("");
  const [unitPrice, setUnitPrice] = useState("1.30");
  const [melamineFree, setMelamineFree] = useState(false);
  const [offerBackhaul, setOfferBackhaul] = useState(true);
  const [quoteMsg, setQuoteMsg] = useState("");

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    Promise.all([
      supabase.from("vendor_requests").select("*").eq("status", "open").order("created_at", { ascending: false }),
      supabase.from("suppliers").select("*").order("business_name", { ascending: true }),
    ]).then(([reqRes, supRes]) => {
      if (reqRes.data) setRequests(reqRes.data as VendorRequest[]);
      if (supRes.data) {
        const list = supRes.data as Supplier[];
        setSuppliers(list);
        if (list.length > 0) setSupplierId(list[0].id);
      }
      setLoading(false);
    });
  }, []);

  const visible = filter === "all" ? requests : requests.filter((r) => r.category === filter);

  const zonePools = visible.reduce<Record<string, number>>((acc, r) => {
    if (r.join_bulk_pool) {
      acc[r.accra_zone] = (acc[r.accra_zone] || 0) + Number(r.weekly_qty);
    }
    return acc;
  }, {});
  const activePools = Object.entries(zonePools);

  async function sendQuote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    if (!supplierId) {
      setQuoteMsg("Register at least one supplier in Supabase before submitting a quote.");
      return;
    }
    if (!melamineFree) {
      setQuoteMsg("You must confirm zero melamine/resin and EPS-free compliance.");
      return;
    }

    const { synced } = await enqueueOrSend("supplier_quotes", {
      request_id: selected.id,
      supplier_id: supplierId,
      unit_price_ghs: Number(unitPrice),
      delivery_fee_ghs: 15,
      lead_time_hours: 24,
      melamine_free_confirmed: true,
      backhaul_pickup_offered: offerBackhaul,
      note: "Pay on delivery via MoMo or cash.",
    });

    setQuoteMsg(synced ? "Quote saved to Supabase." : "Quote queued locally - will sync when online.");
    setSelected(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold">Live Vendor Demand</h2>
          <p className="text-xs text-[#4A635C] dark:text-[#A8C7BC]">
            Real open supply requests submitted by Accra food vendors (zero placeholder data).
          </p>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#EEF6F2] text-[#193B33]">
          {requests.length} Live Requests
        </span>
      </div>

      {activePools.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activePools.map(([zone, total]) => (
            <div key={zone} className="rounded-xl bg-[#193B33] text-white p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#AEEDCB]">
                <Layers className="h-4 w-4" />
                Live Bulk-Pool &middot; {zone}
              </div>
              <p className="text-xs">
                <span className="font-mono font-bold">{total} units/wk</span> pooled from live requests in this zone.
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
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
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border ${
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

      {loading ? (
        <div className="rounded-xl border border-[#D6E3DC] bg-white dark:bg-[#132924] p-6 text-xs text-[#4A635C]">
          Loading open vendor requests from Supabase...
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D6E3DC] bg-white dark:bg-[#132924] p-8 text-center space-y-3">
          <p className="text-sm font-bold">No open vendor requests yet</p>
          <p className="text-xs text-[#4A635C] max-w-md mx-auto">
            Requests posted from the Source tab appear here immediately for suppliers to quote.
          </p>
          <Link
            href="/"
            className="inline-block rounded-lg bg-[#306D52] text-white px-4 py-2 text-xs font-bold"
          >
            Post First Supply Request
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((req) => (
            <div
              key={req.id}
              className="rounded-xl border border-[#D6E3DC] dark:border-[#24483F] bg-white dark:bg-[#132924] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold">{req.item_needed}</h3>
                    <p className="text-xs text-[#4A635C] dark:text-[#A8C7BC]">
                      {req.vendor_name} &middot; {req.accra_zone}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#EEF6F2] text-[#193B33] whitespace-nowrap">
                    {req.weekly_qty} {req.unit_label}/wk
                  </span>
                </div>

                {req.has_sorted_backhaul && (
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#306D52] dark:text-[#AEEDCB]">
                    <Recycle className="h-3.5 w-3.5 shrink-0" />
                    <span>Pre-sorted backhaul ready ({req.backhaul_stream?.replace(/_/g, " ")})</span>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setSelected(req);
                  setMelamineFree(false);
                  setQuoteMsg("");
                }}
                className="w-full rounded-lg bg-[#193B33] hover:bg-[#122B25] text-white py-2 text-xs font-bold transition"
              >
                Send Quote
              </button>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={sendQuote}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#10221E] p-5 space-y-3 shadow-xl"
          >
            <h3 className="text-sm font-bold">Quote for {selected.vendor_name}</h3>
            <p className="text-xs text-[#4A635C]">
              {selected.weekly_qty} {selected.unit_label}/wk &middot; {selected.item_needed}
            </p>

            {suppliers.length > 0 && (
              <label className="block text-xs font-semibold">
                Quoting Supplier
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D6E3DC] px-3 py-2 text-xs bg-transparent"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.business_name} ({s.accra_zone})</option>
                  ))}
                </select>
              </label>
            )}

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
