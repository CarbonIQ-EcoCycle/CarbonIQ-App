import Co2EdgeHeroLaunchpad from "../components/Co2EdgeHeroLaunchpad";
import LegacyHomePage from "./LegacyHomePage";
import SmartActionStudio from "../components/SmartActionStudio";

export default function Co2EdgeRootLandingPage() {
  return (
    <div className="space-y-5">
      <Co2EdgeHeroLaunchpad />
      <LegacyHomePage />
      <SmartActionStudio />
    </div>
  );
}