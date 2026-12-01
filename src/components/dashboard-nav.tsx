"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { href: "/dashboard", label: "Ringkasan" },
  { href: "/dashboard/pendaftaran", label: "Pendaftaran" },
  { href: "/dashboard/pasien", label: "Data pasien" },
  { href: "/dashboard/jadwal", label: "Jadwal dokter" },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigasi dashboard" className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-0.5">
      {MENU.map((item) => {
        const aktif =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={aktif ? "page" : undefined}
            className={`shrink-0 rounded-md px-3 py-2 text-sm transition-colors ${
              aktif
                ? "bg-white/12 text-white"
                : "text-[#a8c2d8] hover:bg-white/6 hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
