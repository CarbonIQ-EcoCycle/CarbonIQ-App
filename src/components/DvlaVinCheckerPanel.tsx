"use client";

import React, { useState } from "react";
import { decodeVehicleFrameOffline } from "../lib/dvlaVinDecoder";

export default function DvlaVinCheckerPanel() {
  const [vinInput, setVinInput] = useState<string>("NZE141-6045123");
  const result = decodeVehicleFrameOffline(vinInput);

  const isJdm = result.format === "JDM_CHASSIS_FRAME";

  return (
    <div className="space-y-5">
      {/* MoMo-Style Executive Hero Card */}
      <section className="edge-hero-card p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#FFCC05]">
              CO<sub>2</sub> E.D.G.E. &middot; Mobility &amp; Abossey Okai Triage
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white md:text-3xl">
              VIN / Frame Decoder &amp; DVLA 2027 RFID Prep
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#CCDCE3]">
              Offline vehicle chassis check flagging original RHD Japanese frames vs. 17-character ISO VINs for parts fitment and digital plate readiness.
            </p>
          </div>
          <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
            Informational Only &middot; Non-DVLA
          </span>
        </div>

        {/* Input Row */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <input id="ciq-dvlavincheckerpanel-enter-17-char-vin-or-jdm-fra" name="ciq-dvlavincheckerpanel-enter-17-char-vin-or-jdm-fra" aria-label={"Enter 17-char VIN or JDM frame (e.g. NZE141-6045123)"}
            type="text"
            value={vinInput}
            onChange={(e) => setVinInput(e.target.value)}
            placeholder="Enter 17-char VIN or JDM frame (e.g. NZE141-6045123)"
            className="edge-tabular h-11 flex-1 rounded-lg border border-white/20 bg-white px-3.5 text-sm font-semibold text-[#242424] focus:border-[#FFCC05] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setVinInput("LGXCE6CB4R0123456")}
            className="edge-btn-gold"
          >
            Test EV VIN
          </button>
          <button
            type="button"
            onClick={() => setVinInput("NZE141-6045123")}
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20"
          >
            Test JDM Frame
          </button>
        </div>
      </section>

      {/* Fluent 2 Results Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        <article className="edge-card p-5">
          <div className="flex items-center justify-between border-b border-[#E0E0E0] pb-3">
            <h2 className="text-base font-bold text-[#242424]">Chassis Analysis Receipt</h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                isJdm
                  ? "bg-[#FFF4CE] text-[#8A5300]"
                  : result.format === "ISO_17_VIN"
                  ? "bg-[#E6F4EA] text-[#107C10]"
                  : "bg-[#FDE7E9] text-[#C50F1F]"
              }`}
            >
              {result.format}
            </span>
          </div>

          <dl className="mt-3 divide-y divide-[#E0E0E0] text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-[#616161]">Normalized Code</dt>
              <dd className="edge-tabular font-bold text-[#242424]">{result.normalized || "-"}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#616161]">Original Market Drive</dt>
              <dd className="font-bold text-[#004F71]">{result.likelyOriginalDrive}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#616161]">WMI / Chassis Prefix</dt>
              <dd className="edge-tabular font-semibold text-[#242424]">{result.wmiOrPrefix}</dd>
            </div>
          </dl>

          <div className="mt-4 rounded-xl border border-[#E0E0E0] bg-[#FAFAFA] p-3.5 text-sm text-[#242424]">
            <p className="text-xs font-bold uppercase text-[#0F6CBD]">Abossey Okai Parts Fitment</p>
            <p className="mt-1 leading-relaxed">{result.abosseyOkaiFitmentNote}</p>
          </div>

          <div className="mt-3 rounded-lg border border-[#F5D67B] bg-[#FFF9E6] p-3 text-xs text-[#664100]">
            <strong>Customs Act 891 Note:</strong> {result.rhdAct891Advisory}
          </div>
        </article>

        <article className="edge-card p-5">
          <div className="border-b border-[#E0E0E0] pb-3">
            <p className="text-xs font-bold uppercase text-[#0F6CBD]">Ghana Digital Migration</p>
            <h2 className="mt-0.5 text-base font-bold text-[#242424]">
              DVLA Feb 1, 2027 RFID-Plate Checklist
            </h2>
          </div>

          <ul className="mt-3 space-y-2.5 text-sm text-[#242424]">
            {result.dvla2027Checklist.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 rounded-lg bg-[#FAFAFA] p-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#004F71] text-[11px] font-bold text-[#FFCC05]">
                  {idx + 1}
                </span>
                <span className="text-xs leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>

          <p className="mt-4 border-t border-[#E0E0E0] pt-3 text-[11px] text-[#707070]">
            Boundary: Official registration, RFID plates, and RHD permits are issued exclusively by DVLA, GRA Customs, and the Ministry of Transport.
          </p>
        </article>
      </div>
    </div>
  );
}