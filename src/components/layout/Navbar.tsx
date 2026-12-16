"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { roleLabels } from "@/lib/format";
import type { Role } from "@/lib/types";

const menu: Record<Role, { href: string; label: string }[]> = {
  ADMIN: [
    { href: "/dashboard", label: "Pregled" },
    { href: "/admin/collaborations", label: "Saradnje" },
  ],
  IMPORTER: [
    { href: "/dashboard", label: "Pregled" },
    { href: "/importer/catalog", label: "Katalog" },
    { href: "/importer/containers", label: "Kontejneri" },
  ],
  SUPPLIER: [
    { href: "/dashboard", label: "Pregled" },
    { href: "/supplier/offers", label: "Moja ponuda" },
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const links = menu[user.role];

  async function handleLogout() {
    await logout();
    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 bg-brand-900 text-white shadow">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded bg-cargo-500 text-sm text-brand-900">
            U
          </span>
          Uvoz<span className="text-cargo-400">Hub</span>
        </Link>

        <nav className="hidden flex-1 items-center gap-1 md:flex">
          {links.map((l) => {
            const active = pathname === l.href || pathname.startsWith(l.href + "/");
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-white/15 text-white"
                    : "text-brand-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto hidden items-center gap-4 md:flex">
          <div className="text-right leading-tight">
            <p className="text-sm font-semibold">{user.companyName ?? user.email}</p>
            <p className="text-[11px] uppercase tracking-wider text-cargo-400">
              {roleLabels[user.role]}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded border border-white/30 px-3 py-1.5 text-xs font-semibold hover:bg-white/10"
          >
            Odjava
          </button>
        </div>

        <button
          className="ml-auto text-2xl md:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Meni"
        >
          ☰
        </button>
      </div>

      {mobileOpen && (
        <nav className="space-y-1 border-t border-white/10 px-4 py-3 md:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded px-3 py-2 text-sm hover:bg-white/10"
            >
              {l.label}
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="block w-full rounded px-3 py-2 text-left text-sm text-cargo-400"
          >
            Odjava ({user.email})
          </button>
        </nav>
      )}
    </header>
  );
}
