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

const NAV_TABS = [
  { href: "/", label: "Source", icon: SourceSuiteIcon },
  { href: "/board", label: "Supplier Board", icon: BoardSuiteIcon },
  { href: "/matches", label: "Matches & Jobs", icon: MatchesSuiteIcon },
];

export function DesktopNavLinks() {
  const pathname = usePathname();
  return (
    <nav className="hidden md:flex items-center gap-1.5" aria-label="Main navigation">
      {NAV_TABS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              active
                ? "bg-[#D97706] text-[#F7F6F2] shadow-xs"
                : "text-[#E5D5C5] hover:bg-[#36251D] hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#D6D3CD] dark:border-[#262B36] bg-[#FFFFFF] dark:bg-[#1C1410]">
      <div className="grid grid-cols-3">
        {NAV_TABS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center py-2.5 text-xs font-semibold transition ${
                active
                  ? "text-[#D97706] dark:text-[#F59E0B] border-t-2 border-[#D97706]"
                  : "text-[#57534E] dark:text-[#94A3B8]"
              }`}
            >
              <Icon className="h-5 w-5 mb-0.5" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
