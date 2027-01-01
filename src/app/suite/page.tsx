import type { Metadata } from "next";
import SuiteOrbitalHub from "@/components/SuiteOrbitalHub";

const TITLE = "CO\u2082 E.D.G.E. Suite | CarbonIQ, EcoCycle & Edge";
const DESCRIPTION =
  "Unified hub for CarbonIQ clean supply, EcoCycle waste recovery, and CarbonIQ Edge hardware telemetry.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://carbon-iq-app.vercel.app/suite",
    siteName: "CO\u2082 E.D.G.E. Suite",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function SuitePage() {
  return <SuiteOrbitalHub />;
}