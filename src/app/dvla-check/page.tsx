"use client";

import React from "react";
import DvlaVinCheckerPanel from "../../components/DvlaVinCheckerPanel";

export default function DvlaCheckPage() {
  return (
    <main className="min-h-screen bg-[#FAF7F2] px-4 py-8 text-[#1C1917]">
      <div className="mx-auto max-w-5xl">
        <DvlaVinCheckerPanel />
      </div>
    </main>
  );
}