# CarbonIQ

**Accra Vendor-to-Vendor (V2V) Green Food Supply, Container Safety & Pre-Sorting Jobs**

CarbonIQ connects Accra food vendors (waakye, kenkey, chop bars, and campus canteens) directly to vetted local suppliers of **EPS-free packaging**, **lead-free artisan craftware**, and **clean biomass briquettes** ahead of Ghana's **January 1, 2027 EPA Expanded Polystyrene (Styrofoam) ban** — while pairing deliveries with pre-sorted dry-waste backhaul to support paid sorting work.

- **Live App:** `https://YOUR-VERCEL-URL.vercel.app`
- **Sister App (Plastic & Scrap Recovery):** [EcoCycle-App](https://github.com/CarbonIQ-EcoCycle/EcoCycle-App) ([Live Scan Hub](https://eco-cycle-app-iota.vercel.app/scan))

---

## Core Workflows

| Route | Tab | What It Does |
| :--- | :--- | :--- |
| `/` | **Source** | Pre-buy **Quick Pack Safety Check** (Gemini Vision container scan + 2-second ceramic vs. melamine physical check), **AI Swap & Pre-Sort Tip** advisor, weekly supply request form with Accra zone bulk-pooling, pre-sorted waste backhaul opt-in, and live supplier directory. |
| `/board` | **Supplier Board** | Live open vendor demand grouped into Accra zone bulk pools, **Register Supplier** onboarding modal, supplier quote submission with mandatory safety attestation, and one-click **Accept Quote & Create Match** for vendors. |
| `/matches` | **Matches & Jobs** | Verified match records, WhatsApp Pay-on-Delivery handoff, delivery confirmation with weighed backhaul and sorter workday logging, EPA transition CSV export, and zero-placeholder impact counters (all totals start at `0` until real deliveries are logged). |

---

## Safety, Compliance & Reliability Guardrails

- **Hard Block on Melamine-Formaldehyde:** Melamine and bamboo-resin tableware are strictly excluded from craftware onboarding and quoting. Only lead-free clay pottery (*asanka*), calabash, solid carved wood, and woven serving baskets are permitted.
- **Non-Custodial (Ghana Act 987):** CarbonIQ never holds deposits, escrows, or customer funds, and never requests MoMo PINs or OTPs. All payments settle directly between vendor and supplier on delivery.
- **Offline-First Sync:** Supply requests, quotes, and pack checks queue locally in the browser with deterministic `event_uuid` keys and auto-sync to Supabase when connectivity returns.
- **Zero Fake Data:** All supplier cards, demand pools, and impact KPIs read directly from live Supabase tables with no fallback placeholder numbers.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript, Tailwind CSS)
- **Database:** Supabase (PostgreSQL + Row-Level Security)
- **AI Routes:** Google Gemini API (`/api/pack-check` Vision & `/api/swap-advisor`)
- **Hosting:** Vercel (auto-deployed from `main`)

---

## Local Setup

### 1. Install Dependencies
```bash
git clone [https://github.com/CarbonIQ-EcoCycle/CarbonIQ-App.git](https://github.com/CarbonIQ-EcoCycle/CarbonIQ-App.git)
cd CarbonIQ-App
npm install
```

### 2. Configure Environment Variables
Create `.env.local` in the project root (never commit this file):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_YOUR_KEY_HERE
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=gemini-3.5-flash-lite
```

> Use your Supabase **Publishable key** (`sb_publishable_...`), never the private **Secret key** (`sb_secret_...`).

### 3. Run Supabase Migrations
In your Supabase **SQL Editor**, run the migrations in order:
1. `supabase/migrations/001_carboniq_v2v.sql` — creates `suppliers`, `batch_manifests`, `vendor_requests`, `supplier_quotes`, `matches`, and `pack_checks`.
2. `supabase/migrations/002_onboarding_and_accept.sql` — enables live supplier onboarding and quote/request/match status updates.

### 4. Start the Dev Server
```bash
npm run dev
```
Open `http://localhost:3000`.

---

## Ecosystem

Part of the **CarbonIQ + EcoCycle** circular supply initiative in Accra, Ghana.