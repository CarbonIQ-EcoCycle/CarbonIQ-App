import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import SyncStrip from "@/components/SyncStrip";
import BottomNav, { DesktopNavLinks } from "@/components/BottomNav";
import { AsankaTrimBar } from "@/components/CraftIcons";
import HeaderBrandMark, { EcoCycleSwitchMark } from "@/components/HeaderBrandMark";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-fraunces",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "CarbonIQ - Accra Artisanal Green Supply & Craftware",
  description:
    "Connect Accra food vendors to EPS-free packaging, lead-free Ghanaian clay craftware, clean briquettes, and sorted waste backhaul.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#FAF6EF] text-[#1E1612] dark:bg-[#15100D] dark:text-[#F7EFE6] antialiased">
        <div className="min-h-screen flex flex-col">
          <header className="sticky top-0 z-30 bg-[#241914] text-[#FAF6EF] shadow-sm">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-5 min-w-0">
                <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
                  <HeaderBrandMark className="h-9 w-9 shrink-0 transition-transform group-hover:scale-105" />
                  <div>
                    <h1 className="font-display text-lg font-bold tracking-tight leading-none">
                      CarbonIQ
                    </h1>
                    <p className="text-[11px] text-[#DECBB9] mt-0.5">
                      Accra Craft &amp; Green Supply &middot; V2V
                    </p>
                  </div>
                </Link>
                <DesktopNavLinks />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden lg:inline-flex items-center rounded-full bg-[#A64226] border border-[#D97706]/40 px-3 py-1 text-[11px] font-semibold text-[#FDE68A] whitespace-nowrap">
                  EPA EPS Ban &middot; Jan 1, 2027
                </span>

                <a
                  href="https://carboniq-edge.vercel.app"
                  target="_blank"
                  rel="noreferrer"
                  title="Open CarbonIQ Edge (Grill Smoke, Dual-Relay Cooling & HX711 Scale)"
                  className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#111317] hover:bg-[#27272A] border border-amber-500/50 px-3 py-1 text-[11px] font-bold text-[#FAF6EF] whitespace-nowrap transition"
                >
                  <span>Edge</span>
                  <span className="text-amber-400" aria-hidden="true">&rarr;</span>
                </a>

                <a
                  href="https://eco-cycle-app-iota.vercel.app"
                  target="_blank"
                  rel="noreferrer"
                  title="Switch to EcoCycle Field OS (Recycling, Weighbridge & CBAM)"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111317] hover:bg-[#27272A] border border-[#D97706]/60 pl-1.5 pr-3 py-1 text-[11px] font-bold text-[#FAF6EF] whitespace-nowrap transition shadow-xs"
                >
                  <EcoCycleSwitchMark className="h-5 w-5 shrink-0" />
                  <span>EcoCycle</span>
                  <span className="text-[#F59E0B]" aria-hidden="true">&rarr;</span>
                </a>
              </div>
            </div>
            <AsankaTrimBar />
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