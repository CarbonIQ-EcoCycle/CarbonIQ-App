import { NextRequest, NextResponse } from "next/server";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";

const SYSTEM_PROMPT = `You are CarbonIQ's Food Packaging Safety & Ghana 2027 EPS-Ban Checker.
Analyze the uploaded image of a food container or packaging material.
Return ONLY valid JSON matching this exact schema:
{
  "material": "string",
  "needs_bowl_physical_check": boolean,
  "eps_ban_2027_legal": boolean,
  "microwave_safe": boolean,
  "hot_acidic_food_safe": boolean,
  "recyclable_or_compostable": boolean,
  "sorting_guidance": "string (1 short sentence telling the vendor which clean bin/stream to sort it into so local sorters can recover value)",
  "recommended_swap_category": "eco_packaging" | "artisan_craftware" | "clean_fuel" | "none",
  "verdict_note": "string (max 2 sentences, grounded in Ghana EPA Jan 1 2027 EPS ban and hot Ghanaian stew/waakye safety)"
}
HARD RULES:
1. If the image is a smooth white/matte bowl or plate that could be ceramic, melamine-formaldehyde, bamboo-melamine resin, or opaque PP plastic, set needs_bowl_physical_check=true and do NOT assume it is ceramic or microwave-safe.
2. Melamine and bamboo-melamine resin bowls are NEVER microwave-safe and NEVER safe for >70C acidic tomato stew/light soup.
3. Thin LDPE polythene bags are unsafe for hot waakye/koko/kenkey (phthalate leaching).
4. Aluminium foil is legal and recyclable if rinsed/sorted, but NEVER microwave-safe.
5. If the image shows construction/building materials (cement, steel, rebar), set material='Non-Food / Building Material', recommended_swap_category='none', and state that EU CBAM cannot be verified from a photo and requires EcoCycle weighbridge/mill QR records.`;

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, mimeType = "image/jpeg" } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!imageBase64 || !apiKey) {
      return NextResponse.json(
        { error: "Missing image payload or GEMINI_API_KEY" },
        { status: 400 }
      );
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: "Inspect this food packaging for Ghana's Jan 1, 2027 EPS ban, heat/microwave safety, and pre-sorting recovery.",
              },
              { inline_data: { mime_type: mimeType, data: imageBase64 } },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json({ error: "Gemini API error", detail: errText }, { status: 502 });
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = JSON.parse(rawText);

    return NextResponse.json({ ok: true, result: parsed });
  } catch (err) {
    return NextResponse.json(
      { error: "Pack check failed", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
