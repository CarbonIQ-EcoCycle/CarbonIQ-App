"use client";

import { useEffect, useState } from "react";
import { Camera, Sparkles, ShieldAlert, Recycle } from "lucide-react";
import { enqueueOrSend, supabase } from "@/lib/offlineQueue";
import {
  ACCRA_ZONES,
  SAMPLE_SUPPLIERS,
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
  const [suppliers, setSuppliers] = useState<Supplier[]>(SAMPLE_SUPPLIERS);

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
    if (!supabase) return;
    supabase
      .from("suppliers")
      .select("*")
      .order("verified", { ascending: false })
      .then(({ data }) => {
        if (data && data.length > 0) setSuppliers(data as Supplier[]);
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
          setStatusMsg(data?.error || "Add GEMINI_API_KEY in .env.local to activate live photo scan.");
        }
      } catch {
        setStatusMsg("Offline â€” pack check requires internet; request form still works offline.");
      } finally {
        setPackChecking(false);
      }
    };
    reader.readAsDataURL(file);
  }

  async function runSwapAdvisor() {
    setAdvising(true);
    try {
      const res = await fetch("/api/swap-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dish_type: dishType, category, accra_zone: accraZone }),
      });
      const data = await res.json();
      if (data?.advice) {
        setAdvice(data.advice);
        setItemNeeded(data.advice.best_swap);
      } else {
        throw new Error("Fallback");
      }
    } catch {
      const fallback = {
        best_swap:
          category === "artisan_craftware"
            ? "Lead-Free Fired Clay Stew Bowls (Asanka)"
            : category === "clean_fuel"
            ? "Carbonized Coconut-Shell Briquettes"
            : "Unlined Bagasse Clamshell + Saline-Washed Leaves",
        why_it_fits: "Handles >90C Ghanaian stews and hot meals with zero polymer leaching.",
        trap_to_avoid: "Avoid scratched melamine/bamboo-resin bowls and thin LDPE bags for hot food.",
        pre_sort_backhaul_tip:
          "Keep dry corn husks, coconut shells, or clean rinsed PET separate from wet stew scraps so aboboyaa runners can collect on delivery.",
      };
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
    setStatusMsg(
      synced
        ? "Request live on Supplier Board! Nearby vetted suppliers can now quote."
        : "Saved locally (offline queue) â€” will auto-sync to Supabase when online & configured."
    );
  }

  const filteredSuppliers = suppliers.filter((s) => s.category === category);

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-[#D6E3DC] dark:border-[#24483F] bg-white dark:bg-[#132924] p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-bold flex items-center gap-1.5">
            <Camera className="h-4 w-4 text-[#306D52]" />
            Quick Pack Safety Check
          </h2>
          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#EEF6F2] text-[#193B33]">
            Pre-Buy Scan
          </span>
        </div>
        <p className="text-xs text-[#4A635C] dark:text-[#A8C7BC] mb-3">
          Snap a container before buying a bale: check 2027 EPS ban status, microwave/hot-stew safety, and how to sort it for recovery.
        </p>

        <label className="flex items-center justify-center gap-2 w-full rounded-lg bg-[#193B33] text-white py-2.5 text-xs font-semibold cursor-pointer">
          <Camera className="h-4 w-4" />
          {packChecking ? "Checking with Gemini Vision..." : "Scan or Upload Container Photo"}
          <input type="file" accept="image/*" capture="environment" onChange={handlePackUpload} className="hidden" />
        </label>

        {packResult && (
          <div className="mt-3 rounded-lg border border-[#D6E3DC] p-3 text-xs space-y-2 bg-[#F4F7F5] dark:bg-[#0E201C]">
            <div className="font-bold text-sm">{packResult.material}</div>
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              <span className={`px-2 py-0.5 rounded ${packResult.eps_ban_2027_legal ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-900"}`}>
                2027 Ban: {packResult.eps_ban_2027_legal ? "LEGAL" : "BANNED"}
              </span>
              <span className={`px-2 py-0.5 rounded ${packResult.microwave_safe ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>
                Microwave: {packResult.microwave_safe ? "SAFE" : "NO"}
              </span>
              <span className={`px-2 py-0.5 rounded ${packResult.recyclable_or_compostable ? "bg-emerald-100 text-emerald-900" : "bg-slate-200 text-slate-800"}`}>
                Recoverable: {packResult.recyclable_or_compostable ? "YES" : "NO"}
              </span>
            </div>

            {packResult.needs_bowl_physical_check && (
              <div className="rounded-md bg-amber-50 border border-amber-300 p-2.5 space-y-2 text-amber-950">
                <p className="font-semibold flex items-center gap-1">
                  <ShieldAlert className="h-3.5 w-3.5" /> 2-Second Physical Check (Glossy Bowl):
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBowlCheck("heavy_ceramic")}
                    className={`py-1.5 rounded border text-[11px] font-semibold ${bowlCheck === "heavy_ceramic" ? "bg-[#306D52] text-white" : "bg-white"}`}
                  >
                    Heavy &amp; Stone-Like (Ceramic)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBowlCheck("light_melamine");
                      setCategory("artisan_craftware");
                    }}
                    className={`py-1.5 rounded border text-[11px] font-semibold ${bowlCheck === "light_melamine" ? "bg-[#E06D53] text-white" : "bg-white"}`}
                  >
                    Light &amp; Plastic-Like (Melamine)
                  </button>
                </div>
                {bowlCheck === "light_melamine" && (
                  <p className="text-[11px] text-red-800 font-medium">
                    Avoid for hot acidic stews (&gt;70C) or microwaves â€” melamine-formaldehyde leaches and cannot be recycled. Switched your category below to Lead-Free Artisan Craftware.
                  </p>
                )}
              </div>
            )}

            <p>{packResult.verdict_note}</p>
            <p className="text-[#306D52] dark:text-[#AEEDCB] font-medium">
              Pre-Sort Tip: {packResult.sorting_guidance}
            </p>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-[#D6E3DC] dark:border-[#24483F] bg-white dark:bg-[#132924] p-4 space-y-3">
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              ["eco_packaging", "Eco Packs"],
              ["artisan_craftware", "Craftware"],
              ["clean_fuel", "Briquettes"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategory(id)}
              className={`py-2 rounded-lg text-xs font-bold border ${
                category === id
                  ? "bg-[#306D52] text-white border-[#306D52]"
                  : "bg-[#F4F7F5] dark:bg-[#0E201C] border-[#D6E3DC] dark:border-[#24483F]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {category === "artisan_craftware" && (
          <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-2.5 text-[11px]">
            <strong>Melamine-Free Guarantee:</strong> Only lead-free clay pottery (<em>asanka</em>), calabash, solid carved wood, and woven serving baskets are permitted.
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <select
            value={dishType}
            onChange={(e) => setDishType(e.target.value as DishType)}
            className="rounded-lg border border-[#D6E3DC] dark:border-[#24483F] bg-transparent px-2.5 py-2 text-xs"
          >
            <option value="waakye_rice">Waakye / Jollof / Rice</option>
            <option value="kenkey">Kenkey (Ga / Fante)</option>
            <option value="hot_soup_stew">Hot Soup / Chop-Bar Stew</option>
            <option value="khebab_grill">Khebab / Grilled Tilapia</option>
          </select>
          <select
            value={accraZone}
            onChange={(e) => setAccraZone(e.target.value)}
            className="rounded-lg border border-[#D6E3DC] dark:border-[#24483F] bg-transparent px-2.5 py-2 text-xs"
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
          className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-[#306D52] text-[#193B33] dark:text-[#AEEDCB] py-2 text-xs font-bold"
        >
          <Sparkles className="h-4 w-4" />
          {advising ? "Checking Best Accra Swap..." : "AI Swap & Pre-Sort Tip"}
        </button>

        {advice && (
          <div className="rounded-lg bg-[#EEF6F2] dark:bg-[#0E201C] p-3 text-xs space-y-1.5">
            <div className="font-bold text-[#193B33] dark:text-[#AEEDCB]">Best Swap: {advice.best_swap}</div>
            <p>{advice.why_it_fits}</p>
            <p className="text-[#B8432E] dark:text-amber-300 font-medium">Avoid: {advice.trap_to_avoid}</p>
            <p className="text-[#306D52] dark:text-[#AEEDCB] font-medium flex items-start gap-1">
              <Recycle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              <span>{advice.pre_sort_backhaul_tip}</span>
            </p>
          </div>
        )}

        <form onSubmit={submitRequest} className="space-y-2.5 pt-2 border-t border-[#D6E3DC] dark:border-[#24483F]">
          <input
            placeholder="Your Stall / Canteen Name (e.g., Aunty Ama Waakye)"
            value={vendorName}
            onChange={(e) => setVendorName(e.target.value)}
            className="w-full rounded-lg border border-[#D6E3DC] dark:border-[#24483F] bg-transparent px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="WhatsApp (024...)"
              value={vendorPhone}
              onChange={(e) => setVendorPhone(e.target.value)}
              className="rounded-lg border border-[#D6E3DC] dark:border-[#24483F] bg-transparent px-3 py-2 text-xs font-mono"
            />
            <input
              type="number"
              min={10}
              value={weeklyQty}
              onChange={(e) => setWeeklyQty(Number(e.target.value))}
              className="rounded-lg border border-[#D6E3DC] dark:border-[#24483F] bg-transparent px-3 py-2 text-xs font-mono"
            />
          </div>
          <input
            value={itemNeeded}
            onChange={(e) => setItemNeeded(e.target.value)}
            className="w-full rounded-lg border border-[#D6E3DC] dark:border-[#24483F] bg-transparent px-3 py-2 text-xs"
          />

          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={joinBulkPool} onChange={(e) => setJoinBulkPool(e.target.checked)} />
            <span>Join <strong>{accraZone}</strong> bulk pool to lower unit price</span>
          </label>

          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={hasBackhaul} onChange={(e) => setHasBackhaul(e.target.checked)} />
            <span>I pre-sort dry waste for backhaul pickup (creates sorter jobs)</span>
          </label>

          {hasBackhaul && (
            <select
              value={backhaulStream}
              onChange={(e) => setBackhaulStream(e.target.value)}
              className="w-full rounded-lg border border-[#D6E3DC] dark:border-[#24483F] bg-transparent px-2.5 py-1.5 text-xs"
            >
              <option value="dry_corn_husks">Pre-sorted Dry Corn Husks / Leaves (Briquette Feedstock)</option>
              <option value="coconut_shells">Pre-sorted Coconut / Palm Shells</option>
              <option value="clean_pet">Rinsed &amp; Sorted PET Bottles / Rigid PP Tubs (EcoCycle Hub)</option>
            </select>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-[#306D52] text-white py-2.5 text-xs font-bold"
          >
            Post Supply Request to Supplier Board
          </button>

          {statusMsg && <p className="text-xs font-semibold text-[#306D52] dark:text-[#AEEDCB]">{statusMsg}</p>}
        </form>
      </section>

      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-[#4A635C]">
          Vetted Suppliers ({filteredSuppliers.length})
        </h3>
        {filteredSuppliers.map((s) => (
          <div
            key={s.id}
            className="rounded-xl border border-[#D6E3DC] dark:border-[#24483F] bg-white dark:bg-[#132924] p-3.5 space-y-1.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold">{s.business_name}</h4>
                <p className="text-[11px] text-[#4A635C] dark:text-[#A8C7BC]">{s.accra_zone}</p>
              </div>
              <span className="font-mono text-xs font-bold text-[#306D52] dark:text-[#AEEDCB]">
                GHS {s.indicative_price_ghs.toFixed(2)}/{s.unit_label}
              </span>
            </div>
            <p className="text-xs">{s.product_summary}</p>
            <div className="flex flex-wrap gap-1">
              {s.badges.map((b) => (
                <span key={b} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EEF6F2] text-[#193B33]">
                  {b}
                </span>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
