"use client";

import React, { useState } from "react";
import { decodeVehicleFrameOffline } from "../lib/dvlaVinDecoder";

export default function DvlaVinCheckerPanel() {
  const [vinInput, setVinInput] = useState<string>("NZE141-6045123");
  const result = decodeVehicleFrameOffline(vinInput);

  return (
    <section className="rounded-xl border border-stone-300 bg-[#FAF7F2] p-5 text-[#1C1917] shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#9E3B24]">
            CO2 E.D.G.E. // MOBILITY â€” OFFLINE VIN &amp; DVLA 2027 RFID PREP
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#1C1917]">
            Chassis Frame / VIN Decoder, LHD vs. RHD Triage &amp; Abossey Okai Fitment
          </h2>
        </div>
        <span className="rounded bg-[#1C1917] px-2.5 py-1 font-mono text-xs text-stone-100">
          OFFLINE TOOL (NON-DVLA)
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <input
          type="text"
          value={vinInput}
          onChange={(e) => setVinInput(e.target.value)}
          placeholder="Enter 17-char VIN or JDM frame (e.g. NZE141-6045123)"
          className="min-w-[260px] flex-1 rounded-md border border-stone-400 bg-white px-3 py-2 font-mono text-sm text-[#1C1917]"
        />
        <button
          type="button"
          onClick={() => setVinInput("LGXCE6CB4R0123456")}
          className="rounded-md border border-stone-400 bg-white px-3 py-2 font-mono text-xs hover:bg-stone-100"
        >
          Sample ISO EV VIN
        </button>
        <button
          type="button"
          onClick={() => setVinInput("NZE141-6045123")}
          className="rounded-md border border-stone-400 bg-white px-3 py-2 font-mono text-xs hover:bg-stone-100"
        >
          Sample JDM Frame
        </button>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-stone-300 bg-white p-4 space-y-2 text-sm">
          <div className="flex justify-between font-mono text-xs">
            <span className="text-stone-500">FORMAT</span>
            <span className="font-bold text-[#9E3B24]">{result.format}</span>
          </div>
          <div className="flex justify-between font-mono text-xs">
            <span className="text-stone-500">DRIVE ORIGIN</span>
            <span className="font-bold text-[#1C1917]">{result.likelyOriginalDrive}</span>
          </div>
          <p className="pt-2 text-stone-800">
            <strong>Abossey Okai Parts Note:</strong> {result.abosseyOkaiFitmentNote}
          </p>
          <p className="rounded border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-950">
            <strong>Regulatory Note:</strong> {result.rhdAct891Advisory}
          </p>
        </div>

        <div className="rounded-lg border border-stone-300 bg-white p-4">
          <p className="font-mono text-xs font-bold uppercase text-[#1C1917]">
            DVLA Feb 1, 2027 RFID-Plate Onboarding Checklist
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-stone-700">
            {result.dvla2027Checklist.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
          <p className="mt-3 font-mono text-[11px] text-stone-500">
            Boundary: Official registration, RFID plates, and RHD permits are issued solely by DVLA, GRA Customs, and the Ministry of Transport.
          </p>
        </div>
      </div>
    </section>
  );
}