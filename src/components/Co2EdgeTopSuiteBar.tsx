"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import "../styles/co2-edge-fluent.css";
import { SuiteIcon } from "./SuiteIcons";
import { Co2TextMark } from "./Co2EdgeLogo";
import HeaderBrandMark from "./HeaderBrandMark";
import { DesktopNavLinks } from "./BottomNav";
import { CarbonIqLogoMark, SuiteAppLogo } from "./SuiteBrandLogos";

function renderSuiteAppIcon(id: string) {
  if (id === "hardware") return <SuiteIcon name="edge-hardware" size={16} tone="cyan" />;
  if (id === "circular") return <SuiteIcon name="waste-scan" size={16} tone="cyan" />;
  return <SuiteIcon name="clean-supply" size={16} tone="gold" />;
}

const SUITE_APPS = [
  {
    id: "mobility",
    name: "CarbonIQ",
    desc: "Clean supply, impact & VIN",
    href: "https://carbon-iq-app.vercel.app/",
    localHref: "/",
    badge: "CIQ",
  },
  {
    id: "circular",
    name: "EcoCycle",
    desc: "Waste scanner & backlog",
    href: "https://eco-cycle-app-iota.vercel.app/backlog",
    localHref: "/backlog",
    badge: "ECO",
  },
  {
    id: "hardware",
    name: "Edge",
    desc: "Air & water sensors",
    href: "https://carboniq-edge.vercel.app/co2-edge",
    localHref: "/co2-edge",
    badge: "EDGE",
  },
];

const ACTIVE_MODULE = "mobility";

export default function Co2EdgeTopSuiteBar() {
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLauncherOpen(false);
        setHelpOpen(false);
      }
    };
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header
      className="sticky top-0 z-50 h-13 border-b border-white/10 bg-[#003654] text-white shadow-sm"
      style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, "Inter", sans-serif' }}
    >
      <div aria-hidden="true" data-kente-hairline="1" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2px]" style={{ background: "linear-gradient(90deg, #FFCC05 0%, #FFCC05 26%, #D97706 26%, #D97706 50%, #06B6D4 50%, #06B6D4 80%, #C50F1F 80%, #C50F1F 92%, #FFCC05 92%, #FFCC05 100%)" }} />
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* 9-Dot App Switcher */}
          <div className="relative">
            <button
              type="button"
              aria-label="Switch app"
              aria-expanded={launcherOpen}
              onClick={() => {
                setHelpOpen(false);
                setLauncherOpen((v) => !v);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-md text-white/90 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#FFCC05]"
            >
              <SuiteIcon name="suite-switcher" size={18} tone="gold" />
            </button>

            {launcherOpen && (
              <div className="absolute left-0 mt-2 w-64 rounded-xl border border-[#D1D1D1] bg-white p-2 text-[#242424] shadow-xl">
                <div className="border-b border-[#E0E0E0] px-2.5 py-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#616161]">
                    <Co2TextMark /> Apps
                  </p>
                </div>
                <div className="mt-1 space-y-1">
                  {SUITE_APPS.map((app) => {
                    const isCurrent = app.id === ACTIVE_MODULE;
                    return (
                      <a
                        key={app.id}
                        href={isCurrent ? app.localHref : app.href}
                        onClick={() => setLauncherOpen(false)}
                        className={`flex items-center gap-2.5 rounded-lg p-2 transition ${
                          isCurrent ? "bg-[#EBF3FC] ring-1 ring-[#0F6CBD]/30" : "hover:bg-[#F5F5F5]"
                        }`}
                      >
                        <SuiteAppLogo app={app.id} className="h-8 w-8 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#242424]">
                            {app.name}
                          </p>
                          <p className="text-[11px] text-[#616161] truncate">{app.desc}</p>
                        </div>
                      </a>
                    );
                  })}
                  <div className="mt-2 border-t border-slate-100 pt-2">
                    <Link
                      href="/suite"
                      onClick={() => setLauncherOpen(false)}
                      className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold text-[#003654] hover:bg-slate-50"
                    >
                      <span>Explore all apps</span>
                      <span aria-hidden="true">&rarr;</span>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="CarbonIQ Home">
            <CarbonIqLogoMark className="h-8 w-8 shrink-0" />
            <span className="text-sm font-extrabold tracking-tight text-white">CarbonIQ</span>
          </Link>
        </div>

        <DesktopNavLinks />

        <div className="flex items-center gap-2 shrink-0">
          <span
            title={isOnline ? "Online" : "Offline mode active"}
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              isOnline ? "bg-white/10 text-white" : "bg-[#FFCC05] text-[#003654]"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${isOnline ? "bg-[#6CCB5F]" : "bg-[#C50F1F]"}`} />
            <span className="hidden sm:inline">{isOnline ? "Online" : "Offline"}</span>
          </span>

          {/* Collapsible "?" Guide (keeps all explanations off the main screen) */}
          <div className="relative">
            <button
              type="button"
              aria-label="Quick guide"
              aria-expanded={helpOpen}
              onClick={() => {
                setLauncherOpen(false);
                setHelpOpen((v) => !v);
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-white/10 text-xs font-bold text-white hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-[#FFCC05]"
            >
              ?
            </button>

            {helpOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#D1D1D1] bg-white p-3.5 text-[#242424] shadow-xl">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2">
                  <p className="text-xs font-bold text-[#111317]">Quick Guide</p>
                  <button
                    type="button"
                    onClick={() => setHelpOpen(false)}
                    className="text-xs font-semibold text-[#616161] hover:text-[#111317]"
                  >
                    Close
                  </button>
                </div>
                <ul className="mt-2.5 space-y-2 text-xs text-[#374151]">
                  <li>
                    <strong className="text-[#111317]">Supply &amp; Board:</strong> Source Styrofoam-free packs, clayware, and briquettes.
                  </li>
                  <li>
                    <strong className="text-[#111317]">Impact:</strong> Compare meal packaging and cooking fuel footprint.
                  </li>
                  <li>
                    <strong className="text-[#111317]">VIN:</strong> Offline vehicle &amp; DVLA prep check.
                  </li>
                </ul>
                <p className="mt-2.5 rounded-lg bg-amber-50 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-amber-800">
                  Ghana EPA Styrofoam ban: Jan 1, 2027
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}