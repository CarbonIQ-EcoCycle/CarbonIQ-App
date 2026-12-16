"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PackageCheck, Store, Handshake } from "lucide-react";

export const NAV_TABS = [
  { href: "/", label: "Source", icon: PackageCheck },
  { href: "/board", label: "Supplier Board", icon: Store },
  { href: "/matches", label: "Matches & Jobs", icon: Handshake },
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
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              active
                ? "bg-[#306D52] text-white"
                : "text-[#D4EFE1] hover:bg-[#235246] hover:text-white"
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
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#D6E3DC] dark:border-[#24483F] bg-white dark:bg-[#10221E]">
      <div className="grid grid-cols-3">
        {NAV_TABS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center py-2.5 text-xs font-semibold transition ${
                active
                  ? "text-[#193B33] dark:text-[#AEEDCB] border-t-2 border-[#306D52]"
                  : "text-[#4A635C] dark:text-[#8FB3A8]"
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
