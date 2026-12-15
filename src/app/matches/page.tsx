"use client";

import { useState } from "react";
import { Download, ExternalLink, MessageCircle, RotateCcw } from "lucide-react";
import { enqueueOrSend } from "@/lib/offlineQueue";
import type { MatchRecord } from "@/lib/types";

const INITIAL_MATCHES: MatchRecord[] = [
  {
    id: "m-1",
    event_uuid: "00000000-0000-4000-8000-000000000901",
    vendor_name: "Sister Akosua Waakye",
    supplier_name: "Accra Leaf & Bagasse Co-op",
    supplier_whatsapp: "233500000101",
    item_needed: "Unlined Bagasse Clamshells + Saline Leaves",
    weekly_qty: 500,
    unit_label: "packs",
    unit_price_ghs: 1.3,
    accra_zone: "UG Night Market",
    eps_packs_displaced: 500,
    sorted_backhaul_kg: 18.5,
    sorting_workdays_supported: 1.5,
    status: "delivered",
    created_at: new Date().toISOString(),
    is_sample: true,
  },
];

export default function MatchesPage() {
  const [matches, setMatches] = useState<MatchRecord[]>(INITIAL_MATCHES);

  const totalEps = matches.reduce((s, m) => s + m.eps_packs_displaced, 0);
  const totalBackhaulKg = matches.reduce((s, m) => s + m.sorted_backhaul_kg, 0);
  const totalWorkdays = matches.reduce((s, m) => s + m.sorting_workdays_supported, 0);

  async function reorderBatch(m: MatchRecord) {
    const { event_uuid } = await enqueueOrSend("matches", {
      request_id: m.id,
      quote_id: m.id,
      eps_packs_displaced: m.eps_packs_displaced,
      sorted_backhaul_kg: m.sorted_backhaul_kg,
      sorting_workdays_supported: m.sorting_workdays_supported,
      status: "reordered",
    });
    setMatches((prev) => [
      { ...m, id: event_uuid, event_uuid, status: "reordered", is_sample: false, created_at: new Date().toISOString() },
      ...prev,
    ]);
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
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl border border-[#D6E3DC] bg-white dark:bg-[#132924] p-2.5">
          <div className="font-mono text-base font-bold text-[#306D52] dark:text-[#AEEDCB]">{totalEps}</div>
          <div className="text-[10px] text-[#4A635C] dark:text-[#A8C7BC]">EPS Packs Cut</div>
        </div>
        <div className="rounded-xl border border-[#D6E3DC] bg-white dark:bg-[#132924] p-2.5">
          <div className="font-mono text-base font-bold text-[#193B33] dark:text-white">{totalBackhaulKg.toFixed(1)} kg</div>
          <div className="text-[10px] text-[#4A635C] dark:text-[#A8C7BC]">Sorted Backhaul</div>
        </div>
        <div className="rounded-xl border border-[#D6E3DC] bg-white dark:bg-[#132924] p-2.5">
          <div className="font-mono text-base font-bold text-[#D48A29]">{totalWorkdays.toFixed(1)}</div>
          <div className="text-[10px] text-[#4A635C] dark:text-[#A8C7BC]">Sorter Workdays</div>
        </div>
      </div>

      <div className="space-y-2.5">
        {matches.map((m) => {
          const waText = encodeURIComponent(
            `Hello ${m.supplier_name}, connecting via CarbonIQ for ${m.weekly_qty} ${m.unit_label} of ${m.item_needed} (${m.accra_zone}) + sorted backhaul pickup. Pay on delivery.`
          );
          return (
            <div
              key={m.event_uuid}
              className="rounded-xl border border-[#D6E3DC] dark:border-[#24483F] bg-white dark:bg-[#132924] p-3.5 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold">{m.supplier_name}</h3>
                  <p className="text-xs text-[#4A635C] dark:text-[#A8C7BC]">
                    {m.item_needed} Â· {m.weekly_qty} {m.unit_label}
                  </p>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#EEF6F2] text-[#193B33]">
                  {m.is_sample ? "Sample" : m.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`https://wa.me/${m.supplier_whatsapp}?text=${waText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-[#306D52] text-white py-2 text-xs font-bold"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp (POD)
                </a>
                <button
                  onClick={() => reorderBatch(m)}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-[#306D52] text-[#193B33] dark:text-[#AEEDCB] py-2 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reorder Batch
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={exportCsv}
        className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-[#D6E3DC] bg-white dark:bg-[#132924] py-2.5 text-xs font-bold"
      >
        <Download className="h-4 w-4" />
        Export EPA / Transition CSV
      </button>

      <a
        href="https://eco-cycle-app-iota.vercel.app/scan"
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-between rounded-xl bg-[#EEF6F2] dark:bg-[#132924] border border-[#D6E3DC] dark:border-[#24483F] p-3.5 text-xs font-semibold"
      >
        <span>Have sorted plastic, scrap, or want recycled-plastic goods? Open EcoCycle</span>
        <ExternalLink className="h-4 w-4 shrink-0 text-[#306D52]" />
      </a>

      <p className="text-[11px] text-[#4A635C] dark:text-[#8FB3A8] text-center">
        Non-custodial (Ghana Act 987): CarbonIQ never holds deposits or requests MoMo PINs/OTPs. Settlement happens directly on delivery.
      </p>
    </div>
  );
}
