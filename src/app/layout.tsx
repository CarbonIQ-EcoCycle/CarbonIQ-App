import Co2EdgeTopSuiteBar from "../components/Co2EdgeTopSuiteBar";
import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import SyncStrip from "@/components/SyncStrip";
import BottomNav from "@/components/BottomNav";

const fraunces = Fraunces({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-fraunces" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-jakarta" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "CarbonIQ - Clean Supply, Meal Impact & VIN Check",
  description:
    "EPS-free packaging, clean briquettes, meal carbon calculator, and offline VIN check for Accra.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#F7F6F2] text-[#111317] dark:bg-[#0A0C10] dark:text-[#F1F5F9] antialiased">
        <div className="min-h-screen flex flex-col">
          <Co2EdgeTopSuiteBar />
          <SyncStrip />
          <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 pt-4 pb-20 md:pb-10">
            {children}
          </main>
          <BottomNav />
        </div>
        <SpeedInsights />
      </body>
    </html>
  );
}