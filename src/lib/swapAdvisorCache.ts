export interface SwapAdvice {
  best_swap: string;
  why_it_fits: string;
  trap_to_avoid: string;
  pre_sort_backhaul_tip: string;
}

const STORAGE_KEY = "carboniq_swap_advisor_cache_v2";

function normalizeKey(dishType: string, category: string, accraZone?: string): string {
  return [
    dishType.trim().toLowerCase(),
    category.trim().toLowerCase(),
    (accraZone || "").trim().toLowerCase(),
  ].join("|");
}

/**
 * Pure canonical matcher safe on both server (API route) and client (offline PWA).
 * Resolves high-frequency Accra post-EPS vendor queries at zero Gemini token cost.
 */
export function getCanonicalSwapAdvice(dishType: string, category: string): SwapAdvice | null {
  const dish = dishType.toLowerCase();
  const cat = category.toLowerCase();

  if (cat === "clean_fuel") {
    if (/(khebab|suya|fish|tilapia|grill|chinchinga|kyinkyinga|roast|barbecue)/.test(dish)) {
      return {
        best_swap: "Carbonized Coconut-Shell & Sawdust Briquettes",
        why_it_fits:
          "Burns hotter and longer than raw charcoal with far less PM2.5 smoke while preserving the smoky street-grill flavor that LPG gas strips away.",
        trap_to_avoid:
          "Avoid wet wood charcoal or switching solely to LPG for grilled tilapia/khebab, which flattens authentic aroma and raises unit fuel cost.",
        pre_sort_backhaul_tip:
          "Keep dry coconut husks, shells, and clean wood ash bagged separately so aboboyaa runners can backhaul feedstock to briquette makers.",
      };
    }
    return {
      best_swap: "High-Density Carbonized Agri-Waste Briquettes (Coconut Shell / Palm Kernel)",
      why_it_fits:
        "Sustains steady simmering heat for bulk stews and waakye pots at lower daily spend than raw charcoal while cutting kitchen smoke exposure.",
      trap_to_avoid:
        "Avoid damp uncarbonized sawdust or open-burning plastic packaging scraps to start cooking fires.",
      pre_sort_backhaul_tip:
        "Keep dry shells, corn cobs, and clean cardboard apart from wet kitchen waste for delivery-run backhaul collection.",
    };
  }

  if (cat === "artisan_craftware") {
    if (/(soup|fufu|omutuo|tz|tuo|light|groundnut|palm|stew|banku)/.test(dish)) {
      return {
        best_swap: "Lead-Free Fired Ghanaian Clay Asanka / Glazed Stoneware Bowls",
        why_it_fits:
          "Handles boiling >90C acidic tomato, palm-nut, and groundnut soups cleanly, retains heat at the table, and lasts hundreds of washes.",
        trap_to_avoid:
          "Avoid scratched melamine or 'bamboo-melamine' resin bowls, which hydrolyze and leach formaldehyde in hot acidic soups and hostel microwaves.",
        pre_sort_backhaul_tip:
          "Segregate any cracked clay or non-recyclable broken melamine away from clean PET/metal sacks so sorters never suffer batch rejection.",
      };
    }
    return {
      best_swap: "Returnable Lead-Free Clay Asanka or Treated Calabash (Koraa) Serving Ware",
      why_it_fits:
        "Eliminates recurring per-pack disposable spend for sit-down diners while showcasing authentic Ghanaian craft with zero plastic taint.",
      trap_to_avoid:
        "Avoid unverified imported decorative glazes without lead-swab screening and avoid thermoset melamine bowls for hot stews.",
      pre_sort_backhaul_tip:
        "Keep clean rinsed PET drink bottles and dry cardboard cartons stacked separately for aboboyaa pickup during restock runs.",
    };
  }

  // Default: eco_packaging
  if (/(waakye|kenkey|fante|ga kenkey|beans|gob3|gobe|red-red|red red)/.test(dish)) {
    return {
      best_swap: "Saline-Washed Waakye Leaves (Thaumatococcus daniellii) + Unlined Bagasse Clamshell",
      why_it_fits:
        "Preserves authentic leaf aroma and moisture while unlined sugarcane bagasse absorbs stew oils without melting or cutting virgin timber.",
      trap_to_avoid:
        "Avoid packing piping-hot waakye or stew directly into thin LDPE 'rubber' bags or PE-lined paper boxes that leach phthalates and resist composting.",
      pre_sort_backhaul_tip:
        "Keep clean dry cardboard sleeves and rinsed PET beverage bottles separate from wet food scraps for backhaul runners.",
    };
  }

  if (/(jollof|fried rice|rice|plain rice|check-check|indomie|noodle|yam|plantain)/.test(dish)) {
    return {
      best_swap: "Unlined Sugarcane Bagasse Clamshell (Heat & Oil Resistant)",
      why_it_fits:
        "Holds hot oiled jollof and stew above 90C without sagging, keeps food crisp through vent steam, and uses upcycled agricultural fiber instead of trees.",
      trap_to_avoid:
        "Avoid virgin-timber PE/wax-lined paperboard boxes (non-compostable) and thin polythene bags that soften against hot cooking oil.",
      pre_sort_backhaul_tip:
        "Keep clean supplier delivery cartons flattened and rinsed PET drink bottles separated from oily takeaway scraps for backhaul pickup.",
    };
  }

  if (/(soup|fufu|banku|omutuo|tz|stew|porridge|koko)/.test(dish)) {
    return {
      best_swap: "Food-Grade Reusable PP-05 Leak-Lock Tub (Deposit/Return) or Unlined Molded Fiber Cup",
      why_it_fits:
        "Seals boiling liquids safely without bursting in transit and cuts single-use waste when paired with a simple stall container-return incentive.",
      trap_to_avoid:
        "Avoid thin LDPE polythene bags knotted around boiling soup and avoid scratched melamine bowls in microwaves.",
      pre_sort_backhaul_tip:
        "Rinse and stack damaged rigid PP-05 tubs and PET bottles separately from food residue so roaming collectors accept the load.",
    };
  }

  return null;
}

