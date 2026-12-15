import type { Metadata } from "next";
import "./globals.css";
import SyncStrip from "@/components/SyncStrip";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "CarbonIQ â€” Accra Green Food Supply & Craftware",
  description:
    "Connect Accra food vendors to EPS-free packaging, lead-free artisan craftware, clean briquettes, and sorted waste backhaul.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F4F7F5] text-[#122621] dark:bg-[#0C1B18] dark:text-[#EDF5F2] antialiased">
        <div className="mx-auto max-w-md min-h-screen flex flex-col bg-[#F4F7F5] dark:bg-[#0C1B18] shadow-sm">
          <header className="sticky top-0 z-30 bg-[#193B33] text-white px-4 py-3 flex items-center justify-between">
            <div>
              <h1 className="text-base font-bold tracking-tight">CarbonIQ</h1>
              <p className="text-[11px] text-[#AEEDCB]">Accra Green Supply Â· V2V</p>
            </div>
            <span className="rounded-full bg-[#306D52] px-2.5 py-1 text-[11px] font-semibold">
              EPA EPS Ban Â· Jan 1, 2027
            </span>
          </header>

          <SyncStrip />

          <main className="flex-1 px-4 pt-4 pb-24">{children}</main>

          <BottomNav />
        </div>
      </body>
    </html>
  );
}
