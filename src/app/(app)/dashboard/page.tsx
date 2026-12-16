"use client";

import Link from "next/link";
import { useAuth } from "@/components/layout/AuthProvider";
import PageHeader from "@/components/ui/PageHeader";
import { roleLabels } from "@/lib/format";
import type { Role } from "@/lib/types";

type Shortcut = { href: string; title: string; text: string };

const shortcuts: Record<Role, Shortcut[]> = {
  ADMIN: [
    {
      href: "/admin/collaborations",
      title: "Saradnje",
      text: "Povezite uvoznike sa dobavljacima. Uvoznik vidi samo ponudu svojih partnera.",
    },
  ],
  IMPORTER: [
    {
      href: "/importer/catalog",
      title: "Katalog ponuda",
      text: "Pregledajte i pretrazite ponudu dobavljaca sa kojima saradjujete.",
    },
    {
      href: "/importer/containers",
      title: "Kontejneri",
      text: "Napravite kontejner i popunite ga robom u skladu sa njegovim dimenzijama.",
    },
  ],
  SUPPLIER: [
    {
      href: "/supplier/offers",
      title: "Moja ponuda",
      text: "Dodajte, izmenite ili obrisite proizvode koje nudite uvoznicima.",
    },
  ],
};

export default function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Dobro jutro" : hour < 18 ? "Dobar dan" : "Dobro vece";

  return (
    <>
      <PageHeader
        title={`${greeting}, ${user.companyName ?? "administratore"}`}
        subtitle={`Prijavljeni ste kao ${roleLabels[user.role].toLowerCase()} (${user.email})`}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shortcuts[user.role].map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="group rounded-lg border border-stone-200 bg-white p-6 shadow-sm transition hover:border-brand-500"
          >
            <h2 className="font-bold text-slate-800 group-hover:text-brand-700">{s.title} →</h2>
            <p className="mt-2 text-sm text-slate-500">{s.text}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
