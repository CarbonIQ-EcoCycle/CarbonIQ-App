import Co2EdgeTopSuiteBar from "../components/Co2EdgeTopSuiteBar";
import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import SyncStrip from "@/components/SyncStrip";
import BottomNav, { DesktopNavLinks } from "@/components/BottomNav";
import HeaderBrandMark, { EcoCycleSwitchMark } from "@/components/HeaderBrandMark";

const fraunces = Fraunces({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-fraunces" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-jakarta" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "CarbonIQ - Accra V2V Supply, Briquettes & Post-EPS Packaging",
  description:
    "Connect Accra food vendors to EPS-free packaging, lead-free Ghanaian clay craftware, PKS/coconut briquettes, and sorted EFB/PET backhaul.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#F7F6F2] text-[#111317] dark:bg-[#0A0C10] dark:text-[#F1F5F9] antialiased">
        <Co2EdgeTopSuiteBar />
        <div className="min-h-screen flex flex-col">
          <header className="sticky top-0 z-30 border-b border-white/10 bg-[#111317] text-white shadow-sm">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-5 min-w-0">
                <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
                  <HeaderBrandMark className="h-9 w-9 shrink-0 transition-transform group-hover:scale-105" />
                  <div>
                    <h1 className="text-base font-extrabold tracking-tight leading-none">CarbonIQ</h1>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-400 mt-0.5">
                      V2V Supply &middot; Briquettes &amp; Craft
                    </p>
                  </div>
                </Link>
                <DesktopNavLinks />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden lg:inline-flex items-center rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wide text-amber-300 whitespace-nowrap">
                  EPA EPS Ban &middot; Jan 1, 2027
                </span>

                <Link
                  href="/footprint"
                  title="Accra Market Units, FLEGT Legal Timber & Import/Individual Carbon Studio"
                  className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-amber-500/50 bg-amber-500/15 hover:bg-amber-500/25 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-300 whitespace-nowrap transition"
                >
                  <span>Footprint &amp; Timber</span>
                </Link>

                <a
                  href="https://carboniq-edge.vercel.app"
                  target="_blank"
                  rel="noreferrer"
                  title="Open CarbonIQ Edge (Grill Smoke, Dual-Relay Cooling & HX711 Scale)"
                  className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-stone-700 bg-stone-900 hover:border-amber-400 px-2.5 py-1 text-[11px] font-bold text-stone-100 whitespace-nowrap transition"
                >
                  <span>Edge</span>
                  <span className="text-amber-400" aria-hidden="true">&rarr;</span>
                </a>

                <a
                  href="https://eco-cycle-app-iota.vercel.app"
                  target="_blank"
                  rel="noreferrer"
                  title="Switch to EcoCycle Field OS (15-Class Scanner, Weighbridge & CBAM)"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D97706] hover:bg-[#F59E0B] pl-1.5 pr-3 py-1 text-[11px] font-extrabold text-[#111317] whitespace-nowrap transition"
                >
                  <EcoCycleSwitchMark className="h-5 w-5 shrink-0" />
                  <span>EcoCycle</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </div>
            </div>
            <div className="h-[2px] w-full bg-gradient-to-r from-[#D97706] via-amber-400/60 to-transparent" />
          </header>

          <SyncStrip />

          <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 pt-6 pb-24 md:pb-12">
            {children}
          </main>

          <BottomNav />
        </div>
        <SpeedInsights />
      </body>
    </html>
  );
}