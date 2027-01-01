"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CarbonIqLogoMark,
  EdgeLogoMark,
  EcoCycleLogoMark,
} from "./SuiteBrandLogos";

type AppId = "carboniq" | "edge" | "ecocycle";

interface ModuleLink {
  label: string;
  href: string;
  external?: boolean;
}

interface SuiteAppSpec {
  id: AppId;
  name: string;
  shortName: string;
  tagline: string;
  status: string;
  statusTone: "live" | "prototype";
  accentHex: string;
  summary: string;
  primaryHref: string;
  external?: boolean;
  capabilities: string[];
  modules: ModuleLink[];
}

const SUITE_APPS: SuiteAppSpec[] = [
  {
    id: "carboniq",
    name: "CarbonIQ",
    shortName: "CarbonIQ",
    tagline: "Clean supply, meal footprint & VIN compliance",
    status: "Live Web PWA",
    statusTone: "live",
    accentHex: "#D97706",
    summary:
      "Connects Accra food vendors with clayware, sanitized leaf, and clean briquette suppliers, calculates meal packaging footprints, runs offline street PM2.5 hotspot checks, and screens vehicle VINs.",
    primaryHref: "/",
    external: false,
    capabilities: [
      "Zone-pooled non-Styrofoam supplier sourcing and quote board",
      "Meal & wholesale packaging footprint estimator with offline caching",
      "On-device street air hotspot spotter and DVLA 2027 VIN lookup",
    ],
    modules: [
      { label: "Supply & Meal Studio", href: "/" },
      { label: "Request Board", href: "/board" },
      { label: "VIN Check", href: "/dvla-check" },
    ],
  },
  {
    id: "ecocycle",
    name: "EcoCycle",
    shortName: "EcoCycle",
    tagline: "Waste scanner, symbol guide & hub weigh-ins",
    status: "Live Web PWA",
    statusTone: "live",
    accentHex: "#06B6D4",
    summary:
      "Identifies packaging resin and paper codes from phone camera photos, tracks zero-PII campus walk-by PET drops, and logs hub weighbridge confirmations while keeping domestic plastics separate from scrap metal manifests.",
    primaryHref: "https://eco-cycle-app-iota.vercel.app",
    external: true,
    capabilities: [
      "Camera material classification with automatic model fallback",
      "Offline packaging symbol backlog and campus department demand notes",
      "Zero-PII walk-by PET drop logging and hub weigh-in staging",
    ],
    modules: [
      {
        label: "Waste Scanner",
        href: "https://eco-cycle-app-iota.vercel.app",
        external: true,
      },
      {
        label: "Walk-By Drops",
        href: "https://eco-cycle-app-iota.vercel.app/walk-by",
        external: true,
      },
      {
        label: "Symbol Backlog",
        href: "https://eco-cycle-app-iota.vercel.app/backlog",
        external: true,
      },
      {
        label: "Hub Weigh-In",
        href: "https://eco-cycle-app-iota.vercel.app/hub",
        external: true,
      },
    ],
  },
  {
    id: "edge",
    name: "CarbonIQ Edge",
    shortName: "Edge",
    tagline: "Grill thermal telemetry & water safety interlocks",
    status: "SIM Bench Prototype",
    statusTone: "prototype",
    accentHex: "#FFCC05",
    summary:
      "Hardware telemetry console for field sensor nodes: CH-02 commercial grill exhaust and midday cooling relay controls alongside the CH-06 fail-closed dual-outlet water kiosk simulation bench.",
    primaryHref: "https://carboniq-edge.vercel.app",
    external: true,
    capabilities: [
      "CH-02 commercial grill smoke, thermal, and relay state telemetry",
      "CH-06 fail-closed potable valve simulation with 14-day lab-lock checks",
      "Offline-queued event ingestion designed for low-bandwidth edge nodes",
    ],
    modules: [
      {
        label: "Edge Console",
        href: "https://carboniq-edge.vercel.app",
        external: true,
      },
      {
        label: "CH-06 Water Bench",
        href: "https://carboniq-edge.vercel.app/water",
        external: true,
      },
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    app: "CarbonIQ",
    title: "Source & Measure Upstream",
    detail:
      "Vendors pool orders for clayware, leaves, and briquettes by Accra market zone while checking meal footprints and corridor PM2.5 spikes.",
  },
  {
    step: "02",
    app: "EcoCycle",
    title: "Sort, Scan & Weigh Downstream",
    detail:
      "Households and campus clubs check resin codes, drop rinsed PET at walk-by bins, and verify recovered mass at aggregation hubs.",
  },
  {
    step: "03",
    app: "CarbonIQ Edge",
    title: "Monitor Hardware & Safety Gates",
    detail:
      "Field nodes log kitchen exhaust and solar relay activity, while the CH-06 water bench enforces fail-closed locks awaiting lab assays.",
  },
];

function renderAppLogo(id: AppId, className = "h-10 w-10") {
  if (id === "edge") return <EdgeLogoMark className={className} />;
  if (id === "ecocycle") return <EcoCycleLogoMark className={className} />;
  return <CarbonIqLogoMark className={className} />;
}

function ActionLink({
  href,
  external,
  className,
  children,
}: {
  href: string;
  external?: boolean;
  className: string;
  children: React.ReactNode;
}) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export default function SuiteOrbitalHub() {
  const [selectedId, setSelectedId] = useState<AppId>("carboniq");
  const activeApp =
    SUITE_APPS.find((a) => a.id === selectedId) ?? SUITE_APPS[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-20">
      {/* Kente hairline accent */}
      <div
        className="h-0.5 w-full bg-gradient-to-r from-[#FFCC05] via-[#D97706] to-[#06B6D4]"
        aria-hidden="true"
      />

      {/* Hero + Orbital Hub */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6 lg:pt-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left: Architectural Orbital Diagram */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="relative w-full max-w-[360px] aspect-square select-none">
              {/* Concentric rings & 120-degree spokes */}
              <svg
                viewBox="0 0 360 360"
                className="h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="suiteOrbitGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#003654" stopOpacity="0.12" />
                    <stop offset="68%" stopColor="#06B6D4" stopOpacity="0.04" />
                    <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <circle cx="180" cy="180" r="162" fill="url(#suiteOrbitGlow)" />
                <circle
                  cx="180"
                  cy="180"
                  r="152"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="118"
                  fill="none"
                  stroke="#003654"
                  strokeOpacity="0.2"
                  strokeWidth="1.5"
                />

                {/* Spokes from center hub to 3 orbital apps */}
                <line
                  x1="180"
                  y1="180"
                  x2="180"
                  y2="58"
                  stroke={selectedId === "carboniq" ? "#D97706" : "#94A3B8"}
                  strokeWidth={selectedId === "carboniq" ? "2.4" : "1.2"}
                  strokeDasharray={selectedId === "carboniq" ? undefined : "3 4"}
                />
                <line
                  x1="180"
                  y1="180"
                  x2="286"
                  y2="241"
                  stroke={selectedId === "edge" ? "#FFCC05" : "#94A3B8"}
                  strokeWidth={selectedId === "edge" ? "2.4" : "1.2"}
                  strokeDasharray={selectedId === "edge" ? undefined : "3 4"}
                />
                <line
                  x1="180"
                  y1="180"
                  x2="74"
                  y2="241"
                  stroke={selectedId === "ecocycle" ? "#06B6D4" : "#94A3B8"}
                  strokeWidth={selectedId === "ecocycle" ? "2.4" : "1.2"}
                  strokeDasharray={selectedId === "ecocycle" ? undefined : "3 4"}
                />
              </svg>

              {/* Center Master Suite Medallion */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-28 w-28 flex-col items-center justify-center rounded-2xl border border-[#003654]/20 bg-[#003654] px-2 text-center text-white shadow-lg">
                <svg
                  viewBox="0 0 36 36"
                  className="h-8 w-8 mb-1"
                  fill="none"
                  aria-hidden="true"
                >
                  <polygon
                    points="18,2 31.86,10 31.86,26 18,34 4.14,26 4.14,10"
                    fill="#002236"
                    stroke="#FFCC05"
                    strokeWidth="1.8"
                  />
                  <polygon
                    points="18,9 25.8,13.5 25.8,22.5 18,27 10.2,22.5 10.2,13.5"
                    stroke="#06B6D4"
                    strokeWidth="1.5"
                  />
                  <circle cx="18" cy="18" r="2.6" fill="#FFCC05" />
                </svg>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#FFCC05]">
                  CO2 E.D.G.E.
                </span>
                <span className="text-xs font-semibold text-white/90">
                  3-App Suite
                </span>
              </div>

              {/* Orbit Node 1 (Top): CarbonIQ */}
              <button
                type="button"
                onClick={() => setSelectedId("carboniq")}
                aria-pressed={selectedId === "carboniq"}
                className={`absolute left-1/2 top-[16%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center rounded-2xl border px-3 py-2 transition focus:outline-none focus:ring-2 focus:ring-[#D97706] ${
                  selectedId === "carboniq"
                    ? "border-[#D97706] bg-white shadow-md scale-105"
                    : "border-slate-200 bg-white/95 hover:border-slate-300 shadow-sm"
                }`}
              >
                <CarbonIqLogoMark className="h-10 w-10" />
                <span className="mt-1 text-xs font-bold text-slate-900">
                  CarbonIQ
                </span>
              </button>

              {/* Orbit Node 2 (Bottom-Right): CarbonIQ Edge */}
              <button
                type="button"
                onClick={() => setSelectedId("edge")}
                aria-pressed={selectedId === "edge"}
                className={`absolute left-[80%] top-[67%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center rounded-2xl border px-3 py-2 transition focus:outline-none focus:ring-2 focus:ring-[#003654] ${
                  selectedId === "edge"
                    ? "border-[#003654] bg-white shadow-md scale-105"
                    : "border-slate-200 bg-white/95 hover:border-slate-300 shadow-sm"
                }`}
              >
                <EdgeLogoMark className="h-10 w-10" />
                <span className="mt-1 text-xs font-bold text-slate-900">
                  Edge
                </span>
              </button>

              {/* Orbit Node 3 (Bottom-Left): EcoCycle */}
              <button
                type="button"
                onClick={() => setSelectedId("ecocycle")}
                aria-pressed={selectedId === "ecocycle"}
                className={`absolute left-[20%] top-[67%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center rounded-2xl border px-3 py-2 transition focus:outline-none focus:ring-2 focus:ring-[#06B6D4] ${
                  selectedId === "ecocycle"
                    ? "border-[#06B6D4] bg-white shadow-md scale-105"
                    : "border-slate-200 bg-white/95 hover:border-slate-300 shadow-sm"
                }`}
              >
                <EcoCycleLogoMark className="h-10 w-10" />
                <span className="mt-1 text-xs font-bold text-slate-900">
                  EcoCycle
                </span>
              </button>
            </div>

            <p className="mt-2 text-center text-xs text-slate-500">
              Select an app in the orbit to inspect its modules and live links.
            </p>
          </div>

          {/* Right: Suite Pitch + Live Selected App Spotlight */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#003654]/15 bg-[#003654]/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#003654]">
                CO2 E.D.G.E. App Suite &middot; Accra Field Stack
              </span>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#003654] sm:text-4xl">
                One Suite for Clean Supply, Circular Recovery &amp; Edge Telemetry
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Three focused web applications built on a shared offline-first
                event model. Switch between vendor sourcing, packaging recovery,
                and sensor-bench monitoring from the 9-dot app launcher.
              </p>
            </div>

            {/* Active App Spotlight Panel */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {renderAppLogo(activeApp.id, "h-11 w-11 shrink-0")}
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {activeApp.name}
                    </h2>
                    <p className="text-xs text-slate-500">{activeApp.tagline}</p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    activeApp.statusTone === "live"
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-amber-50 text-amber-800 border border-amber-200"
                  }`}
                >
                  {activeApp.status}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {activeApp.summary}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {activeApp.modules.map((mod) => (
                  <ActionLink
                    key={mod.label}
                    href={mod.href}
                    external={mod.external}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#003654]/40 hover:bg-white hover:text-[#003654] transition"
                  >
                    <span>{mod.label}</span>
                    <span aria-hidden="true">&rarr;</span>
                  </ActionLink>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <ActionLink
                  href={activeApp.primaryHref}
                  external={activeApp.external}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#003654] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#002840] transition"
                >
                  <span>Open {activeApp.name}</span>
                  <span aria-hidden="true">&rarr;</span>
                </ActionLink>
                <span className="text-xs text-slate-400">
                  {activeApp.external ? "Opens sister app" : "Current origin"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All 3 Apps Grid */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-lg font-bold text-[#003654]">
            All Applications in the Suite
          </h2>
          <span className="text-xs text-slate-500">
            3 deployments &middot; verified routes
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {SUITE_APPS.map((app) => {
            const isSelected = app.id === selectedId;
            return (
              <article
                key={app.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 transition ${
                  isSelected
                    ? "border-[#003654] ring-1 ring-[#003654]/20 shadow-md"
                    : "border-slate-200 shadow-sm hover:border-slate-300"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {renderAppLogo(app.id, "h-10 w-10 shrink-0")}
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          {app.name}
                        </h3>
                        <p className="text-xs text-slate-500">{app.tagline}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        app.statusTone === "live"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-amber-50 text-amber-800 border border-amber-200"
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-2 text-xs leading-relaxed text-slate-600">
                    {app.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: app.accentHex }}
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <ActionLink
                    href={app.primaryHref}
                    external={app.external}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#003654] hover:underline"
                  >
                    <span>Launch {app.shortName}</span>
                    <span aria-hidden="true">&rarr;</span>
                  </ActionLink>
                  <button
                    type="button"
                    onClick={() => setSelectedId(app.id)}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800"
                  >
                    {isSelected ? "Focused" : "Inspect"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Connected 3-Step Workflow Strip */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-[#003654] p-6 text-white shadow-sm">
          <div className="mb-5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#FFCC05]">
              Connected Field Workflow
            </span>
            <h2 className="mt-1 text-xl font-bold">
              How the Three Apps Hand Off Data Across Accra
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-white/15 bg-white/5 p-4"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-[#FFCC05]">
                    STEP {item.step}
                  </span>
                  <span className="rounded bg-white/10 px-2 py-0.5 font-medium text-white/90">
                    {item.app}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Operational Transparency Strip */}
      <section className="mx-auto max-w-6xl px-4 pt-2 pb-6 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-semibold text-slate-800">
              Suite Posture:
            </span>
            <span>Strict CSP &amp; Security Headers</span>
            <span>&middot;</span>
            <span>Offline Queue Support</span>
            <span>&middot;</span>
            <span>
              Separate Vercel Origins (Sign-in stays per app until unified under
              one domain)
            </span>
          </div>
          <Link
            href="/"
            className="font-semibold text-[#003654] hover:underline shrink-0"
          >
            &larr; Back to CarbonIQ
          </Link>
        </div>
      </section>
    </div>
  );
}