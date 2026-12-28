"use client";

import { SuiteIcon } from "./SuiteIcons";
import React from "react";
import Link from "next/link";
import "../styles/co2-edge-fluent.css";
import { Co2TextMark } from "./Co2EdgeLogo";

export default function Co2EdgeHeroLaunchpad() {
  return (
    <section
      className="edge-hero-card p-5 md:p-6"
      style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, "Inter", sans-serif' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#FFCC05]">
            <Co2TextMark /> - Mobility & Artisanal Supply
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white md:text-3xl">
            EPS-Free V2V Supply, Routing & DVLA 2027 Prep
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#CCDCE3]">
            Verified Accra alternatives to Styrofoam, law-compliant low-emission backhaul routing, and offline chassis/VIN triage for Abossey Okai and DVLA.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/dvla-check" className="edge-btn-gold"><span className="inline-flex items-center gap-1.5"><SuiteIcon name="dvla-chassis" size={16} tone="steel" /><span>DVLA VIN Check</span></span></Link>
          <a href="https://carboniq-edge.vercel.app/co2-edge" className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20"><span className="inline-flex items-center gap-1.5"><SuiteIcon name="edge-hardware" size={16} tone="cyan" /><span>Hardware MRV</span></span></a>
        </div>
      </div>

      {/* MTN MoMo-Style 4-Tile Quick Action Grid */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Link
            href="/dvla-check"
            className="rounded-xl border border-white/15 bg-white/10 p-3.5 text-left text-white transition hover:border-[#FFCC05]/60 hover:bg-white/15"
          >
            <div className="mb-2 flex items-center justify-between gap-2"><span className="inline-block rounded bg-[#FFCC05]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#FFCC05]">
              DVLA
            </span><span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white"><SuiteIcon name="dvla-chassis" size={18} tone="gold" /></span></div>
            <p className="mt-1.5 text-sm font-bold text-white">VIN & LHD Check</p>
            <p className="mt-0.5 text-xs text-[#CCDCE3]">2027 RFID Plate Prep</p>
          </Link>
          <Link
            href="/footprint"
            className="rounded-xl border border-white/15 bg-white/10 p-3.5 text-left text-white transition hover:border-[#FFCC05]/60 hover:bg-white/15"
          >
            <div className="mb-2 flex items-center justify-between gap-2"><span className="inline-block rounded bg-[#FFCC05]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#FFCC05]">
              SUPPLY
            </span><span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white"><SuiteIcon name="clean-supply" size={18} tone="ochre" /></span></div>
            <p className="mt-1.5 text-sm font-bold text-white">Meal Footprint</p>
            <p className="mt-0.5 text-xs text-[#CCDCE3]">Fuel & Pack Calculator</p>
          </Link>
          <a
            href="https://eco-cycle-app-iota.vercel.app/backlog"
            className="rounded-xl border border-white/15 bg-white/10 p-3.5 text-left text-white transition hover:border-[#FFCC05]/60 hover:bg-white/15"
          >
            <div className="mb-2 flex items-center justify-between gap-2"><span className="inline-block rounded bg-[#FFCC05]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#FFCC05]">
              CIRCULAR
            </span><span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white"><SuiteIcon name="waste-scan" size={18} tone="cyan" /></span></div>
            <p className="mt-1.5 text-sm font-bold text-white">Symbol Backlog</p>
            <p className="mt-0.5 text-xs text-[#CCDCE3]">Open EcoCycle OS</p>
          </a>
          <a
            href="https://carboniq-edge.vercel.app/co2-edge"
            className="rounded-xl border border-white/15 bg-white/10 p-3.5 text-left text-white transition hover:border-[#FFCC05]/60 hover:bg-white/15"
          >
            <div className="mb-2 flex items-center justify-between gap-2"><span className="inline-block rounded bg-[#FFCC05]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#FFCC05]">
              EDGE
            </span><span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white"><SuiteIcon name="edge-hardware" size={18} tone="cyan" /></span></div>
            <p className="mt-1.5 text-sm font-bold text-white">Water & Kiosk</p>
            <p className="mt-0.5 text-xs text-[#CCDCE3]">CH-02 & CH-06 Bench</p>
          </a>
      </div>
    </section>
  );
}