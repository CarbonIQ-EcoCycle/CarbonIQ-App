"use client";

import React from "react";
import Link from "next/link";
import { SuiteIcon } from "./SuiteIcons";
import "../styles/co2-edge-fluent.css";

const QUICK_ACTIONS = [
  {
    href: "/footprint",
    label: "Meal Impact",
    icon: "clean-supply" as const,
    tone: "ochre" as const,
    external: false,
  },
  {
    href: "/board",
    label: "Find Suppliers",
    icon: "mrv-verified" as const,
    tone: "gold" as const,
    external: false,
  },
  {
    href: "/dvla-check",
    label: "VIN Check",
    icon: "dvla-chassis" as const,
    tone: "gold" as const,
    external: false,
  },
  {
    href: "https://eco-cycle-app-iota.vercel.app/scan",
    label: "Scan Waste",
    icon: "waste-scan" as const,
    tone: "cyan" as const,
    external: true,
  },
];

export default function Co2EdgeHeroLaunchpad() {
  return (
    <section
      aria-label="Quick actions"
      className="rounded-2xl border border-[#E2DFD7] dark:border-white/10 bg-[#003654] p-3.5 sm:p-4 text-white shadow-xs"
      style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, "Inter", sans-serif' }}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p className="text-xs font-bold tracking-wide text-[#CCDCE3]">
          What do you want to do?
        </p>
        <span className="font-mono text-[10px] font-semibold text-[#FFCC05]">
          Tap to start
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {QUICK_ACTIONS.map((item) => {
          const tileClass =
            "flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-left text-white transition hover:border-[#FFCC05]/60 hover:bg-white/15";
          const inner = (
            <>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <SuiteIcon name={item.icon} size={18} tone={item.tone} />
              </span>
              <span className="text-xs sm:text-sm font-bold leading-tight">
                {item.label}
                {item.external ? " \u2197" : ""}
              </span>
            </>
          );

          return item.external ? (
            <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className={tileClass}>
              {inner}
            </a>
          ) : (
            <Link key={item.label} href={item.href} className={tileClass}>
              {inner}
            </Link>
          );
        })}
      </div>
    </section>
  );
}