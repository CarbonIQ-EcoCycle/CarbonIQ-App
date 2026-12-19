import { NextRequest, NextResponse } from "next/server";
import {
  getCanonicalSwapAdvice,
  getOfflineFallbackAdvice,
  type SwapAdvice,
} from "@/lib/swapAdvisorCache";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";
const SERVER_CACHE = new Map<string, SwapAdvice>();

const SWAP_PROMPT = `You are CarbonIQ's Accra Vendor Supply Advisor ahead of Ghana's January 1, 2027 EPS (Styrofoam) ban.
Given a food vendor's dish_type, category (eco_packaging | artisan_craftware | clean_fuel), and accra_zone, return ONLY valid JSON:
{
  "best_swap": "string",
  "why_it_fits": "string (1-2 concrete sentences on heat resistance, authentic flavor, and cost)",
  "trap_to_avoid": "string (1 specific post-ban trap: melamine/bamboo-resin leaching in hot acidic soup, LDPE phthalate bags, plastic-lined cartons, or gas stripping smoky khebab/fish flavor)",
  "pre_sort_backhaul_tip": "string (1 sentence telling the vendor what dry waste stream to keep separated at their stall so EcoCycle sorters/aboboyaa runners can collect it on delivery backhaul)"
}`;

export async function POST(req: NextRequest) {
  let dishType = "";
  let category = "eco_packaging";
  let accraZone = "UG Legon";

  try {
    const body = await req.json();
    dishType = String(body?.dish_type || "");
    category = String(body?.category || "eco_packaging");
    accraZone = String(body?.accra_zone || "UG Legon");

    // 1. Canonical short-circuit (zero Gemini tokens)
    const canonical = getCanonicalSwapAdvice(dishType, category);
    if (canonical) {
      return NextResponse.json({ ok: true, cached: true, source: "canonical", advice: canonical });
    }

    // 2. Warm in-memory cache for repeat custom queries
    const cacheKey = `${dishType.trim().toLowerCase()}|${category.trim().toLowerCase()}|${accraZone.trim().toLowerCase()}`;
    const memHit = SERVER_CACHE.get(cacheKey);
    if (memHit) {
      return NextResponse.json({ ok: true, cached: true, source: "memory", advice: memHit });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        ok: true,
        cached: true,
        source: "fallback",
        advice: getOfflineFallbackAdvice(dishType, category),
      });
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SWAP_PROMPT }] },
        contents: [
          {
            role: "user",
            parts: [{ text: JSON.stringify({ dish_type: dishType, category, accra_zone: accraZone }) }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      }),
    });

    if (!res.ok) {
      return NextResponse.json({
        ok: true,
        cached: true,
        source: "fallback",
        advice: getOfflineFallbackAdvice(dishType, category),
      });
    }

    const data = await res.json();
    const parsed = JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text) as SwapAdvice;

    if (SERVER_CACHE.size >= 200) {
      const oldestKey = SERVER_CACHE.keys().next().value;
      if (oldestKey) SERVER_CACHE.delete(oldestKey);
    }
    SERVER_CACHE.set(cacheKey, parsed);

    return NextResponse.json({ ok: true, cached: false, source: "gemini", advice: parsed });
  } catch {
    return NextResponse.json({
      ok: true,
      cached: true,
      source: "fallback",
      advice: getOfflineFallbackAdvice(dishType, category),
    });
  }
}