export function getOfflineFallbackAdvice(dishType: string, category: string): SwapAdvice {
  const canonical = getCanonicalSwapAdvice(dishType, category);
  if (canonical) return canonical;

  return {
    best_swap:
      category === "artisan_craftware"
        ? "Lead-Free Fired Clay Stew Bowls (Asanka)"
        : category === "clean_fuel"
        ? "Carbonized Coconut-Shell Briquettes"
        : "Unlined Bagasse Clamshell + Saline-Washed Leaves",
    why_it_fits:
      "Handles >90C Ghanaian stews and hot meals with zero polymer leaching while keeping unit costs predictable post-ban.",
    trap_to_avoid:
      "Avoid scratched melamine/bamboo-resin bowls, virgin-timber lined cartons, and thin LDPE bags for hot food.",
    pre_sort_backhaul_tip:
      "Keep dry corn husks, coconut shells, or clean rinsed PET separate from wet stew scraps so aboboyaa runners can collect on delivery.",
  };
}

export function getCachedSwapAdvice(
  dishType: string,
  category: string,
  accraZone?: string
): SwapAdvice | null {
  const canonical = getCanonicalSwapAdvice(dishType, category);
  if (canonical) return canonical;

  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, SwapAdvice>;
    return map[normalizeKey(dishType, category, accraZone)] ?? null;
  } catch {
    return null;
  }
}

export function saveCachedSwapAdvice(
  dishType: string,
  category: string,
  accraZone: string,
  advice: SwapAdvice
): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const map: Record<string, SwapAdvice> = raw ? JSON.parse(raw) : {};
    map[normalizeKey(dishType, category, accraZone)] = advice;
    const trimmed = Object.entries(map).slice(-120);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(trimmed)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}