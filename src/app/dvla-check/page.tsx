"use client";

import React from "react";
import Co2EdgeShell from "../../components/Co2EdgeShell";
import DvlaVinCheckerPanel from "../../components/DvlaVinCheckerPanel";

export default function DvlaCheckPage() {
  return (
    <Co2EdgeShell
      moduleTitle="Mobility & DVLA 2027 Prep"
      moduleSubtitle="Offline VIN/Frame Decoder & Abossey Okai Fitment"
    >
      <DvlaVinCheckerPanel />
    </Co2EdgeShell>
  );
}