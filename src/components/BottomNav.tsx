"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MarketBasketIcon,
  MarketStallIcon,
  BackhaulLoopIcon,
} from "@/components/CraftIcons";

export const NAV_TABS = [
  { href: "/", label: "Source", icon: MarketBasketIcon },
  { href: "/board", label: "Supplier Board", icon: MarketStallIcon },
  { href: "/matches", label: "Matches & Jobs", icon: BackhaulLoopIcon },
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
                ? "bg-[#A64226] text-[#FAF6EF] shadow-xs"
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
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#E5D8C7] dark:border-[#3D2D23] bg-[#FFFDF9] dark:bg-[#1C1410]">
      <div className="grid grid-cols-3">
        {NAV_TABS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center py-2.5 text-xs font-semibold transition ${
                active
                  ? "text-[#A64226] dark:text-[#F09A7A] border-t-2 border-[#A64226]"
                  : "text-[#66564C] dark:text-[#B3A193]"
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
