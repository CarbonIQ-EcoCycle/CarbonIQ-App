import type { Metadata } from "next";
import PrivacyInquiryForm from "./PrivacyInquiryForm";

export const metadata: Metadata = {
  title: "Privacy Policy  -  CarbonIQ Supply",
  description: "Privacy Policy and Google Play Data Safety disclosures for CarbonIQ Supply (com.carboniq.supply).",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#F7F6F2] px-4 py-10 text-[#111317]">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="space-y-2 border-b border-neutral-300 pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Google Play Data Safety &amp; Ghana Data Protection Act (Act 843)
          </p>
          <h1 className="text-3xl font-bold tracking-tight">CarbonIQ Supply  -  Privacy Policy</h1>
          <p className="text-sm text-neutral-600">
            Package ID: <code className="rounded bg-neutral-200 px-1.5 py-0.5 text-xs">com.carboniq.supply</code> &middot; Domain: <code className="rounded bg-neutral-200 px-1.5 py-0.5 text-xs">https://carbon-iq-app.vercel.app</code> &middot; Effective: December 23, 2026
          </p>
        </header>

        <section className="space-y-2 rounded-xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-neutral-900">1. Developer &amp; Scope</h2>
          <p className="text-sm text-neutral-700">
            CarbonIQ Supply is developed and maintained by the CarbonIQ / EcoCycle engineering team in Accra, Ghana. We enforce strict data minimization: only operational inputs needed for sustainability diagnostics, material sorting, supply sourcing, or hardware telemetry are processed. We do not sell personal data or run third-party ad trackers.
          </p>
        </section>

        <section className="space-y-2 rounded-xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-neutral-900">2. Information Processed</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-neutral-700">
            <li><strong>Supply &amp; Footprint Inputs:</strong> Food packaging quantities (Margarine, Half, Olonka, Apapaye, Bundle, Sack, Bay), FLEGT/FSC timber selections, and import freight parameters entered to calculate estimated CO<sub>2</sub>e footprints.</li>
            <li><strong>Container Safety Photos (Optional):</strong> Photos captured via Quick Pack Safety Check are sent over HTTPS solely for instant packaging classification and are not permanently stored.</li>
            <li><strong>Local Preferences:</strong> Offline swap recommendations and app settings cached locally on the device.</li>
          </ul>
        </section>

        <section className="space-y-2 rounded-xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-neutral-900">3. Device Permissions</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-neutral-700">
            <li><strong>INTERNET:</strong> Connects over HTTPS to https://carbon-iq-app.vercel.app for supplier matching and AI packaging checks.</li>
            <li><strong>CAMERA (Optional):</strong> Used only when scanning a food container or packaging label.</li>
          </ul>
        </section>

        <section className="space-y-2 rounded-xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-neutral-900">4. Security &amp; Infrastructure Processors</h2>
          <p className="text-sm text-neutral-700">
            All network requests are encrypted in transit using HTTPS/TLS. When cloud synchronization or AI material classification is invoked, requests are processed solely by our configured infrastructure providers (Vercel, Supabase, and Google Gemini API) to deliver the requested output.
          </p>
        </section>

        <section className="space-y-2 rounded-xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-neutral-900">5. Data Retention &amp; Deletion</h2>
          <p className="text-sm text-neutral-700">
            CarbonIQ Supply stores operational preferences locally on your device. You can erase all local data anytime via Android App Settings &rarr; Storage &rarr; Clear Storage, or submit a removal request using the web inquiry form below (processed within 7 business days).
          </p>
        </section>

        <PrivacyInquiryForm />

        <footer className="border-t border-neutral-300 pt-4 text-xs text-neutral-600">
          Public developer support &amp; compliance portal:{" "}
          <a
            className="font-medium underline"
            href="https://github.com/CarbonIQ-EcoCycle/CarbonIQ-App/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://github.com/CarbonIQ-EcoCycle/CarbonIQ-App/issues
          </a>
        </footer>
      </div>
    </main>
  );
}