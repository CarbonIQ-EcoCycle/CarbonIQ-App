"use client";

import React from "react";
import { CarbonIqLogoMark, EcoCycleLogoMark } from "./SuiteBrandLogos";

export default function HeaderBrandMark({
  className = "h-8 w-8",
}: {
  className?: string;
}) {
  return <CarbonIqLogoMark className={className} />;
}

export function EcoCycleSwitchMark({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return <EcoCycleLogoMark className={className} />;
}