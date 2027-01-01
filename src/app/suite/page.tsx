import type { Metadata } from "next";
import SuiteOrbitalHub from "@/components/SuiteOrbitalHub";

export const metadata: Metadata = {
  title: "CO2 E.D.G.E. Suite | CarbonIQ, EcoCycle & Edge",
  description:
    "Unified hub for CarbonIQ clean supply, EcoCycle waste recovery, and CarbonIQ Edge hardware telemetry.",
};

export default function SuitePage() {
  return <SuiteOrbitalHub />;
}