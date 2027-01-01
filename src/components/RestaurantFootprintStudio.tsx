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
import {
  EcoGradePill,
  EcoGradeScale,
  getFreightEcoGrade,
  getMealEcoGrade,
  getPackEcoGrade,
  getWholesaleEcoGrade,
} from "./EcoGradeBadge";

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

  const denomKg = Math.max(0.01, wholesale.rubberMassKg);
  const currentWholesaleGrade = getWholesaleEcoGrade(wholesale.totalCurrentKgCo2 / denomKg);
  const swapWholesaleGrade = getWholesaleEcoGrade(wholesale.totalLocalSwapKgCo2 / denomKg);

  const mealGrade = getMealEcoGrade(individual.totalMealGramsCo2);
  const packGrade = getPackEcoGrade(individual.packagingGramsCo2);
  const freightGrade = getFreightEcoGrade(individual.freightGramsCo2);
  const fuelGrade = getMealEcoGrade(individual.fuelGramsCo2);

  const baselineMealGrams = individual.totalMealGramsCo2 + individual.savedPerMealGrams;
  const mealPctCleaner =
    baselineMealGrams > 0 ? Math.round((individual.savedPerMealGrams / baselineMealGrams) * 100) : 0;

  function handleCopySpec() {
    const line = `CarbonIQ Swap: Replace ${packCount} ${wholesale.pack.label}(s) of ${wholesale.size.label} (${wholesale.totalPieces.toLocaleString("en-US")} pcs, ~${wholesale.rubberMassKg} kg) with ${wholesale.swap.label}. Grade ${currentWholesaleGrade.grade} -> ${swapWholesaleGrade.grade} (${wholesale.pctReduction}% cleaner, saves ~${wholesale.netSavedKgCo2} kg CO2e vs ${wholesale.freight.label}).`;
    void navigator.clipboard?.writeText(line);
    setCopiedNote("Spec copied - paste into WhatsApp or a supplier quote.");
    setTimeout(() => setCopiedNote(null), 4000);
  }

  return (
    <section
      id="footprint-timber-studio"
      className="mt-4 space-y-5 rounded-3xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] p-4 sm:p-6 shadow-sm"
    >
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E5E0] dark:border-[#262B36] pb-3.5">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#111317] dark:text-white">
            Meal &amp; Packaging Impact
          </h2>
          <p className="text-xs text-[#57534E] dark:text-[#94A3B8]">
            Pick your pack, swap, and kitchen fuel to see your A-E eco-grade.
          </p>
        </div>
        <span className="rounded-lg border border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
          Sea Freight Default &middot; Hover grades for g CO<sub>2</sub>e
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Column 1: Wholesale Pack + Import Freight */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0E1117] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#111317] dark:text-white">
                1. Pack Size &amp; Swap
              </h3>
              <span className="font-mono text-[11px] font-bold text-[#D97706] tabular-nums">
                {wholesale.totalPieces.toLocaleString("en-US")} pcs &asymp; {wholesale.rubberMassKg} kg
              </span>
            </div>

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
                      {s.rubberWeightGrams} g/bag
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="ciq-restaurantfootprintstudio-select" className="block font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                  Wholesale Unit
                </label>
                <select id="ciq-restaurantfootprintstudio-select" name="ciq-restaurantfootprintstudio-select"
                  value={packId}
                  onChange={(e) => setPackId(e.target.value as WholesalePackId)}
                  className="mt-1 w-full rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] px-3 py-2 text-xs font-bold text-[#111317] dark:text-white"
                >
                  {WHOLESALE_PACKS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label} - {p.note}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ciq-restaurantfootprintstudio-input" className="block font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                  Qty
                </label>
                <input id="ciq-restaurantfootprintstudio-input" name="ciq-restaurantfootprintstudio-input"
                  type="number"
                  min={1}
                  max={500}
                  value={packCount}
                  onChange={(e) => setPackCount(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1 w-full rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] px-3 py-2 font-mono text-xs font-extrabold tabular-nums text-[#111317] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ciq-restaurantfootprintstudio-select-1" className="block font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                Eco-Friendly Swap
              </label>
              <select id="ciq-restaurantfootprintstudio-select-1" name="ciq-restaurantfootprintstudio-select-1"
                value={swapId}
                onChange={(e) => setSwapId(e.target.value as SustainableSwapId)}
                className="mt-1 w-full rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] px-3 py-2 text-xs font-bold text-[#111317] dark:text-white"
              >
                {SUSTAINABLE_SWAPS.map((sw) => {
                  const swGrade = getPackEcoGrade(sw.perMealGramsCo2);
                  return (
                    <option key={sw.id} value={sw.id}>
                      [Grade {swGrade.grade}] {sw.label}
                    </option>
                  );
                })}
              </select>
              <p className="mt-1.5 text-[11px] text-[#57534E] dark:text-[#94A3B8]">
                <span className="font-mono text-[10px] font-bold uppercase text-[#D97706]">
                  {wholesale.swap.badge}:{" "}
                </span>
                {wholesale.swap.detail}
              </p>
            </div>
          </div>

          {/* Section 2: Import Logistics + Grade Comparison */}
          <div className="rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0E1117] p-4 space-y-3">
            <h3 className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#111317] dark:text-white">
              2. Shipping &amp; Swap Rating
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="ciq-restaurantfootprintstudio-select-2" className="block font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                  Freight Mode
                </label>
                <select id="ciq-restaurantfootprintstudio-select-2" name="ciq-restaurantfootprintstudio-select-2"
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
                <label htmlFor="ciq-restaurantfootprintstudio-select-3" className="block font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                  Origin
                </label>
                <select id="ciq-restaurantfootprintstudio-select-3" name="ciq-restaurantfootprintstudio-select-3"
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
                <label htmlFor="ciq-restaurantfootprintstudio-input-4" className="block font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                  Weight kg (Auto)
                </label>
                <input id="ciq-restaurantfootprintstudio-input-4" name="ciq-restaurantfootprintstudio-input-4"
                  type="number"
                  min={1}
                  placeholder={`${wholesale.rubberMassKg} kg`}
                  value={customKg}
                  onChange={(e) => setCustomKg(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] px-3 py-2 font-mono text-xs font-bold tabular-nums text-[#111317] dark:text-white"
                />
              </div>
            </div>

            {/* Wholesale Grade Readout (Hover for exact kg CO2e) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <div className="rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] p-2.5 flex flex-col justify-between gap-1.5">
                <p className="font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                  Imported Rubber
                </p>
                <EcoGradePill
                  info={currentWholesaleGrade}
                  tooltip={`${wholesale.totalCurrentKgCo2} kg CO2e total (${wholesale.importFreightKgCo2} kg freight)`}
                />
              </div>
              <div className="rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#11141B] p-2.5 flex flex-col justify-between gap-1.5">
                <p className="font-mono text-[10px] font-bold uppercase text-[#57534E] dark:text-[#94A3B8]">
                  Local Swap
                </p>
                <EcoGradePill
                  info={swapWholesaleGrade}
                  tooltip={`${wholesale.totalLocalSwapKgCo2} kg CO2e total (${wholesale.localFreightKgCo2} kg local haul)`}
                />
              </div>
              <div
                tabIndex={0}
                title={`Saves ${wholesale.netSavedKgCo2} kg CO2e vs. ${wholesale.freight.label}`}
                className="group relative rounded-xl border border-[#111317] bg-[#111317] p-2.5 text-white cursor-help"
              >
                <p className="font-mono text-[10px] font-bold uppercase text-amber-300">Impact Cut</p>
                <p className="mt-1 font-mono text-base font-extrabold text-amber-400 tabular-nums">
                  {wholesale.pctReduction}% cleaner
                </p>
                <span
                  role="tooltip"
                  className="pointer-events-none hidden sm:block absolute right-0 bottom-full z-50 mb-2 whitespace-nowrap rounded-lg bg-[#0A0C10] px-2.5 py-1 font-mono text-[11px] font-medium text-white opacity-0 shadow-lg ring-1 ring-white/20 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  Saves {wholesale.netSavedKgCo2} kg CO<sub>2</sub>e
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopySpec}
              className="w-full rounded-xl bg-[#111317] hover:bg-[#27272A] dark:bg-[#D97706] dark:hover:bg-[#F59E0B] text-white dark:text-[#111317] py-2.5 text-xs font-extrabold transition"
            >
              Copy Swap Quote ({packCount} {wholesale.pack.label} &bull; {wholesale.size.label})
            </button>
            {copiedNote && <p className="text-[11px] font-semibold text-[#D97706]">{copiedNote}</p>}
          </div>
        </div>

        {/* Column 2: Per-Meal A-E Eco-Grade Card */}
        <div className="lg:col-span-5">
          <div className="h-full rounded-2xl border border-[#111317] bg-[#111317] p-5 text-white shadow-md flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-3">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-400">
                    MEAL ECO-GRADE
                  </p>
                  <h3 className="text-base font-extrabold text-white">Your Takeaway Score</h3>
                </div>
                <span className="rounded bg-amber-500/15 px-2 py-1 font-mono text-[10px] font-bold text-amber-300">
                  A-E SCALE
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-stone-800 bg-[#0A0C10] px-3 py-2.5">
                  <span className="font-semibold text-stone-200">Packaging</span>
                  <button
                    type="button"
                    onClick={() => setUseSustainableSwap((v) => !v)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-extrabold transition ${
                      useSustainableSwap
                        ? "bg-amber-500 text-[#111317]"
                        : "bg-stone-800 text-stone-300"
                    }`}
                  >
                    {useSustainableSwap ? "ECO SWAP ON" : `${wholesale.size.label.toUpperCase()} RUBBER`}
                  </button>
                </div>

                <div>
                  <label htmlFor="ciq-restaurantfootprintstudio-select-5" className="block font-mono text-[10px] font-bold uppercase text-stone-400">
                    Kitchen Fuel
                  </label>
                  <select id="ciq-restaurantfootprintstudio-select-5" name="ciq-restaurantfootprintstudio-select-5"
                    value={fuelId}
                    onChange={(e) => setFuelId(e.target.value as KitchenFuelId)}
                    className="mt-1 w-full rounded-xl border border-stone-700 bg-[#0A0C10] px-3 py-2 text-xs font-bold text-white"
                  >
                    {KITCHEN_FUELS.map((k) => {
                      const kGrade = getMealEcoGrade(k.mealGramsCo2);
                      return (
                        <option key={k.id} value={k.id}>
                          [Grade {kGrade.grade}] {k.label}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-800 bg-[#0A0C10] px-3 py-2">
                  <label htmlFor="ciq-restaurantfootprintstudio-input-6" className="font-mono text-[10px] font-bold uppercase text-stone-400">
                    Meals / Week
                  </label>
                  <input id="ciq-restaurantfootprintstudio-input-6" name="ciq-restaurantfootprintstudio-input-6"
                    type="number"
                    min={1}
                    max={21}
                    value={mealsPerWeek}
                    onChange={(e) => setMealsPerWeek(Math.max(1, Number(e.target.value) || 1))}
                    className="w-20 rounded-lg border border-stone-700 bg-[#11141B] px-2.5 py-1 font-mono text-xs font-extrabold tabular-nums text-white"
                  />
                </div>
              </div>

              {/* Main Visual A-E Score + 3-Part Grade Breakdown */}
              <div className="rounded-xl border border-stone-800 bg-[#0A0C10] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase text-stone-400">OVERALL RATING</p>
                    <p className="mt-0.5 text-lg font-extrabold text-white">{mealGrade.label}</p>
                  </div>
                  <EcoGradeScale
                    info={mealGrade}
                    tooltip={`${individual.totalMealGramsCo2.toLocaleString("en-US")} g CO2e / meal`}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 border-t border-stone-800 pt-3">
                  <div className="space-y-1">
                    <span className="block font-mono text-[10px] text-stone-400">PACK</span>
                    <EcoGradePill
                      compact
                      info={packGrade}
                      tooltip={`Packaging: ${individual.packagingGramsCo2} g CO2e`}
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="block font-mono text-[10px] text-stone-400">SHIPPING</span>
                    <EcoGradePill
                      compact
                      info={freightGrade}
                      tooltip={`Import share: ${individual.freightGramsCo2} g CO2e`}
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="block font-mono text-[10px] text-stone-400">FUEL</span>
                    <EcoGradePill
                      compact
                      info={fuelGrade}
                      tooltip={`Kitchen fuel: ${individual.fuelGramsCo2} g CO2e`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div
              tabIndex={0}
              title={`Annual total: ${individual.annualKgCo2} kg CO2e/yr (saves ${individual.annualSavedKgCo2} kg CO2e/yr)`}
              className="group relative rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs cursor-help"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-amber-200">
                  vs. Charcoal + Rubber ({mealsPerWeek * 52} meals/yr)
                </span>
                <strong className="font-mono text-sm text-white tabular-nums">
                  {mealPctCleaner > 0 ? `${mealPctCleaner}% cleaner` : "Baseline"}
                </strong>
              </div>
              <span
                role="tooltip"
                className="pointer-events-none hidden sm:block absolute right-0 bottom-full z-50 mb-2 whitespace-nowrap rounded-lg bg-[#0A0C10] px-2.5 py-1 font-mono text-[11px] font-medium text-amber-300 opacity-0 shadow-lg ring-1 ring-white/20 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {individual.annualKgCo2} kg CO<sub>2</sub>e/yr (saves {individual.annualSavedKgCo2} kg/yr)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Numbers & Sources Audit Drawer */}
      <details
        data-testid="footprint-sources-card"
        className="mt-4 rounded-2xl border border-stone-700/70 bg-stone-900/90 p-4 text-xs text-stone-300"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold text-white">
          <span>Numbers &amp; Sources (Exact g/kg CO<sub>2</sub>e, IPCC / WHO / DESNZ 2025)</span>
          <span className="rounded-full border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300">
            Expand audit view
          </span>
        </summary>

        <div className="mt-4 space-y-3 border-t border-stone-700/60 pt-3">
          {/* Exact Numbers Audit Table */}
          <div className="grid gap-2.5 sm:grid-cols-2 font-mono text-[11px] tabular-nums">
            <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-3 space-y-1">
              <p className="font-sans font-semibold text-amber-300">Exact Per-Meal Numbers</p>
              <p>Total: <strong className="text-white">{individual.totalMealGramsCo2.toLocaleString("en-US")} g CO<sub>2</sub>e / meal</strong> (Grade {mealGrade.grade})</p>
              <p className="text-stone-400">
                Pack: {individual.packagingGramsCo2} g &middot; Freight: {individual.freightGramsCo2} g &middot; Fuel: {individual.fuelGramsCo2} g
              </p>
              <p className="text-stone-400">
                Annual ({mealsPerWeek}x/wk): {individual.annualKgCo2} kg CO<sub>2</sub>e/yr (saves {individual.annualSavedKgCo2} kg/yr)
              </p>
            </div>
            <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-3 space-y-1">
              <p className="font-sans font-semibold text-amber-300">Exact Wholesale Order Numbers</p>
              <p>Current rubber + freight: <strong className="text-white">{wholesale.totalCurrentKgCo2} kg CO<sub>2</sub>e</strong> ({wholesale.importFreightKgCo2} kg freight)</p>
              <p>Local swap + haul: <strong className="text-white">{wholesale.totalLocalSwapKgCo2} kg CO<sub>2</sub>e</strong> ({wholesale.localFreightKgCo2} kg haul)</p>
              <p className="text-emerald-300">
                Net cut: -{wholesale.netSavedKgCo2} kg CO<sub>2</sub>e ({wholesale.pctReduction}% reduction)
              </p>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-stone-400">
            Default wholesale freight uses Sea Container shipping (Tema Port). All per-meal and swap figures are comparative planning estimates; field fuel-weighing and supplier EPDs are required before formal MRV or carbon-credit claims.
          </p>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {FOOTPRINT_METHODOLOGY_SOURCES.map((item) => (
              <div key={item.domain} className="rounded-xl border border-stone-800 bg-stone-950/60 p-3">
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