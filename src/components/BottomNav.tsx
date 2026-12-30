"use client";

import { SuiteIcon } from "./SuiteIcons";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const SourceSuiteIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <SuiteIcon name="clean-supply" size={18} tone="ochre" className={className} />
);
const BoardSuiteIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <SuiteIcon name="mrv-verified" size={18} tone="gold" className={className} />
);
const MatchesSuiteIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <SuiteIcon name="clean-route" size={18} tone="cyan" className={className} />
);
const ImpactSuiteIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <SuiteIcon name="waste-scan" size={18} tone="cyan" className={className} />
);
const VinSuiteIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <SuiteIcon name="dvla-chassis" size={18} tone="gold" className={className} />
);

const NAV_TABS = [
  { href: "/", label: "Supply", icon: SourceSuiteIcon },
  { href: "/board", label: "Board", icon: BoardSuiteIcon },
  { href: "/matches", label: "Matches", icon: MatchesSuiteIcon },
  { href: "/footprint", label: "Impact", icon: ImpactSuiteIcon },
  { href: "/dvla-check", label: "VIN", icon: VinSuiteIcon },
];

export function DesktopNavLinks() {
  const pathname = usePathname();
  return (
    <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
      {NAV_TABS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              active
                ? "bg-white/15 text-[#FFCC05]"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#D6D3CD] dark:border-[#262B36] bg-white dark:bg-[#111317]"
    >
      <div className="grid grid-cols-5">
        {NAV_TABS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center py-2 text-[11px] font-semibold transition ${
                active
                  ? "text-[#D97706] dark:text-[#F59E0B] border-t-2 border-[#D97706]"
                  : "text-[#57534E] dark:text-[#94A3B8]"
              }`}
            >
              <Icon className="h-4 w-4 mb-0.5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}