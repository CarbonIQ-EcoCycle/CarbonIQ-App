import type { Metadata } from "next";
import "./globals.css";
import SyncStrip from "@/components/SyncStrip";
import BottomNav, { DesktopNavLinks } from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "CarbonIQ - Accra Green Food Supply & Craftware",
  description:
    "Connect Accra food vendors to EPS-free packaging, lead-free artisan craftware, clean briquettes, and sorted waste backhaul.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F4F7F5] text-[#122621] dark:bg-[#0C1B18] dark:text-[#EDF5F2] antialiased">
        <div className="min-h-screen flex flex-col">
          <header className="sticky top-0 z-30 bg-[#193B33] text-white shadow-sm">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <div>
                  <h1 className="text-base sm:text-lg font-bold tracking-tight">CarbonIQ</h1>
                  <p className="text-[11px] text-[#AEEDCB]">Accra Green Supply &middot; V2V</p>
                </div>
                <DesktopNavLinks />
              </div>
              <span className="rounded-full bg-[#306D52] px-3 py-1 text-[11px] font-semibold whitespace-nowrap">
                EPA EPS Ban &middot; Jan 1, 2027
              </span>
            </div>
          </header>

          <SyncStrip />

          <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 pt-6 pb-24 md:pb-12">
            {children}
          </main>

          <BottomNav />
        </div>
      </body>
    </html>
  );
}
