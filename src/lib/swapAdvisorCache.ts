export interface CachedSwapAdvice {
  key: string;
  headline: string;
  verdict: "SAFE_RECOMMENDED" | "CAUTION_CONDITIONAL" | "AVOID_REGRETTABLE";
  recommendedSwaps: string[];
  forestryAndSafetyNote: string;
  source: "CANONICAL_CACHE" | "LOCAL_CACHE";
}

const STORAGE_KEY = "carboniq_swap_advisor_cache_v1";

export const CANONICAL_SWAP_ADVICE: CachedSwapAdvice[] = [
  {
    key: "styrofoam_eps_takeaway",
    headline: "Replacing EPS / Styrofoam Packs (EPA Ban Effective Jan 1, 2027)",
    verdict: "AVOID_REGRETTABLE",
    recommendedSwaps: [
      "Upcycled sugarcane bagasse clamshells (oil- & heat-tolerant, zero timber cut)",
      "Sanitized Thaumatococcus daniellii (waakye/aworom) leaves",
      "Returnable lead-free clay asanka or calabash koraa for sit-down/campus dining",
      "Unlined PAP 21 paperboard ONLY when certified sustainable-forest (FSC/PEFC)",
    ],
    forestryAndSafetyNote:
      "Avoid virgin-timber or PE/wax-lined paper boxes (non-compostable, forest pressure) and thin LDPE 'rubber' bags for hot meals.",
    source: "CANONICAL_CACHE",
  },
  {
    key: "melamine_vs_ceramic_soup",
    headline: "Melamine / 'Bamboo-Melamine' Bowls for Hot Acidic Soups",
    verdict: "AVOID_REGRETTABLE",
    recommendedSwaps: [
      "Lead-free fired Ghanaian clay asanka or glazed stoneware ceramic",
      "Food-grade stainless steel or microwave-safe borosilicate glass",
    ],
    forestryAndSafetyNote:
      "Melamine-formaldehyde resins hydrolyze in boiling acidic Ghanaian soups (tomato stew, light soup) and hostel microwaves, and are non-recyclable thermoset waste.",
    source: "CANONICAL_CACHE",
  },
  {
    key: "woven_pp_vs_jute_backhaul",
    headline: "Woven-PP ('Ghana Must Go') Sacks vs. Natural Jute Sacks",
    verdict: "CAUTION_CONDITIONAL",
    recommendedSwaps: [
      "Natural unbleached jute/hessian sacks for dry agricultural produce and outer transport",
      "Reusable woven-PP (PP 05) strictly for outer bulk logistics and dry-waste backhaul",
    ],
    forestryAndSafetyNote:
      "Never use checkered woven-PP plastic sacks for direct hot-food contact; reserve them for multi-trip dry recyclable backhaul.",
    source: "CANONICAL_CACHE",
  },
];

export function matchCanonicalSwapAdvice(query: string): CachedSwapAdvice | null {
  const q = query.toLowerCase();
  if (/(melamine|bamboo bowl|plastic bowl|microwave|soup bowl)/.test(q)) {
    return CANONICAL_SWAP_ADVICE[1];
  }
  if (/(ghana must go|woven|jute|sack|backhaul|hessian)/.test(q)) {
    return CANONICAL_SWAP_ADVICE[2];
  }
  if (/(styrofoam|eps|foam|takeaway|paper box|paperboard|rubber bag|bagasse|waakye)/.test(q)) {
    return CANONICAL_SWAP_ADVICE[0];
  }
  return null;
}

export function readLocalSwapCache(query: string): CachedSwapAdvice | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, CachedSwapAdvice>;
    return map[query.trim().toLowerCase()] ?? null;
  } catch {
    return null;
  }
}

export function writeLocalSwapCache(query: string, advice: Omit<CachedSwapAdvice, "source">): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const map: Record<string, CachedSwapAdvice> = raw ? JSON.parse(raw) : {};
    map[query.trim().toLowerCase()] = { ...advice, source: "LOCAL_CACHE" };
    const entries = Object.entries(map).slice(-100);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore storage quota errors
  }
}