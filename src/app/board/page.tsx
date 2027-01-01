"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Layers, Plus, Recycle } from "lucide-react";
import { enqueueOrSend, supabase } from "@/lib/offlineQueue";
import {
  AsankaBowlIcon,
  BriquetteIcon,
  EcoPackIcon,
  EmptyBasketArt,
  MarketStallIcon,
  PotterSealIcon,
} from "@/components/CraftIcons";
import {
  ACCRA_ZONES,
  type Supplier,
  type SupplierQuoteItem,
  type SupplyCategory,
  type VendorRequest,
} from "@/lib/types";

function makeUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function pickOne<T>(val: T | T[] | null | undefined): T | null {
  if (!val) return null;
  return Array.isArray(val) ? val[0] ?? null : val;
}

export default function SupplierBoardPage() {
  const [requests, setRequests] = useState<VendorRequest[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [quotesByReq, setQuotesByReq] = useState<Record<string, SupplierQuoteItem[]>>({});
  const [loading, setLoading] = useState(true);
  const [reloadTick, setReloadTick] = useState(0);

  const [filter, setFilter] = useState<SupplyCategory | "all">("all");
  const [bannerMsg, setBannerMsg] = useState("");
  const [bannerErr, setBannerErr] = useState("");

  // Quote modal state
  const [selected, setSelected] = useState<VendorRequest | null>(null);
  const [supplierId, setSupplierId] = useState("");
  const [unitPrice, setUnitPrice] = useState("1.30");
  const [deliveryFee, setDeliveryFee] = useState("15");
  const [leadHours, setLeadHours] = useState("24");
  const [melamineFree, setMelamineFree] = useState(false);
  const [offerBackhaul, setOfferBackhaul] = useState(true);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  // Live Supplier Onboarding modal state
  const [showOnboard, setShowOnboard] = useState(false);
  const [obName, setObName] = useState("");
  const [obCategory, setObCategory] = useState<SupplyCategory>("eco_packaging");
  const [obZone, setObZone] = useState(ACCRA_ZONES[0]);
  const [obPhone, setObPhone] = useState("");
  const [obSummary, setObSummary] = useState("");
  const [obUnit, setObUnit] = useState("pack");
  const [obPrice, setObPrice] = useState("1.40");
  const [obMinQty, setObMinQty] = useState("100");
  const [obSortedFeedstock, setObSortedFeedstock] = useState(true);
  const [obMelamineFree, setObMelamineFree] = useState(false);
  const [obSubmitting, setObSubmitting] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.includes("onboard=1")) {
      setShowOnboard(true);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;
    Promise.all([
      supabase
        .from("vendor_requests")
        .select("*")
        .in("status", ["open", "quoted"])
        .order("created_at", { ascending: false }),
      supabase.from("suppliers").select("*").order("created_at", { ascending: false }),
      supabase
        .from("supplier_quotes")
        .select(
          "id, event_uuid, request_id, supplier_id, unit_price_ghs, delivery_fee_ghs, lead_time_hours, melamine_free_confirmed, backhaul_pickup_offered, note, status, created_at, suppliers(business_name, accra_zone, whatsapp_phone)"
        )
        .eq("status", "pending")
        .order("created_at", { ascending: false }),
    ]).then(([reqRes, supRes, quoteRes]) => {
      if (!active) return;
      if (reqRes.data) setRequests(reqRes.data as VendorRequest[]);
      if (supRes.data) {
        const list = supRes.data as Supplier[];
        setSuppliers(list);
        if (list.length > 0 && !supplierId) setSupplierId(list[0].id);
      }
      if (quoteRes.data) {
        const grouped: Record<string, SupplierQuoteItem[]> = {};
        for (const raw of quoteRes.data as Record<string, unknown>[]) {
          const sup = pickOne(raw.suppliers as Record<string, unknown> | Record<string, unknown>[]);
          const item: SupplierQuoteItem = {
            id: String(raw.id),
            event_uuid: String(raw.event_uuid),
            request_id: String(raw.request_id),
            supplier_id: String(raw.supplier_id),
            unit_price_ghs: Number(raw.unit_price_ghs),
            delivery_fee_ghs: Number(raw.delivery_fee_ghs ?? 0),
            lead_time_hours: Number(raw.lead_time_hours ?? 24),
            melamine_free_confirmed: Boolean(raw.melamine_free_confirmed),
            backhaul_pickup_offered: Boolean(raw.backhaul_pickup_offered),
            note: raw.note ? String(raw.note) : null,
            status: (raw.status as SupplierQuoteItem["status"]) || "pending",
            created_at: String(raw.created_at),
            supplier_name: String(sup?.business_name ?? "Registered Supplier"),
            supplier_zone: String(sup?.accra_zone ?? "Accra"),
            supplier_whatsapp: String(sup?.whatsapp_phone ?? ""),
          };
          if (!grouped[item.request_id]) grouped[item.request_id] = [];
          grouped[item.request_id].push(item);
        }
        setQuotesByReq(grouped);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [reloadTick, supplierId]);

  const visible = filter === "all" ? requests : requests.filter((r) => r.category === filter);

  const zonePools = visible.reduce<Record<string, number>>((acc, r) => {
    if (r.join_bulk_pool) {
      acc[r.accra_zone] = (acc[r.accra_zone] || 0) + Number(r.weekly_qty);
    }
    return acc;
  }, {});
  const activePools = Object.entries(zonePools);

  async function registerSupplier(e: React.FormEvent) {
    e.preventDefault();
    setBannerErr("");
    setBannerMsg("");
    if (!supabase) {
      setBannerErr("Service is temporarily unavailable. Please try again.");
      return;
    }
    if (!obName.trim() || !obPhone.trim() || !obSummary.trim()) {
      setBannerErr("Fill in business name, WhatsApp number, and product summary.");
      return;
    }
    if (!obMelamineFree) {
      setBannerErr("You must attest zero melamine/bamboo-resin and EPS-free compliance.");
      return;
    }

    setObSubmitting(true);
    const cleanPhone = obPhone.replace(/[^0-9]/g, "");
    const badges: string[] = ["EPS-Free", "Zero Melamine"];
    if (obCategory === "artisan_craftware") badges.push("Lead-Free Craftware");
    if (obSortedFeedstock) badges.push("Sorted Feedstock", "Sorters Paid");

    const { data, error } = await supabase
      .from("suppliers")
      .insert({
        business_name: obName.trim(),
        category: obCategory,
        accra_zone: obZone,
        whatsapp_phone: cleanPhone || obPhone.trim(),
        product_summary: obSummary.trim(),
        unit_label: obUnit.trim() || "unit",
        indicative_price_ghs: Number(obPrice),
        min_order_qty: Number(obMinQty),
        badges,
        melamine_free_attested: true,
        uses_sorted_feedstock: obSortedFeedstock,
        verified: false,
      })
      .select()
      .single();

    setObSubmitting(false);

    if (error) {
      setBannerErr(
        "Could not save supplier right now. Please try again."
      );
      return;
    }

    if (data) {
      setSupplierId(String(data.id));
    }
    setObName("");
    setObPhone("");
    setObSummary("");
    setObMelamineFree(false);
    setShowOnboard(false);
    setBannerMsg("Supplier registered! You can now quote on open vendor requests.");
    setReloadTick((t) => t + 1);
  }

  async function sendQuote(e: React.FormEvent) {
    e.preventDefault();
    setBannerErr("");
    setBannerMsg("");
    if (!selected) return;
    if (!supplierId) {
      setBannerErr("Register a supplier first using the Register Supplier button.");
      return;
    }
    if (!melamineFree) {
      setBannerErr("You must confirm zero melamine/resin and EPS-free compliance.");
      return;
    }

    const { synced } = await enqueueOrSend("supplier_quotes", {
      request_id: selected.id,
      supplier_id: supplierId,
      unit_price_ghs: Number(unitPrice),
      delivery_fee_ghs: Number(deliveryFee),
      lead_time_hours: Number(leadHours),
      melamine_free_confirmed: true,
      backhaul_pickup_offered: offerBackhaul,
      note: "Pay on delivery via MoMo or cash.",
    });

    if (synced && supabase) {
      await supabase.from("vendor_requests").update({ status: "quoted" }).eq("id", selected.id);
    }

    setBannerMsg(
      synced
        ? "Quote sent! The vendor can now review and accept it."
        : "Quote queued locally - will sync when online."
    );
    setSelected(null);
    setReloadTick((t) => t + 1);
  }

  async function acceptQuote(req: VendorRequest, quote: SupplierQuoteItem) {
    setBannerErr("");
    setBannerMsg("");
    if (!supabase) {
      setBannerErr("Service is temporarily unavailable. Please try again.");
      return;
    }
    setAcceptingId(quote.id);

    const { error: matchErr } = await supabase.from("matches").insert({
      event_uuid: makeUuid(),
      request_id: req.id,
      quote_id: quote.id,
      eps_packs_displaced: 0,
      sorted_backhaul_kg: 0,
      sorting_workdays_supported: 0,
      status: "connected",
    });

    if (matchErr) {
      setAcceptingId(null);
      setBannerErr(`Could not create match (${matchErr.message}).`);
      return;
    }

    const [qUpdate, rUpdate] = await Promise.all([
      supabase.from("supplier_quotes").update({ status: "accepted" }).eq("id", quote.id),
      supabase.from("vendor_requests").update({ status: "matched" }).eq("id", req.id),
    ]);

    setAcceptingId(null);

    if (qUpdate.error || rUpdate.error) {
      setBannerErr(
        "Match confirmed! Refresh the page to see the updated board."
      );
    } else {
      setBannerMsg(
        `Match confirmed between ${req.vendor_name} and ${quote.supplier_name}! Open Matches & Jobs to contact via WhatsApp and log weighed delivery.`
      );
    }
    setReloadTick((t) => t + 1);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold">Live Vendor Demand &amp; Supplier Quotes</h2>
          <p className="text-xs text-[#57534E] dark:text-[#94A3B8]">
            Suppliers onboard and quote here; vendors accept a quote to confirm a direct match.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-[#EFECE6] dark:bg-[#1E2430] text-[#292524] dark:text-[#A8A29E]">
            {suppliers.length} Suppliers &middot; {requests.length} Open
          </span>
          <button
            type="button"
            onClick={() => {
              setBannerErr("");
              setShowOnboard(true);
            }}
            className="flex items-center gap-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-[#F7F6F2] px-3.5 py-2 text-xs font-bold transition shadow-xs"
          >
            <Plus className="h-4 w-4" />
            Register Supplier
          </button>
        </div>
      </div>

      {bannerMsg && (
        <div className="rounded-xl bg-[#EFECE6] dark:bg-[#2B1E18] border border-[#E5C4A8] dark:border-[#5C3A28] px-4 py-3 text-xs text-[#7A2E19] dark:text-[#C2EBDA] flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">{bannerMsg}</span>
          <Link href="/matches" className="underline font-bold">
            Open Matches &amp; Jobs &rarr;
          </Link>
        </div>
      )}

      {bannerErr && (
        <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-4 py-3 text-xs text-red-900 dark:text-red-200 font-semibold">
          {bannerErr}
        </div>
      )}

      {activePools.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activePools.map(([zone, total]) => (
            <div key={zone} className="rounded-2xl bg-[#111317] text-[#F7F6F2] p-4 space-y-1 border border-[#3E2C22]">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#E8B256]">
                <Layers className="h-4 w-4" />
                Live Bulk-Pool &middot; {zone}
              </div>
              <p className="text-xs text-[#E5D5C5]">
                <span className="font-mono font-bold text-white">{total} units/wk</span> pooled from live requests in this zone.
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setFilter("all")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
            filter === "all"
              ? "bg-[#D97706] text-[#F7F6F2] border-[#D97706]"
              : "bg-[#FFFFFF] dark:bg-[#11141B] border-[#D6D3CD] dark:border-[#262B36]"
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter("eco_packaging")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
            filter === "eco_packaging"
              ? "bg-[#D97706] text-[#F7F6F2] border-[#D97706]"
              : "bg-[#FFFFFF] dark:bg-[#11141B] border-[#D6D3CD] dark:border-[#262B36]"
          }`}
        >
          <EcoPackIcon className="h-3.5 w-3.5" />
          Eco Packs
        </button>
        <button
          onClick={() => setFilter("artisan_craftware")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
            filter === "artisan_craftware"
              ? "bg-[#D97706] text-[#F7F6F2] border-[#D97706]"
              : "bg-[#FFFFFF] dark:bg-[#11141B] border-[#D6D3CD] dark:border-[#262B36]"
          }`}
        >
          <AsankaBowlIcon className="h-3.5 w-3.5" />
          Craftware
        </button>
        <button
          onClick={() => setFilter("clean_fuel")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
            filter === "clean_fuel"
              ? "bg-[#D97706] text-[#F7F6F2] border-[#D97706]"
              : "bg-[#FFFFFF] dark:bg-[#11141B] border-[#D6D3CD] dark:border-[#262B36]"
          }`}
        >
          <BriquetteIcon className="h-3.5 w-3.5" />
          Briquettes
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#D6D3CD] bg-[#FFFFFF] dark:bg-[#11141B] p-6 text-xs text-[#57534E]">
          Loading open vendor requests...
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#11141B] p-8 text-center space-y-3">
          <EmptyBasketArt />
          <p className="font-display text-base font-bold">No open vendor requests yet</p>
          <p className="text-xs text-[#57534E] dark:text-[#94A3B8] max-w-md mx-auto">
            Requests posted from the Source tab appear here immediately so registered suppliers can submit quotes.
          </p>
          <Link
            href="/"
            className="inline-block rounded-xl bg-[#D97706] hover:bg-[#B45309] text-[#F7F6F2] px-4 py-2 text-xs font-bold transition"
          >
            Post Supply Request
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((req) => {
            const reqQuotes = quotesByReq[req.id] || [];
            return (
              <div
                key={req.id}
                className="rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#11141B] p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-bold">{req.item_needed}</h3>
                      <p className="text-xs text-[#57534E] dark:text-[#94A3B8]">
                        {req.vendor_name} &middot; {req.accra_zone}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-[#FFFBEB] text-[#92400E] border border-[#FCD34D] whitespace-nowrap">
                      {req.weekly_qty} {req.unit_label}/wk
                    </span>
                  </div>

                  {req.has_sorted_backhaul && (
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#D97706] dark:text-[#F5C28B]">
                      <Recycle className="h-3.5 w-3.5 shrink-0" />
                      <span>Pre-sorted backhaul ready ({req.backhaul_stream?.replace(/_/g, " ")})</span>
                    </div>
                  )}

                  {reqQuotes.length > 0 && (
                    <div className="pt-2.5 border-t border-[#D6D3CD] dark:border-[#262B36] space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#57534E]">
                        Incoming Quotes ({reqQuotes.length})
                      </div>
                      {reqQuotes.map((q) => (
                        <div
                          key={q.id}
                          className="rounded-xl bg-[#F7F6F2] dark:bg-[#0E1117] border border-[#D6D3CD] dark:border-[#262B36] p-3 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-bold">{q.supplier_name}</div>
                              <div className="text-[11px] text-[#57534E] dark:text-[#94A3B8]">
                                {q.supplier_zone} &middot; Delivery GHS {q.delivery_fee_ghs.toFixed(0)} &middot; {q.lead_time_hours}h lead
                              </div>
                            </div>
                            <span className="font-mono text-xs font-bold text-[#D97706] dark:text-[#F5C28B]">
                              GHS {q.unit_price_ghs.toFixed(2)}/{req.unit_label}
                            </span>
                          </div>
                          {q.backhaul_pickup_offered && (
                            <div className="text-[11px] text-[#D97706] dark:text-[#F5C28B] font-medium">
                              Includes pre-sorted waste backhaul pickup
                            </div>
                          )}
                          <button
                            type="button"
                            disabled={acceptingId === q.id}
                            onClick={() => acceptQuote(req, q)}
                            className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-[#D97706] hover:bg-[#1F4738] text-white py-2 text-xs font-bold disabled:opacity-60 transition"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {acceptingId === q.id ? "Recording Match..." : "Accept Quote & Create Match"}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelected(req);
                    setMelamineFree(false);
                    setBannerErr("");
                  }}
                  className="w-full rounded-xl bg-[#111317] hover:bg-[#27272A] text-[#F7F6F2] py-2.5 text-xs font-bold transition"
                >
                  Send Supplier Quote
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Quote Submission Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form
            onSubmit={sendQuote}
            className="w-full max-w-md rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#1C1410] p-5 space-y-3 shadow-xl"
          >
            <h3 className="font-display text-base font-bold">Quote for {selected.vendor_name}</h3>
            <p className="text-xs text-[#57534E] dark:text-[#94A3B8]">
              {selected.weekly_qty} {selected.unit_label}/wk &middot; {selected.item_needed}
            </p>

            {suppliers.length === 0 ? (
              <div className="rounded-xl bg-[#FFFBEB] border border-[#FCD34D] p-3 text-xs text-[#78350F] space-y-2">
                <p className="font-semibold">No suppliers registered yet.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    setShowOnboard(true);
                  }}
                  className="rounded-lg bg-[#D97706] text-white px-3 py-1.5 text-xs font-bold"
                >
                  Register Your Supplier Profile First
                </button>
              </div>
            ) : (
              <label className="block text-xs font-semibold">
                Quoting Supplier
                <select id="ciq-page-select" name="ciq-page-select"
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-3 py-2 text-xs bg-[#F7F6F2] dark:bg-[#0A0C10]"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.business_name} ({s.accra_zone})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="grid grid-cols-3 gap-2">
              <label className="block text-xs font-semibold">
                Unit GHS
                <input id="ciq-page-input" name="ciq-page-input"
                  type="number"
                  step="0.05"
                  min="0.05"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-2.5 py-2 font-mono text-xs bg-[#F7F6F2] dark:bg-[#0A0C10]"
                />
              </label>
              <label className="block text-xs font-semibold">
                Delivery GHS
                <input id="ciq-page-input-1" name="ciq-page-input-1"
                  type="number"
                  step="1"
                  min="0"
                  value={deliveryFee}
                  onChange={(e) => setDeliveryFee(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-2.5 py-2 font-mono text-xs bg-[#F7F6F2] dark:bg-[#0A0C10]"
                />
              </label>
              <label className="block text-xs font-semibold">
                Lead (hrs)
                <input id="ciq-page-input-2" name="ciq-page-input-2"
                  type="number"
                  min="1"
                  value={leadHours}
                  onChange={(e) => setLeadHours(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-2.5 py-2 font-mono text-xs bg-[#F7F6F2] dark:bg-[#0A0C10]"
                />
              </label>
            </div>

            <label className="flex items-start gap-2 text-xs font-medium text-[#D97706] dark:text-[#F5C28B]">
              <input id="ciq-page-input-3" name="ciq-page-input-3"
                type="checkbox"
                checked={melamineFree}
                onChange={(e) => setMelamineFree(e.target.checked)}
                className="mt-0.5 accent-[#D97706]"
              />
              <span>I attest this batch is 100% EPS-free, lead-free, and contains ZERO melamine/bamboo-resin.</span>
            </label>

            {selected.has_sorted_backhaul && (
              <label className="flex items-center gap-2 text-xs">
                <input id="ciq-page-input-4" name="ciq-page-input-4"
                  type="checkbox"
                  checked={offerBackhaul}
                  onChange={(e) => setOfferBackhaul(e.target.checked)}
                  className="accent-[#D97706]"
                />
                <span>Collect vendor&apos;s pre-sorted waste on return trip to EcoCycle hub</span>
              </label>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl border border-[#D6D3CD] dark:border-[#262B36] py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={suppliers.length === 0}
                className="rounded-xl bg-[#D97706] text-white py-2 text-xs font-bold disabled:opacity-50"
              >
                Submit Quote
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Live Supplier Onboarding Modal */}
      {showOnboard && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form
            onSubmit={registerSupplier}
            className="w-full max-w-lg rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#1C1410] p-5 space-y-3 shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center gap-2">
              <MarketStallIcon className="h-5 w-5 text-[#D97706]" />
              <h3 className="font-display text-base font-bold">Onboard Local Accra Supplier</h3>
            </div>
            <p className="text-xs text-[#57534E] dark:text-[#94A3B8]">
              Direct vendor-to-supplier listing. food vendors pay you directly on delivery via MoMo or cash.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input id="ciq-page-business-co-op-name" name="ciq-page-business-co-op-name" aria-label={"Business / Co-op Name"}
                placeholder="Business / Co-op Name"
                value={obName}
                onChange={(e) => setObName(e.target.value)}
                className="rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-3 py-2 text-xs bg-[#F7F6F2] dark:bg-[#0A0C10]"
              />
              <input id="ciq-page-whatsapp-e-g-23324" name="ciq-page-whatsapp-e-g-23324" aria-label={"WhatsApp (e.g. 23324...)"}
                placeholder="WhatsApp (e.g. 23324...)"
                value={obPhone}
                onChange={(e) => setObPhone(e.target.value)}
                className="rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-3 py-2 text-xs font-mono bg-[#F7F6F2] dark:bg-[#0A0C10]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select id="ciq-page-select-5" name="ciq-page-select-5" aria-label={"Select option"}
                value={obCategory}
                onChange={(e) => {
                  const next = e.target.value as SupplyCategory;
                  setObCategory(next);
                  setObUnit(next === "clean_fuel" ? "kg" : next === "artisan_craftware" ? "bowl" : "pack");
                }}
                className="rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-3 py-2 text-xs bg-[#F7F6F2] dark:bg-[#0A0C10]"
              >
                <option value="eco_packaging">Eco Packaging (Bagasse / Sanitized Leaves)</option>
                <option value="artisan_craftware">Artisan Craftware (Lead-Free Clay / Wood)</option>
                <option value="clean_fuel">Clean Fuel (Coconut-Shell / Husk Briquettes)</option>
              </select>
              <select id="ciq-page-select-6" name="ciq-page-select-6" aria-label={"Select option"}
                value={obZone}
                onChange={(e) => setObZone(e.target.value)}
                className="rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-3 py-2 text-xs bg-[#F7F6F2] dark:bg-[#0A0C10]"
              >
                {ACCRA_ZONES.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            </div>

            <textarea id="ciq-page-what-do-you-supply-e-g-unlin" name="ciq-page-what-do-you-supply-e-g-unlin" aria-label={"What do you supply? (e.g. Unlined 750ml bagasse clamshells, lead-free clay asanka, or carbonized coconut briquettes)"}
              rows={2}
              placeholder="What do you supply? (e.g. Unlined 750ml bagasse clamshells, lead-free clay asanka, or carbonized coconut briquettes)"
              value={obSummary}
              onChange={(e) => setObSummary(e.target.value)}
              className="w-full rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-3 py-2 text-xs bg-[#F7F6F2] dark:bg-[#0A0C10]"
            />

            <div className="grid grid-cols-3 gap-2">
              <label className="block text-xs font-semibold">
                Price (GHS)
                <input id="ciq-page-input-7" name="ciq-page-input-7"
                  type="number"
                  step="0.05"
                  min="0.05"
                  value={obPrice}
                  onChange={(e) => setObPrice(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-2.5 py-2 font-mono text-xs bg-[#F7F6F2] dark:bg-[#0A0C10]"
                />
              </label>
              <label className="block text-xs font-semibold">
                Unit Label
                <input id="ciq-page-input-8" name="ciq-page-input-8"
                  value={obUnit}
                  onChange={(e) => setObUnit(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-2.5 py-2 text-xs bg-[#F7F6F2] dark:bg-[#0A0C10]"
                />
              </label>
              <label className="block text-xs font-semibold">
                Min Order Qty
                <input id="ciq-page-input-9" name="ciq-page-input-9"
                  type="number"
                  min="1"
                  value={obMinQty}
                  onChange={(e) => setObMinQty(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-2.5 py-2 font-mono text-xs bg-[#F7F6F2] dark:bg-[#0A0C10]"
                />
              </label>
            </div>

            <label className="flex items-center gap-2 text-xs">
              <input id="ciq-page-input-10" name="ciq-page-input-10"
                type="checkbox"
                checked={obSortedFeedstock}
                onChange={(e) => setObSortedFeedstock(e.target.checked)}
                className="accent-[#D97706]"
              />
              <span>Uses pre-sorted local feedstock / supports paid sorting jobs</span>
            </label>

            <label className="flex items-start gap-2 text-xs font-semibold text-[#D97706] dark:text-[#F5C28B]">
              <input id="ciq-page-input-11" name="ciq-page-input-11"
                type="checkbox"
                checked={obMelamineFree}
                onChange={(e) => setObMelamineFree(e.target.checked)}
                className="mt-0.5 accent-[#D97706]"
              />
              <span className="flex items-start gap-1">
                <PotterSealIcon className="h-4 w-4 shrink-0 mt-0.5" />
                <span>Mandatory Safety Attestation: 100% EPS-free, lead-free, and ZERO melamine/bamboo-resin tableware.</span>
              </span>
            </label>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowOnboard(false)}
                className="rounded-xl border border-[#D6D3CD] dark:border-[#262B36] py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={obSubmitting}
                className="rounded-xl bg-[#D97706] text-white py-2 text-xs font-bold disabled:opacity-60"
              >
                {obSubmitting ? "Saving..." : "Complete Registration"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
