import { NextRequest, NextResponse } from "next/server";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";

const SWAP_PROMPT = `You are CarbonIQ's Accra Vendor Supply Advisor ahead of Ghana's January 1, 2027 EPS (Styrofoam) ban.
Given a food vendor's dish_type, category (eco_packaging | artisan_craftware | clean_fuel), and accra_zone, return ONLY valid JSON:
{
  "best_swap": "string",
  "why_it_fits": "string (1-2 concrete sentences on heat resistance, authentic flavor, and cost)",
  "trap_to_avoid": "string (1 specific post-ban trap: melamine/bamboo-resin leaching in hot acidic soup, LDPE phthalate bags, plastic-lined cartons, or gas stripping smoky khebab/fish flavor)",
  "pre_sort_backhaul_tip": "string (1 sentence telling the vendor what dry waste stream to keep separated at their stall so EcoCycle sorters/aboboyaa runners can collect it on delivery backhaul)"
}`;

export async function POST(req: NextRequest) {
  try {
    const { dish_type, category, accra_zone } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "Missing GEMINI_API_KEY" }, { status: 500 });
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
            parts: [{ text: JSON.stringify({ dish_type, category, accra_zone }) }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Gemini advisor unavailable" }, { status: 502 });
    }

    const data = await res.json();
    const parsed = JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text);
    return NextResponse.json({ ok: true, advice: parsed });
  } catch (err) {
    return NextResponse.json(
      { error: "Swap advisor failed", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
