"use client";

import React, { useMemo, useState } from "react";
import {
  FREIGHT_SERVICES,
  KITCHEN_FUELS,
  LOCAL_BAG_SIZES,
  ORIGIN_LANES,
  SUSTAINABLE_SWAPS,
  WHOLESALE_PACKS,
  FOOTPRINT_METHODOLOGY_SOURCES,
  VIRGIN_LDPE_SOURCE,
  computeIndividualMealFootprint,
  computeWholesaleAndImportImpact,
  type FreightServiceId,
  type KitchenFuelId,
  type LocalBagSizeId,
  type OriginLaneId,
  type SustainableSwapId,
  type WholesalePackId,
} from "@/lib/ghanaMarketUnits";

export default function RestaurantFootprintStudio() {
  const [sizeId, setSizeId] = useState<LocalBagSizeId>("OLONKA");
  const [packId, setPackId] = useState<WholesalePackId>("POLYTHENE_BUNDLE");
  const [packCount, setPackCount] = useState<number>(4);
  const [swapId, setSwapId] = useState<SustainableSwapId>("FLEGT_TIMBER_KRAFT");
  const [freightId, setFreightId] = useState<FreightServiceId>("GHL_SEA_TEMA");
  const [originId, setOriginId] = useState<OriginLaneId>("CHINA_ASIA");
  const [customKg, setCustomKg] = useState<string>("");

  const [useSustainableSwap, setUseSustainableSwap] = useState<boolean>(true);
  const [fuelId, setFuelId] = useState<KitchenFuelId>("PKS_COCONUT_BRIQUETTE");
  const [mealsPerWeek, setMealsPerWeek] = useState<number>(5);
  const [copiedNote, setCopiedNote] = useState<string | null>(null);

  const wholesale = useMemo(
    () =>
      computeWholesaleAndImportImpact({
        sizeId,
        packId,
        packCount,
        swapId,
        freightId,
        originId,
        customShipmentKg: customKg.trim() ? Number(customKg) : null,
      }),
    [sizeId, packId, packCount, swapId, freightId, originId, customKg]
  );

  const individual = useMemo(
    () =>
      computeIndividualMealFootprint({
        sizeId,
        useSustainableSwap,
        swapId,
        freightId,
        originId,
        fuelId,
        mealsPerWeek,
      }),
    [sizeId, useSustainableSwap, swapId, freightId, originId, fuelId, mealsPerWeek]
  );

  function handleCopySpec() {
    const line = `CarbonIQ Restaurant Swap: Replace ${packCount} ${wholesale.pack.label}(s) of ${wholesale.size.label} Rubber (${wholesale.totalPieces.toLocaleString()} pcs, ~${wholesale.rubberMassKg} kg LDPE) with ${wholesale.swap.label}. Saves ~${wholesale.netSavedKgCo2} kg CO2e (${wholesale.pctReduction}% cut vs ${wholesale.freight.label}).`;
    void navigator.clipboard?.writeText(line);
    setCopiedNote("Wholesale market spec copied — paste into any supply request or WhatsApp quote.");
    setTimeout(() => setCopiedNote(null), 4000);
  }

  return (
    <section
      id="footprint-timber-studio"
      className="mt-8 space-y-5 rounded-3xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] p-5 sm:p-6 shadow-sm"
    >
      {/* Studio Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7E5E0] dark:border-[#262B36] pb-4">
        <div className="max-w-2xl space-y-1">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D97706]">
            RESTAURANT SUPPLY &bull; LEGAL TIMBER &bull; IMPORT &amp; INDIVIDUAL FOOTPRINT
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111317] dark:text-white">
            Accra Market Packaging Swap, FLEGT Timber &amp; Import Carbon Studio
          </h2>
          <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#94A3B8]">
            Translate everyday Ghanaian restaurant orders (<strong>Margarine, Half, Olonka, Apapaye Rubber</strong> in{" "}
            <strong>Polythene Bags Bundles, Sacks, or Bays</strong>) into responsibly sourced timber or Palm EFB packs, and measure{" "}
            <strong>GHL / DHL import freight</strong> and <strong>individual diner footprints</strong>.
          </p>
        </div>
        <span className="rounded-lg border border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 px-3 py-1.5 font-mono text-[10px] font-extrabold uppercase text-amber-800 dark:text-amber-300">
          NSUS Local Units &middot; FLEGT-VPA Ready
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Column 1: Local Market Units + Responsibly Sourced Timber + Import Logistics */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0E1117] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#111317] dark:text-white">
                1. Local Market Rubber Size &amp; Wholesale Pack
              </h3>
              <span className="font-mono text-[11px] font-bold text-[#D97706] tabular-nums">
                {wholesale.totalPieces.toLocaleString()} pcs &asymp; {wholesale.rubberMassKg} kg Rubber
              </span>
            </div>

            {/* Olonka / Apapaye / Half / Margarine buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LOCAL_BAG_SIZES.map((s) => {
                const active = s.id === sizeId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSizeId(s.id)}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      active
                        ? "border-[#111317] bg-[#111317] text-white dark:border-[#D97706] dark:bg-[#D97706] dark:text-[#111317]"
                        : "border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] text-[#111317] dark:text-white hover:border-[#D97706]"
                    }`}
                  >
                    <p className="text-xs font-extrabold">{s.label}</p>
                    <p
                      className={`mt-0.5 text-[10px] ${
                        active ? "text-stone-300 dark:text-stone-900" : "text-[#57534E] dark:text-[#94A3B8]"
                      }`}
                    >
                      {s.rubberWeightGrams} g rubber
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Polythene Bags Bundle / Sack / Bay + Quantity */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                  Wholesale Unit (Bundle / Sack / Bay)
                </label>
                <select
                  value={packId}
                  onChange={(e) => setPackId(e.target.value as WholesalePackId)}
                  className="mt-1 w-full rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] px-3 py-2 text-xs font-bold text-[#111317] dark:text-white"
                >
                  {WHOLESALE_PACKS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label} — {p.note}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                  Qty Ordered
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={packCount}
                  onChange={(e) => setPackCount(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1 w-full rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] px-3 py-2 font-mono text-xs font-extrabold tabular-nums text-[#111317] dark:text-white"
                />
              </div>
            </div>

            {/* Sustainable Swap Selector (Responsibly Sourced Timber / Palm EFB / Leaf+Clay) */}
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                Sustainable Restaurant Packaging Swap
              </label>
              <select
                value={swapId}
                onChange={(e) => setSwapId(e.target.value as SustainableSwapId)}
                className="mt-1 w-full rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] px-3 py-2 text-xs font-bold text-[#111317] dark:text-white"
              >
                {SUSTAINABLE_SWAPS.map((sw) => (
                  <option key={sw.id} value={sw.id}>
                    {sw.label}
                  </option>
                ))}
              </select>
              <div className="mt-2 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 px-3 py-2 text-[11px] text-amber-950 dark:text-amber-200">
                <span className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  [{wholesale.swap.badge}]{" "}
                </span>
                {wholesale.swap.detail}
              </div>
            </div>
          </div>

          {/* Section 2: Importation & Courier Freight (GHL / DHL / Tema Sea) */}
          <div className="rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0E1117] p-4 space-y-3">
            <h3 className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#111317] dark:text-white">
              2. Importation &amp; Logistics Freight (GHL / DHL / Tema Sea vs. Local)
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                  Logistics Service
                </label>
                <select
                  value={freightId}
                  onChange={(e) => setFreightId(e.target.value as FreightServiceId)}
                  className="mt-1 w-full rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] px-2.5 py-2 text-xs font-bold text-[#111317] dark:text-white"
                >
                  {FREIGHT_SERVICES.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                  Import Origin
                </label>
                <select
                  value={originId}
                  onChange={(e) => setOriginId(e.target.value as OriginLaneId)}
                  className="mt-1 w-full rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] px-2.5 py-2 text-xs font-bold text-[#111317] dark:text-white"
                >
                  {ORIGIN_LANES.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                  Shipment kg (Auto)
                </label>
                <input
                  type="number"
                  min={1}
                  placeholder={`${wholesale.rubberMassKg} kg`}
                  value={customKg}
                  onChange={(e) => setCustomKg(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] px-3 py-2 font-mono text-xs font-bold tabular-nums text-[#111317] dark:text-white"
                />
              </div>
            </div>

            {/* Wholesale Impact Readout */}
            <div className="grid grid-cols-3 gap-2 pt-1 font-mono tabular-nums">
              <div className="rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] p-2.5">
                <p className="text-[10px] text-[#57534E] dark:text-[#94A3B8]">IMPORTED + RUBBER</p>
                <p className="mt-0.5 text-sm font-extrabold text-red-700 dark:text-red-400">
                  {wholesale.totalCurrentKgCo2} kg CO2e
                </p>
                <p className="text-[10px] text-[#57534E] dark:text-[#94A3B8]">
                  Freight: {wholesale.importFreightKgCo2} kg
                </p>
              </div>
              <div className="rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] p-2.5">
                <p className="text-[10px] text-[#57534E] dark:text-[#94A3B8]">LOCAL SWAP</p>
                <p className="mt-0.5 text-sm font-extrabold text-[#111317] dark:text-sky-300">
                  {wholesale.totalLocalSwapKgCo2} kg CO2e
                </p>
                <p className="text-[10px] text-[#57534E] dark:text-[#94A3B8]">
                  Local haul: {wholesale.localFreightKgCo2} kg
                </p>
              </div>
              <div className="rounded-xl border border-[#111317] bg-[#111317] p-2.5 text-white">
                <p className="text-[10px] text-amber-300">NET CARBON CUT</p>
                <p className="mt-0.5 text-sm font-extrabold text-amber-400">
                  -{wholesale.netSavedKgCo2} kg
                </p>
                <p className="text-[10px] text-stone-300">{wholesale.pctReduction}% reduction</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopySpec}
              className="w-full rounded-xl bg-[#111317] hover:bg-[#27272A] dark:bg-[#D97706] dark:hover:bg-[#F59E0B] text-white dark:text-[#111317] py-2.5 text-xs font-extrabold transition"
            >
              Copy Accra Wholesale Swap Spec ({packCount} {wholesale.pack.label} &bull; {wholesale.size.label})
            </button>
            {copiedNote && (
              <p className="text-[11px] font-semibold text-[#D97706]">{copiedNote}</p>
            )}
          </div>
        </div>

        {/* Column 2: Individual Carbon Footprint Card (Diner / Per-Meal) */}
        <div className="lg:col-span-5">
          <div className="h-full rounded-2xl border border-[#111317] bg-[#111317] p-5 text-white shadow-md flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-3">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-400">
                    INDIVIDUAL CARBON FOOTPRINT
                  </p>
                  <h3 className="text-base font-extrabold text-white">
                    Per-Meal Diner &amp; Delivery Ledger
                  </h3>
                </div>
                <span className="rounded bg-amber-500/15 px-2 py-1 font-mono text-[10px] font-bold text-amber-300">
                  g CO2e / MEAL
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-stone-800 bg-[#0A0C10] px-3 py-2.5">
                  <span className="font-semibold text-stone-200">Packaging Mode</span>
                  <button
                    type="button"
                    onClick={() => setUseSustainableSwap((v) => !v)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-extrabold transition ${
                      useSustainableSwap
                        ? "bg-amber-500 text-[#111317]"
                        : "bg-stone-800 text-stone-300"
                    }`}
                  >
                    {useSustainableSwap ? "SUSTAINABLE SWAP ON" : `${wholesale.size.label.toUpperCase()} RUBBER`}
                  </button>
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase text-stone-400">
                    Restaurant Kitchen Fuel
                  </label>
                  <select
                    value={fuelId}
                    onChange={(e) => setFuelId(e.target.value as KitchenFuelId)}
                    className="mt-1 w-full rounded-xl border border-stone-700 bg-[#0A0C10] px-3 py-2 text-xs font-bold text-white"
                  >
                    {KITCHEN_FUELS.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.label} ({k.mealGramsCo2} g CO2e / meal)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-800 bg-[#0A0C10] px-3 py-2">
                  <label className="font-mono text-[10px] font-bold uppercase text-stone-400">
                    Takeaway Meals / Week
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={21}
                    value={mealsPerWeek}
                    onChange={(e) => setMealsPerWeek(Math.max(1, Number(e.target.value) || 1))}
                    className="w-20 rounded-lg border border-stone-700 bg-[#11141B] px-2.5 py-1 font-mono text-xs font-extrabold tabular-nums text-white"
                  />
                </div>
              </div>

              {/* Per-Meal Breakdown */}
              <div className="rounded-xl border border-stone-800 bg-[#0A0C10] p-4 font-mono tabular-nums space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] text-stone-400">YOUR MEAL FOOTPRINT</span>
                  <span className="text-2xl font-extrabold text-amber-400">
                    {individual.totalMealGramsCo2.toLocaleString()} g
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 border-t border-stone-800 pt-2.5 text-[10px]">
                  <div>
                    <span className="text-stone-500">PACKAGING</span>
                    <p className="font-bold text-white">{individual.packagingGramsCo2} g</p>
                  </div>
                  <div>
                    <span className="text-stone-500">IMPORT SHARE</span>
                    <p className="font-bold text-white">{individual.freightGramsCo2} g</p>
                  </div>
                  <div>
                    <span className="text-stone-500">KITCHEN FUEL</span>
                    <p className="font-bold text-white">{individual.fuelGramsCo2} g</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 font-mono text-[11px] tabular-nums">
              <div className="flex items-center justify-between text-amber-200">
                <span>ANNUAL PERSONAL IMPACT ({mealsPerWeek}x/wk)</span>
                <strong className="text-white">{individual.annualKgCo2} kg CO2e/yr</strong>
              </div>
              <p className="mt-1 text-[10px] text-amber-300">
                Saves ~<strong>{individual.annualSavedKgCo2} kg CO2e/year</strong> vs. imported rubber + raw charcoal takeaway.
              </p>
            </div>
          </div>
        </div>
      </div>
    
      {/* Collapsible Sources & Methodology Footer Card */}
      <details
        data-testid="footprint-sources-card"
        className="mt-6 rounded-2xl border border-stone-700/70 bg-stone-900/60 p-4 text-xs text-stone-300"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold text-white">
          <span>Sources &amp; Methodology (IPCC / WHO / UK DESNZ 2025 / PlasticsEurope / Ghana Grid)</span>
          <span className="rounded-full border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300">
            Click to expand citations
          </span>
        </summary>

        <div className="mt-4 space-y-3 border-t border-stone-700/60 pt-3">
          <p className="text-[11px] leading-relaxed text-stone-400">
            Default wholesale freight uses realistic Sea Container shipping (Tema Port) rather than air express.
            All per-meal and swap figures are comparative planning estimates; field fuel-weighing and supplier EPDs
            are required before formal MRV or carbon-credit claims.
          </p>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {FOOTPRINT_METHODOLOGY_SOURCES.map((item) => (
              <div
                key={item.domain}
                className="rounded-xl border border-stone-800 bg-stone-950/60 p-3"
              >
                <p className="font-semibold text-emerald-300">{item.domain}</p>
                <p className="mt-1 font-medium text-stone-200">{item.citation}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-stone-400">{item.scopeNote}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-3 space-y-1.5 text-[11px]">
            <p className="font-semibold text-white">Active Selection Factor Notes</p>
            <p className="text-stone-300">
              <strong className="text-stone-200">Baseline LDPE:</strong> {VIRGIN_LDPE_SOURCE}
            </p>
            <p className="text-stone-300">
              <strong className="text-stone-200">Selected Swap ({wholesale.swap.label}):</strong>{" "}
              {wholesale.swap.source}
            </p>
            <p className="text-stone-300">
              <strong className="text-stone-200">Selected Freight ({wholesale.freight.label}):</strong>{" "}
              {wholesale.freight.source}
            </p>
          </div>
        </div>
      </details>
</section>
  );
}