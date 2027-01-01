"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/offlineQueue";
import {
  CsvManifestIcon,
  EmptySealArt,
  PodChatIcon,
  PotterSealIcon,
  VerifiedCheckIcon,
} from "@/components/CraftIcons";
import type { MatchRecord } from "@/lib/types";

function pickOne<T>(val: T | T[] | null | undefined): T | null {
  if (!val) return null;
  return Array.isArray(val) ? val[0] ?? null : val;
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadTick, setReloadTick] = useState(0);
  const [statusMsg, setStatusMsg] = useState("");

  const [loggingMatch, setLoggingMatch] = useState<MatchRecord | null>(null);
  const [epsCut, setEpsCut] = useState("0");
  const [backhaulKg, setBackhaulKg] = useState("0");
  const [workdays, setWorkdays] = useState("0");
  const [savingDelivery, setSavingDelivery] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;
    supabase
      .from("matches")
      .select(
        "id, event_uuid, eps_packs_displaced, sorted_backhaul_kg, sorting_workdays_supported, status, created_at, vendor_requests(vendor_name, item_needed, weekly_qty, unit_label, accra_zone), supplier_quotes(unit_price_ghs, suppliers(business_name, whatsapp_phone))"
      )
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        if (data) {
          const mapped: MatchRecord[] = (data as Record<string, unknown>[]).map((row) => {
            const req = pickOne(row.vendor_requests as Record<string, unknown> | Record<string, unknown>[]);
            const quote = pickOne(row.supplier_quotes as Record<string, unknown> | Record<string, unknown>[]);
            const sup = pickOne((quote?.suppliers ?? null) as Record<string, unknown> | Record<string, unknown>[]);
            return {
              id: String(row.id),
              event_uuid: String(row.event_uuid),
              vendor_name: String(req?.vendor_name ?? "Vendor"),
              supplier_name: String(sup?.business_name ?? "Supplier"),
              supplier_whatsapp: String(sup?.whatsapp_phone ?? ""),
              item_needed: String(req?.item_needed ?? "Supply Batch"),
              weekly_qty: Number(req?.weekly_qty ?? 0),
              unit_label: String(req?.unit_label ?? "units"),
              unit_price_ghs: Number(quote?.unit_price_ghs ?? 0),
              accra_zone: String(req?.accra_zone ?? "Accra"),
              eps_packs_displaced: Number(row.eps_packs_displaced ?? 0),
              sorted_backhaul_kg: Number(row.sorted_backhaul_kg ?? 0),
              sorting_workdays_supported: Number(row.sorting_workdays_supported ?? 0),
              status: (row.status as MatchRecord["status"]) || "connected",
              created_at: String(row.created_at),
            };
          });
          setMatches(mapped);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const totalEps = matches.reduce((s, m) => s + m.eps_packs_displaced, 0);
  const totalBackhaulKg = matches.reduce((s, m) => s + m.sorted_backhaul_kg, 0);
  const totalWorkdays = matches.reduce((s, m) => s + m.sorting_workdays_supported, 0);

  async function saveDeliveryLog(e: React.FormEvent) {
    e.preventDefault();
    if (!loggingMatch || !supabase) return;
    setSavingDelivery(true);
    const { error } = await supabase
      .from("matches")
      .update({
        eps_packs_displaced: Math.max(0, Math.round(Number(epsCut) || 0)),
        sorted_backhaul_kg: Math.max(0, Number(backhaulKg) || 0),
        sorting_workdays_supported: Math.max(0, Number(workdays) || 0),
        status: "delivered",
        delivered_at: new Date().toISOString(),
      })
      .eq("id", loggingMatch.id);

    setSavingDelivery(false);
    if (error) {
      setStatusMsg(
        "Could not save delivery log right now. Please try again."
      );
      return;
    }
    setLoggingMatch(null);
    setStatusMsg("Delivery and weighed backhaul recorded.");
    setReloadTick((t) => t + 1);
  }

  function exportCsv() {
    const header = "event_uuid,zone,vendor,supplier,item,qty,eps_displaced,sorted_backhaul_kg,sorting_workdays,status\n";
    const rows = matches
      .map((m) =>
        [
          m.event_uuid,
          m.accra_zone,
          m.vendor_name,
          m.supplier_name,
          `"${m.item_needed}"`,
          m.weekly_qty,
          m.eps_packs_displaced,
          m.sorted_backhaul_kg,
          m.sorting_workdays_supported,
          m.status,
        ].join(",")
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "carboniq_v2v_impact.csv";
    a.click();
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#11141B] p-4">
          <div className="font-mono text-2xl font-bold text-[#D97706] dark:text-[#F5C28B]">{totalEps}</div>
          <div className="text-xs text-[#57534E] dark:text-[#94A3B8] mt-0.5">Verified EPS Packs Cut</div>
        </div>
        <div className="rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#11141B] p-4">
          <div className="font-mono text-2xl font-bold text-[#D97706] dark:text-[#F59E0B]">{totalBackhaulKg.toFixed(1)} kg</div>
          <div className="text-xs text-[#57534E] dark:text-[#94A3B8] mt-0.5">Sorted Backhaul Weighed</div>
        </div>
        <div className="rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#11141B] p-4">
          <div className="font-mono text-2xl font-bold text-[#D97706] dark:text-[#F5D08A]">{totalWorkdays.toFixed(1)}</div>
          <div className="text-xs text-[#57534E] dark:text-[#94A3B8] mt-0.5">Sorter Workdays Logged</div>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-[#EFECE6] dark:bg-[#2B1E18] border border-[#E5C4A8] dark:border-[#5C3A28] px-4 py-2.5 text-xs font-semibold text-[#7A2E19] dark:text-[#C2EBDA]">
          {statusMsg}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#D6D3CD] bg-[#FFFFFF] dark:bg-[#11141B] p-6 text-xs text-[#57534E]">
          Loading confirmed matches...
        </div>
      ) : matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#11141B] p-8 text-center space-y-2.5">
          <EmptySealArt />
          <p className="font-display text-base font-bold">No confirmed vendor-supplier matches yet</p>
          <p className="text-xs text-[#57534E] dark:text-[#94A3B8] max-w-md mx-auto">
            Accept a live quote on Supplier Board to record a match here. All KPI totals stay at 0 until deliveries are confirmed.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.map((m) => {
            const waText = encodeURIComponent(
              `Hello ${m.supplier_name}, connecting via CarbonIQ for ${m.weekly_qty} ${m.unit_label} of ${m.item_needed} (${m.accra_zone}) at GHS ${m.unit_price_ghs.toFixed(2)}/${m.unit_label}. Pay on delivery.`
            );
            return (
              <div
                key={m.event_uuid}
                className="rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#11141B] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold">{m.supplier_name}</h3>
                    <p className="text-xs text-[#57534E] dark:text-[#94A3B8]">
                      {m.vendor_name} &middot; {m.item_needed} &middot; {m.weekly_qty} {m.unit_label}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#EFECE6] text-[#7A2E19]">
                    {m.status}
                  </span>
                </div>

                {m.status === "delivered" && (
                  <div className="text-[11px] font-mono text-[#D97706] dark:text-[#F5C28B]">
                    Logged: {m.eps_packs_displaced} EPS cut &middot; {m.sorted_backhaul_kg} kg backhaul &middot; {m.sorting_workdays_supported} workdays
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {m.supplier_whatsapp && (
                    <a
                      href={`https://wa.me/${m.supplier_whatsapp}?text=${waText}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-[#D97706] hover:bg-[#1F4738] text-white py-2 text-xs font-bold transition"
                    >
                      <PodChatIcon className="h-4 w-4" />
                      WhatsApp (POD)
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setLoggingMatch(m);
                      setEpsCut(String(m.eps_packs_displaced || (m.unit_label === "packs" ? m.weekly_qty : 0)));
                      setBackhaulKg(String(m.sorted_backhaul_kg || 0));
                      setWorkdays(String(m.sorting_workdays_supported || 0));
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D97706] text-[#D97706] dark:text-[#F59E0B] py-2 text-xs font-bold hover:bg-[#FAF1EC] dark:hover:bg-[#2F1B15] transition"
                  >
                    <VerifiedCheckIcon className="h-4 w-4" />
                    {m.status === "delivered" ? "Edit Delivery Log" : "Confirm Delivery"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex justify-center">
        <button
          onClick={exportCsv}
          disabled={matches.length === 0}
          className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#11141B] px-5 py-3 text-xs font-bold disabled:opacity-50 hover:border-[#D97706]/50 transition"
        >
          <CsvManifestIcon className="h-4 w-4 text-[#D97706] shrink-0" />
          <span>Export Verified EPA / Transition CSV</span>
        </button>
      </div>

      <p className="text-[11px] text-[#57534E] dark:text-[#94A3B8] text-center flex items-center justify-center gap-1.5">
        <PotterSealIcon className="h-3.5 w-3.5 text-[#D97706] shrink-0" />
        <span>
          Non-custodial (Ghana Act 987): CarbonIQ never holds deposits or requests MoMo PINs/OTPs. Settlement happens directly on delivery.
        </span>
      </p>

      {loggingMatch && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form
            onSubmit={saveDeliveryLog}
            className="w-full max-w-md rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#1C1410] p-5 space-y-3 shadow-xl"
          >
            <h3 className="font-display text-base font-bold">Confirm Delivery &amp; Real Impact</h3>
            <p className="text-xs text-[#57534E] dark:text-[#94A3B8]">
              {loggingMatch.vendor_name} &larr; {loggingMatch.supplier_name} ({loggingMatch.item_needed})
            </p>

            <label className="block text-xs font-semibold">
              Verified EPS Packs Displaced (count)
              <input id="ciq-page-input" name="ciq-page-input"
                type="number"
                min="0"
                value={epsCut}
                onChange={(e) => setEpsCut(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-3 py-2 font-mono text-sm bg-[#F7F6F2] dark:bg-[#0A0C10]"
              />
            </label>

            <label className="block text-xs font-semibold">
              Pre-Sorted Backhaul Weighed (kg)
              <input id="ciq-page-input-1" name="ciq-page-input-1"
                type="number"
                step="0.1"
                min="0"
                value={backhaulKg}
                onChange={(e) => setBackhaulKg(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-3 py-2 font-mono text-sm bg-[#F7F6F2] dark:bg-[#0A0C10]"
              />
            </label>

            <label className="block text-xs font-semibold">
              Sorter Workdays Paid / Supported
              <input id="ciq-page-input-2" name="ciq-page-input-2"
                type="number"
                step="0.5"
                min="0"
                value={workdays}
                onChange={(e) => setWorkdays(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D6D3CD] dark:border-[#262B36] px-3 py-2 font-mono text-sm bg-[#F7F6F2] dark:bg-[#0A0C10]"
              />
            </label>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setLoggingMatch(null)}
                className="rounded-xl border border-[#D6D3CD] dark:border-[#262B36] py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingDelivery}
                className="rounded-xl bg-[#D97706] text-white py-2 text-xs font-bold disabled:opacity-60"
              >
                {savingDelivery ? "Saving..." : "Record Delivery"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
