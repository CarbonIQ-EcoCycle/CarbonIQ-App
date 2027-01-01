"use client";

import RestaurantFootprintStudio from "@/components/RestaurantFootprintStudio";

import { useEffect, useState } from "react";
import { getCachedSwapAdvice, saveCachedSwapAdvice, getOfflineFallbackAdvice } from "@/lib/swapAdvisorCache";
import Link from "next/link";
import { Recycle } from "lucide-react";
import { enqueueOrSend, supabase } from "@/lib/offlineQueue";
import {
  ArtisanalHeroArt,
  AsankaBowlIcon,
  BriquetteIcon,
  EcoPackIcon,
  PalmSparkIcon,
  PotterSealIcon,
  SteamingBowlScanIcon,
} from "@/components/CraftIcons";
import {
  ACCRA_ZONES,
  type DishType,
  type PackCheckResult,
  type Supplier,
  type SupplyCategory,
} from "@/lib/types";

export default function SourcePage() {
  const [category, setCategory] = useState<SupplyCategory>("eco_packaging");
  const [dishType, setDishType] = useState<DishType>("waakye_rice");
  const [accraZone, setAccraZone] = useState(ACCRA_ZONES[0]);
  const [vendorName, setVendorName] = useState("");
  const [vendorPhone, setVendorPhone] = useState("");
  const [itemNeeded, setItemNeeded] = useState("Unlined Bagasse Clamshell (750ml)");
  const [weeklyQty, setWeeklyQty] = useState(300);
  const [joinBulkPool, setJoinBulkPool] = useState(true);
  const [hasBackhaul, setHasBackhaul] = useState(true);
  const [backhaulStream, setBackhaulStream] = useState("dry_corn_husks");
  const [statusMsg, setStatusMsg] = useState("");

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(true);

  const [packChecking, setPackChecking] = useState(false);
  const [packResult, setPackResult] = useState<PackCheckResult | null>(null);
  const [bowlCheck, setBowlCheck] = useState<"heavy_ceramic" | "light_melamine" | null>(null);

  const [advising, setAdvising] = useState(false);
  const [advice, setAdvice] = useState<{
    best_swap: string;
    why_it_fits: string;
    trap_to_avoid: string;
    pre_sort_backhaul_tip: string;
  } | null>(null);

  useEffect(() => {
    if (!supabase) {
      setLoadingSuppliers(false);
      return;
    }
    supabase
      .from("suppliers")
      .select("*")
      .order("verified", { ascending: false })
      .then(({ data }) => {
        if (data) setSuppliers(data as Supplier[]);
        setLoadingSuppliers(false);
      });
  }, []);

  async function handlePackUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPackChecking(true);
    setBowlCheck(null);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = String(reader.result).split(",")[1];
      try {
        const res = await fetch("/api/pack-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64, mimeType: file.type }),
        });
        const data = await res.json();
        if (data?.result) {
          setPackResult(data.result);
          await enqueueOrSend("pack_checks", {
            accra_zone: accraZone,
            detected_material: data.result.material,
            bowl_physical_check: data.result.needs_bowl_physical_check ? null : "not_applicable",
            eps_ban_2027_legal: data.result.eps_ban_2027_legal,
            microwave_safe: data.result.microwave_safe,
            recyclable_or_compostable: data.result.recyclable_or_compostable,
            verdict_summary: data.result.verdict_note,
          });
        } else {
          setStatusMsg(data?.error || "Could not read this photo. Try a clearer shot in good light.");
        }
      } catch {
        setStatusMsg("Offline - pack check requires internet; request form still works offline.");
      } finally {
        setPackChecking(false);
      }
    };
    reader.readAsDataURL(file);
  }

  async function runSwapAdvisor() {
    setAdvising(true);
    try {
      const cached = getCachedSwapAdvice(dishType, category, accraZone);
      if (cached) {
        setAdvice(cached);
        setItemNeeded(cached.best_swap);
        return;
      }
      const res = await fetch("/api/swap-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dish_type: dishType, category, accra_zone: accraZone }),
      });
      const data = await res.json();
      if (data?.advice) {
        saveCachedSwapAdvice(dishType, category, accraZone, data.advice);
        setAdvice(data.advice);
        setItemNeeded(data.advice.best_swap);
      } else {
        throw new Error("Advisor error");
      }
    } catch {
      const fallback = getOfflineFallbackAdvice(dishType, category);
      setAdvice(fallback);
      setItemNeeded(fallback.best_swap);
    } finally {
      setAdvising(false);
    }
  }

  async function submitRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!vendorName.trim() || !vendorPhone.trim()) {
      setStatusMsg("Enter your stall name and WhatsApp/phone number.");
      return;
    }
    const { synced } = await enqueueOrSend("vendor_requests", {
      vendor_name: vendorName.trim(),
      vendor_phone: vendorPhone.trim(),
      dish_type: dishType,
      category,
      item_needed: itemNeeded.trim(),
      weekly_qty: Number(weeklyQty),
      unit_label: category === "clean_fuel" ? "kg" : category === "artisan_craftware" ? "bowls" : "packs",
      accra_zone: accraZone,
      delivery_mode: "okada",
      join_bulk_pool: joinBulkPool,
      has_sorted_backhaul: hasBackhaul,
      backhaul_stream: hasBackhaul ? backhaulStream : null,
      status: "open",
    });
    if (synced) {
      setVendorName("");
      setVendorPhone("");
    }
    setStatusMsg(
      synced
        ? "Request live on Supplier Board. Nearby vetted suppliers can now quote."
        : "Saved locally (offline queue) - will sync automatically when you are back online."
    );
  }

  const filteredSuppliers = suppliers.filter((s) => s.category === category);

  const CATEGORY_OPTIONS = [
    {
      id: "eco_packaging" as const,
      label: "Eco Packs",
      sub: "Bagasse & Leaves",
      icon: EcoPackIcon,
    },
    {
      id: "artisan_craftware" as const,
      label: "Craftware",
      sub: "Clay Asanka & Wood",
      icon: AsankaBowlIcon,
    },
    {
      id: "clean_fuel" as const,
      label: "Briquettes",
      sub: "Coconut & Husk Fuel",
      icon: BriquetteIcon,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Artisanal Hero Banner */}
      <section className="rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#11141B] p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EFECE6] dark:bg-[#2B1E18] px-3 py-1 text-[11px] font-semibold text-[#92400E] dark:text-[#F5C28B]">
            <PotterSealIcon className="h-3.5 w-3.5" />
            Real Ghanaian Craftsmanship &middot; Zero Melamine &middot; Zero Styrofoam
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111317] dark:text-[#F7F6F2]">
            Source Fired Clayware, Sanitized Leaves &amp; Clean Briquettes Directly
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#94A3B8] leading-relaxed">
            Built for Accra waakye stalls, chop bars, and campus canteens transitioning before January 1, 2027. Pool weekly orders by market zone and trade pre-sorted dry waste on backhaul.
          </p>
        </div>
        <div className="shrink-0">
          <ArtisanalHeroArt className="w-56 sm:w-64 h-auto" />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          <section className="rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#11141B] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Post Weekly Supply Request</h3>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#EFECE6] dark:bg-[#1E2430] text-[#57534E] dark:text-[#D5C3B3]">
                Accra Directory
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {CATEGORY_OPTIONS.map(({ id, label, sub, icon: Icon }) => {
                const active = category === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCategory(id)}
                    className={`flex flex-col items-center text-center p-3 rounded-xl border transition ${
                      active
                        ? "bg-[#111317] text-white border-[#111317] dark:bg-[#D97706] dark:text-[#111317] dark:border-[#D97706] shadow-xs"
                        : "bg-[#F7F6F2] dark:bg-[#0E1117] border-[#D6D3CD] dark:border-[#262B36] hover:border-[#D97706]/50"
                    }`}
                  >
                    <Icon className="h-6 w-6 mb-1.5" />
                    <span className="text-xs font-bold leading-tight">{label}</span>
                    <span
                      className={`text-[10px] mt-0.5 hidden sm:block ${
                        active ? "text-[#FEF3C7]" : "text-[#57534E] dark:text-[#94A3B8]"
                      }`}
                    >
                      {sub}
                    </span>
                  </button>
                );
              })}
            </div>

            {category === "clean_fuel" && (
              <div className="rounded-xl bg-[#111317] border border-amber-500/40 p-3.5 text-xs text-[#F7F6F2] space-y-1">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  Commercial Grill Kiosk Loop &middot; Smoke + Cooling + Briquettes
                </div>
                <p className="text-stone-300 leading-relaxed">
                  Pair Old Fadama coconut-husk briquettes with a <strong className="text-white">CarbonIQ Edge</strong> dual-relay node (Relay 1 auto-exhaust cooling + Relay 2 midday chiller VPP) to reduce indoor soot and log verified kitchen telemetry.
                </p>
              </div>
            )}

            {category === "artisan_craftware" && (
              <div className="rounded-xl bg-[#EFECE6] dark:bg-[#2B1E18] border border-[#E5C4A8] dark:border-[#5C3A28] p-3.5 text-xs flex items-start gap-2.5 text-[#7A2E19] dark:text-[#C2EBDA]">
                <PotterSealIcon className="h-5 w-5 shrink-0 mt-0.5 text-[#D97706] dark:text-[#F5C28B]" />
                <div>
                  <strong>Melamine-Free Artisan Guarantee:</strong> Only lead-free clay pottery (<em>asanka</em>), calabash, solid carved wood, and woven serving baskets are permitted.
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select id="ciq-legacyhomepage-select" name="ciq-legacyhomepage-select" aria-label={"Select option"}
                value={dishType}
                onChange={(e) => setDishType(e.target.value as DishType)}
                className="rounded-lg border border-[#D6D3CD] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0E1117] px-3 py-2.5 text-xs font-medium"
              >
                <option value="waakye_rice">Waakye / Jollof / Rice</option>
                <option value="kenkey">Kenkey (Ga / Fante)</option>
                <option value="hot_soup_stew">Hot Soup / Chop-Bar Stew</option>
                <option value="khebab_grill">Khebab / Grilled Tilapia</option>
              </select>
              <select id="ciq-legacyhomepage-select-1" name="ciq-legacyhomepage-select-1" aria-label={"Select option"}
                value={accraZone}
                onChange={(e) => setAccraZone(e.target.value)}
                className="rounded-lg border border-[#D6D3CD] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0E1117] px-3 py-2.5 text-xs font-medium"
              >
                {ACCRA_ZONES.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={runSwapAdvisor}
              disabled={advising}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#D97706] bg-[#FFFBEB] dark:bg-[#1C1917] text-[#92400E] dark:text-[#F5D08A] py-2.5 text-xs font-bold hover:bg-[#FEF3C7] dark:hover:bg-[#292524] transition"
            >
              <PalmSparkIcon className="h-4 w-4" />
              {advising ? "Checking Best Accra Swap..." : "AI Swap & Pre-Sort Tip"}
            </button>

            {advice && (
              <div className="rounded-xl bg-[#F7F6F2] dark:bg-[#0E1117] border border-[#D6D3CD] dark:border-[#262B36] p-4 text-xs space-y-1.5">
                <div className="font-display font-bold text-sm text-[#92400E] dark:text-[#F59E0B]">
                  Best Swap: {advice.best_swap}
                </div>
                <p>{advice.why_it_fits}</p>
                <p className="text-[#9E2A2B] dark:text-[#F49A8A] font-semibold">
                  Avoid: {advice.trap_to_avoid}
                </p>
                <p className="text-[#92400E] dark:text-[#F5C28B] font-medium flex items-start gap-1.5 pt-1">
                  <Recycle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  <span>{advice.pre_sort_backhaul_tip}</span>
                </p>
              </div>
            )}

            <form onSubmit={submitRequest} className="space-y-3 pt-3 border-t border-[#D6D3CD] dark:border-[#262B36]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input id="ciq-legacyhomepage-stall-canteen-name" name="ciq-legacyhomepage-stall-canteen-name" aria-label={"Stall / Canteen Name"}
                  placeholder="Stall / Canteen Name"
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  className="rounded-lg border border-[#D6D3CD] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0E1117] px-3 py-2.5 text-xs"
                />
                <input id="ciq-legacyhomepage-whatsapp-024" name="ciq-legacyhomepage-whatsapp-024" aria-label={"WhatsApp (024...)"}
                  placeholder="WhatsApp (024...)"
                  value={vendorPhone}
                  onChange={(e) => setVendorPhone(e.target.value)}
                  className="rounded-lg border border-[#D6D3CD] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0E1117] px-3 py-2.5 text-xs font-mono"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input id="ciq-legacyhomepage-input" name="ciq-legacyhomepage-input" aria-label={"Input field"}
                  value={itemNeeded}
                  onChange={(e) => setItemNeeded(e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-[#D6D3CD] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0E1117] px-3 py-2.5 text-xs"
                />
                <input id="ciq-legacyhomepage-input-2" name="ciq-legacyhomepage-input-2" aria-label={"Input field"}
                  type="number"
                  min={10}
                  value={weeklyQty}
                  onChange={(e) => setWeeklyQty(Number(e.target.value))}
                  className="rounded-lg border border-[#D6D3CD] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0E1117] px-3 py-2.5 text-xs font-mono"
                />
              </div>

              <label className="flex items-center gap-2 text-xs">
                <input id="ciq-legacyhomepage-input-3" name="ciq-legacyhomepage-input-3"
                  type="checkbox"
                  checked={joinBulkPool}
                  onChange={(e) => setJoinBulkPool(e.target.checked)}
                  className="accent-[#D97706]"
                />
                <span>Join <strong>{accraZone}</strong> bulk pool to lower unit price</span>
              </label>

              <label className="flex items-center gap-2 text-xs">
                <input id="ciq-legacyhomepage-input-4" name="ciq-legacyhomepage-input-4"
                  type="checkbox"
                  checked={hasBackhaul}
                  onChange={(e) => setHasBackhaul(e.target.checked)}
                  className="accent-[#D97706]"
                />
                <span>I pre-sort dry waste for backhaul pickup (creates sorter jobs)</span>
              </label>

              {hasBackhaul && (
                <div className="space-y-2">
                  <select id="ciq-legacyhomepage-select-5" name="ciq-legacyhomepage-select-5" aria-label={"Select option"}
                    value={backhaulStream}
                    onChange={(e) => setBackhaulStream(e.target.value)}
                    className="w-full rounded-lg border border-[#D6D3CD] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0E1117] px-3 py-2.5 text-xs"
                  >
                    <option value="dry_corn_husks">Pre-sorted Dry Corn Husks / Leaves (Briquette Feedstock)</option>
                    <option value="coconut_shells">Pre-sorted Dry Coconut Husks (Old Fadama Briquettes)</option>
                    <option value="PALM_KERNEL_SHELL">Palm Kernel Shells (PALM_KERNEL_SHELL — High-Heat PKS Briquettes)</option>
                    <option value="PALM_EFB_FIBER">Palm Empty Fruit Bunches (PALM_EFB_FIBER — Post-EPS Takeaway Pulp)</option>
                    <option value="FLEGT_TIMBER_KRAFT">Responsibly Sourced Timber / Kraft Offcuts (FLEGT-VPA / FSC)</option>
                    <option value="clean_pet">Rinsed &amp; Sorted PET Bottles / Rigid PP Tubs (EcoCycle Hub)</option>
                  </select>
                  {(backhaulStream === "PALM_EFB_FIBER" || backhaulStream === "PALM_KERNEL_SHELL") && (
                    <p data-tip="PALM_EFB_FIBER_TIP" className="rounded-lg border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 px-3 py-2 text-[11px] font-semibold text-amber-900 dark:text-amber-300">
                      {backhaulStream === "PALM_EFB_FIBER"
                        ? "PALM_EFB_FIBER routes to unlined post-2027 EPS takeaway pulp mills or briquette binders (Stage-2 weighed in EcoCycle)."
                        : "PALM_KERNEL_SHELL (~16–19 MJ/kg) routes to PKS briquette presses & unlocks Edge CH-02 commercial grill MRV."}
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-[#111317] hover:bg-[#27272A] dark:bg-[#D97706] dark:hover:bg-[#F59E0B] text-white dark:text-[#111317] py-3 text-xs font-extrabold transition shadow-xs"
              >
                Post Supply Request to Supplier Board
              </button>

              {statusMsg && (
                <p className="text-xs font-semibold text-[#92400E] dark:text-[#F5C28B]">
                  {statusMsg}
                </p>
              )}
            </form>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-2xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#11141B] p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display text-base font-bold flex items-center gap-2">
                <SteamingBowlScanIcon className="h-5 w-5 text-[#D97706]" />
                Quick Pack Safety Check
              </h3>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#FFFBEB] text-[#92400E] border border-[#FCD34D]">
                Pre-Buy Scan
              </span>
            </div>
            <p className="text-xs text-[#57534E] dark:text-[#94A3B8] mb-3.5 leading-relaxed">
              Snap a container or bowl before buying a bale: check 2027 EPS ban legality, hot-stew safety, and how to sort it for recovery.
            </p>

            <label className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#111317] hover:bg-[#27272A] text-[#F7F6F2] py-2.5 text-xs font-semibold cursor-pointer transition">
              <SteamingBowlScanIcon className="h-4 w-4 text-[#E8B256]" />
              {packChecking ? "Scanning container..." : "Scan or Upload Container Photo"}
              <input id="ciq-legacyhomepage-input-6" name="ciq-legacyhomepage-input-6" type="file" accept="image/*" capture="environment" onChange={handlePackUpload} className="hidden" />
            </label>

            {packResult && (
              <div className="mt-3.5 rounded-xl border border-[#D6D3CD] dark:border-[#262B36] p-3.5 text-xs space-y-2 bg-[#F7F6F2] dark:bg-[#0E1117]">
                <div className="font-display font-bold text-sm">{packResult.material}</div>
                <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                  <span
                    className={`px-2 py-0.5 rounded ${
                      packResult.eps_ban_2027_legal
                        ? "bg-[#EFECE6] text-[#7A2E19]"
                        : "bg-red-100 text-red-900"
                    }`}
                  >
                    2027 Ban: {packResult.eps_ban_2027_legal ? "LEGAL" : "BANNED"}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded ${
                      packResult.microwave_safe
                        ? "bg-[#EFECE6] text-[#7A2E19]"
                        : "bg-[#FFFBEB] text-[#92400E]"
                    }`}
                  >
                    Microwave: {packResult.microwave_safe ? "SAFE" : "NO"}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded ${
                      packResult.recyclable_or_compostable
                        ? "bg-[#EFECE6] text-[#7A2E19]"
                        : "bg-[#E7E5E0] text-[#292524]"
                    }`}
                  >
                    Recoverable: {packResult.recyclable_or_compostable ? "YES" : "NO"}
                  </span>
                </div>

                {packResult.needs_bowl_physical_check && (
                  <div className="rounded-lg bg-[#FFFBEB] border border-[#FCD34D] p-2.5 space-y-2 text-[#78350F]">
                    <p className="font-semibold flex items-center gap-1.5">
                      <PotterSealIcon className="h-4 w-4 text-[#D97706]" /> 2-Second Physical Check (Glossy Bowl):
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBowlCheck("heavy_ceramic")}
                        className={`py-1.5 rounded border text-[11px] font-semibold ${
                          bowlCheck === "heavy_ceramic"
                            ? "bg-[#003654] text-white border-[#003654]"
                            : "bg-white border-[#D6D3CD]"
                        }`}
                      >
                        Heavy &amp; Stone-Like (Ceramic)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBowlCheck("light_melamine");
                          setCategory("artisan_craftware");
                        }}
                        className={`py-1.5 rounded border text-[11px] font-semibold ${
                          bowlCheck === "light_melamine"
                            ? "bg-[#003654] text-white border-[#003654]"
                            : "bg-white border-[#D6D3CD]"
                        }`}
                      >
                        Light &amp; Plastic-Like (Melamine)
                      </button>
                    </div>
                    {bowlCheck === "light_melamine" && (
                      <p className="text-[11px] text-red-800 font-medium">
                        Avoid for hot acidic stews (&gt;70C) or microwaves - melamine-formaldehyde leaches and cannot be recycled.
                      </p>
                    )}
                  </div>
                )}

                <p>{packResult.verdict_note}</p>
                <p className="text-[#92400E] dark:text-[#F5C28B] font-medium">
                  Pre-Sort Tip: {packResult.sorting_guidance}
                </p>
              </div>
            )}
          </section>

          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#57534E] dark:text-[#94A3B8]">
                Registered Suppliers ({filteredSuppliers.length})
              </h3>
              <Link
                href="/board?onboard=1"
                className="text-xs font-bold text-[#92400E] dark:text-[#F59E0B] hover:underline"
              >
                Register as a local supplier &rarr;
              </Link>
            </div>

            {loadingSuppliers ? (
              <div className="rounded-xl border border-[#D6D3CD] bg-[#FFFFFF] dark:bg-[#11141B] p-4 text-xs text-[#57534E]">
                Loading live suppliers...
              </div>
            ) : filteredSuppliers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D6D3CD] bg-[#FFFFFF] dark:bg-[#11141B] p-4 text-xs text-[#57534E] dark:text-[#94A3B8]">
                No suppliers registered in this category yet. Use <strong>Register as a local supplier</strong> to join the Accra supplier directory.
              </div>
            ) : (
              filteredSuppliers.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#11141B] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-sm font-bold">{s.business_name}</h4>
                      <p className="text-[11px] text-[#57534E] dark:text-[#94A3B8]">{s.accra_zone}</p>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#92400E] dark:text-[#F5C28B] bg-[#EFECE6] dark:bg-[#2B1E18] px-2 py-0.5 rounded">
                      GHS {Number(s.indicative_price_ghs).toFixed(2)}/{s.unit_label}
                    </span>
                  </div>
                  <p className="text-xs text-[#292524] dark:text-[#CBD5E1]">{s.product_summary}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {s.badges.map((b) => (
                      <span
                        key={b}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EFECE6] dark:bg-[#1E2430] text-[#57534E] dark:text-[#A8A29E]"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      </div>
    
      <RestaurantFootprintStudio />
    </div>
  );
}
