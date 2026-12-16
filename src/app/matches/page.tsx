"use client";

import { useEffect, useState } from "react";
import { Download, ExternalLink, MessageCircle } from "lucide-react";
import { supabase } from "@/lib/offlineQueue";
import type { MatchRecord } from "@/lib/types";

function pickOne<T>(val: T | T[] | null | undefined): T | null {
  if (!val) return null;
  return Array.isArray(val) ? val[0] ?? null : val;
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    supabase
      .from("matches")
      .select(
        "id, event_uuid, eps_packs_displaced, sorted_backhaul_kg, sorting_workdays_supported, status, created_at, vendor_requests(vendor_name, item_needed, weekly_qty, unit_label, accra_zone), supplier_quotes(unit_price_ghs, suppliers(business_name, whatsapp_phone))"
      )
      .order("created_at", { ascending: false })
      .then(({ data }) => {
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
  }, []);

  const totalEps = matches.reduce((s, m) => s + m.eps_packs_displaced, 0);
  const totalBackhaulKg = matches.reduce((s, m) => s + m.sorted_backhaul_kg, 0);
  const totalWorkdays = matches.reduce((s, m) => s + m.sorting_workdays_supported, 0);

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
        <div className="rounded-xl border border-[#D6E3DC] bg-white dark:bg-[#132924] p-4">
          <div className="font-mono text-2xl font-bold text-[#306D52] dark:text-[#AEEDCB]">{totalEps}</div>
          <div className="text-xs text-[#4A635C] dark:text-[#A8C7BC]">Verified EPS Packs Cut</div>
        </div>
        <div className="rounded-xl border border-[#D6E3DC] bg-white dark:bg-[#132924] p-4">
          <div className="font-mono text-2xl font-bold text-[#193B33] dark:text-white">{totalBackhaulKg.toFixed(1)} kg</div>
          <div className="text-xs text-[#4A635C] dark:text-[#A8C7BC]">Sorted Backhaul Weighed</div>
        </div>
        <div className="rounded-xl border border-[#D6E3DC] bg-white dark:bg-[#132924] p-4">
          <div className="font-mono text-2xl font-bold text-[#D48A29]">{totalWorkdays.toFixed(1)}</div>
          <div className="text-xs text-[#4A635C] dark:text-[#A8C7BC]">Sorter Workdays Logged</div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#D6E3DC] bg-white dark:bg-[#132924] p-6 text-xs text-[#4A635C]">
          Loading verified matches from Supabase...
        </div>
      ) : matches.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D6E3DC] bg-white dark:bg-[#132924] p-8 text-center space-y-2">
          <p className="text-sm font-bold">No confirmed vendor-supplier matches yet</p>
          <p className="text-xs text-[#4A635C] max-w-md mx-auto">
            All impact counters stay at 0 until real supplier quotes are accepted and recorded in Supabase.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.map((m) => {
            const waText = encodeURIComponent(
              `Hello ${m.supplier_name}, connecting via CarbonIQ for ${m.weekly_qty} ${m.unit_label} of ${m.item_needed} (${m.accra_zone}) + sorted backhaul pickup. Pay on delivery.`
            );
            return (
              <div
                key={m.event_uuid}
                className="rounded-xl border border-[#D6E3DC] dark:border-[#24483F] bg-white dark:bg-[#132924] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold">{m.supplier_name}</h3>
                    <p className="text-xs text-[#4A635C] dark:text-[#A8C7BC]">
                      {m.vendor_name} &middot; {m.item_needed} &middot; {m.weekly_qty} {m.unit_label}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#EEF6F2] text-[#193B33]">
                    {m.status}
                  </span>
                </div>

                {m.supplier_whatsapp && (
                  <a
                    href={`https://wa.me/${m.supplier_whatsapp}?text=${waText}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-[#306D52] text-white py-2 text-xs font-bold"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp Supplier (Pay on Delivery)
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <button
          onClick={exportCsv}
          disabled={matches.length === 0}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-[#D6E3DC] bg-white dark:bg-[#132924] py-2.5 text-xs font-bold disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Export Verified EPA / Transition CSV
        </button>

        <a
          href="https://eco-cycle-app-iota.vercel.app/scan"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-lg bg-[#EEF6F2] dark:bg-[#132924] border border-[#D6E3DC] dark:border-[#24483F] px-4 py-2.5 text-xs font-semibold"
        >
          <span>Have sorted plastic or scrap? Open EcoCycle</span>
          <ExternalLink className="h-4 w-4 shrink-0 text-[#306D52]" />
        </a>
      </div>

      <p className="text-[11px] text-[#4A635C] dark:text-[#8FB3A8] text-center">
        Non-custodial (Ghana Act 987): CarbonIQ never holds deposits or requests MoMo PINs/OTPs. Settlement happens directly on delivery.
      </p>
    </div>
  );
}
