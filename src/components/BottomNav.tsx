"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PackageCheck, Store, Handshake } from "lucide-react";

const TABS = [
  { href: "/", label: "Source", icon: PackageCheck },
  { href: "/board", label: "Supplier Board", icon: Store },
  { href: "/matches", label: "Matches & Jobs", icon: Handshake },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-[#D6E3DC] dark:border-[#24483F] bg-white dark:bg-[#10221E]">
      <div className="mx-auto max-w-md grid grid-cols-3">
        {TABS.map(({ href, label, icon: Icon }) => {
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
