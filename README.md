# CarbonIQ

**Accra Vendor-to-Vendor (V2V) Green Food Supply, Container Safety & Pre-Sorting Backhaul**

CarbonIQ connects Accra food vendors (waakye, kenkey, chop bars, and campus canteens) directly to vetted local suppliers of **EPS-free packaging**, **lead-free Ghanaian clay craftware (*asanka*)**, and **clean biomass briquettes** ahead of Ghana's **January 1, 2027 EPA Expanded Polystyrene (Styrofoam) ban** â€” while pairing deliveries with pre-sorted dry-waste backhaul to support paid sorting work.

- **Live App:** [carbon-iq-app.vercel.app](https://carbon-iq-app.vercel.app)
- **Repository:** [Marzuq-sci/Carbon-IQ](https://github.com/Marzuq-sci/Carbon-IQ)
- **Sister App (Plastic, Drop Bins & CBAM Metals):** [EcoCycle-App](https://github.com/CarbonIQ-EcoCycle/EcoCycle-App) ([Live Field OS](https://eco-cycle-app-iota.vercel.app))

---

## Core Workflows

| Route | Tab | What It Does |
| :--- | :--- | :--- |
| `/` | **Source** | Pre-buy **Quick Pack Safety Check** (Gemini Vision container scan + 2-second ceramic vs. melamine physical check), zero-token cached **AI Swap & Pre-Sort Tip** advisor (`src/lib/swapAdvisorCache.ts`), weekly supply request form with Accra zone bulk-pooling, pre-sorted waste backhaul opt-in, and live supplier directory. |
| `/board` | **Supplier Board** | Live open vendor demand grouped into Accra zone bulk pools, **Register Supplier** onboarding modal, supplier quote submission with mandatory safety attestation, and one-click **Accept Quote & Create Match** for vendors. |
| `/matches` | **Matches & Jobs** | Verified match records, WhatsApp Pay-on-Delivery handoff, delivery confirmation with weighed backhaul and sorter workday logging, EPA transition CSV export, and zero-placeholder impact counters. |

---

## Recent Upgrades

- **Artisanal Brand & Bidirectional Switcher:** Fired Ghanaian clay *asanka* + sprouting leaf `HeaderBrandMark` and symmetric `EcoCycleSwitchMark` pill wired into `src/app/layout.tsx`, paired with Fraunces, Plus Jakarta Sans, and JetBrains Mono typography and Vercel Speed Insights.
- **Zero-Token Canonical & Offline Swap Advisor Cache:** Common Accra post-EPS queries (waakye, jollof, banku/fufu soups, grilled tilapia/khebab, clean fuel, woven-PP vs. jute backhaul) resolve instantaneously on both client and server without consuming Gemini API tokens, with `localStorage` caching for custom queries and graceful offline fallback.
- **Sustainable Forestry & Packaging Guardrails:** Promotes unlined sugarcane bagasse, sanitized *Thaumatococcus daniellii* (waakye) leaves, returnable lead-free clay *asanka*, and certified sustainable-forest (FSC/PEFC) paperboard while warning against virgin-timber PE/wax-lined cartons and thin LDPE bags for hot meals.

---

## Safety, Compliance & Reliability Guardrails

- **Hard Block on Melamine-Formaldehyde:** Melamine and bamboo-resin tableware are strictly excluded from craftware onboarding and quoting due to hydrolysis/leaching in boiling acidic soups and hostel microwaves. Only lead-free clay pottery (*asanka*), calabash (*koraa*), solid carved wood, and woven serving baskets are permitted.
- **Non-Custodial (Ghana Act 987):** CarbonIQ never holds deposits, escrows, or customer funds, and never requests MoMo PINs or OTPs. All payments settle directly between vendor and supplier on delivery.
- **Privacy by Design (Ghana Act 843):** Public and regulator exports aggregate zone-level transition metrics without exposing personal vendor PII.
- **Offline-First Sync:** Supply requests, quotes, and pack checks queue locally in the browser with deterministic `event_uuid` keys and auto-sync to Supabase when connectivity returns.

---

## Tech Stack

- **Framework:** Next.js (App Router, TypeScript, Tailwind CSS)
- **Database:** Supabase (PostgreSQL + Row-Level Security)
- **AI & Caching:** Google Gemini API (`/api/pack-check` Vision & `/api/swap-advisor`) backed by canonical + `localStorage` offline caching
- **Hosting & Telemetry:** Vercel (auto-deployed from `main`) + `@vercel/speed-insights`

---

## Local Setup

### 1. Install Dependencies
```bash
git clone https://github.com/Marzuq-sci/Carbon-IQ.git
cd Carbon-IQ
npm install
```

### 2. Configure Environment Variables
Create `.env.local` in the project root (never commit this file):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_YOUR_KEY_HERE
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=gemini-2.5-flash-lite
```

> Use your Supabase **Publishable / Anon key** in `NEXT_PUBLIC_SUPABASE_ANON_KEY`, never the private **Secret / Service Role key**.

### 3. Run Supabase Migrations
In your Supabase **SQL Editor**, run the migrations in order:
1. `supabase/migrations/001_carboniq_v2v.sql` â€” creates `suppliers`, `batch_manifests`, `vendor_requests`, `supplier_quotes`, `matches`, and `pack_checks`.
2. `supabase/migrations/002_onboarding_and_accept.sql` â€” enables live supplier onboarding and quote/request/match status updates.

### 4. Start the Dev Server
```bash
npm run dev
```
Open `http://localhost:3000`.

---

## Ecosystem

Part of the **CarbonIQ + EcoCycle** dual-platform circular economy initiative in Greater Accra, Ghana.