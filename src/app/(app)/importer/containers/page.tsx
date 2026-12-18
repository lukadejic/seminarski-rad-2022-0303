"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import PageHeader from "@/components/ui/PageHeader";
import ProgressBar from "@/components/ui/ProgressBar";
import { Alert, EmptyState, Loader } from "@/components/ui/States";
import ContainerFormModal from "@/components/importer/ContainerFormModal";
import { useFetch } from "@/hooks/useFetch";
import { date, money } from "@/lib/format";
import type { ContainerListItem } from "@/lib/types";

const tabs = [
  { value: "", label: "Svi" },
  { value: "DRAFT", label: "U pripremi" },
  { value: "FINALIZED", label: "Zakljuceni" },
];

export default function ContainersPage() {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [creating, setCreating] = useState(false);
  const { data, loading, error } = useFetch<ContainerListItem[]>(
    `/api/importer/containers${status ? `?status=${status}` : ""}`,
  );

  return (
    <>
      <PageHeader
        title="Kontejneri"
        subtitle="Planiranje posiljki uz kontrolu dimenzija i zapremine"
        actions={<Button onClick={() => setCreating(true)}>+ Novi kontejner</Button>}
      />

      <div className="mb-5 inline-flex rounded-md border border-stone-300 bg-white p-1">
        {tabs.map((t) => (
          <button
            key={t.value}
            onClick={() => setStatus(t.value)}
            className={`rounded px-4 py-1.5 text-sm font-semibold ${
              status === t.value ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-stone-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : (data ?? []).length === 0 ? (
        <EmptyState
          title="Nema kontejnera"
          text="Napravite kontejner, pa iz kataloga dodajte proizvode."
          action={<Button onClick={() => setCreating(true)}>Napravi kontejner</Button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data!.map((c) => (
            <Link
              key={c.id}
              href={`/importer/containers/${c.id}`}
              className="block rounded-lg border border-stone-200 bg-white p-5 shadow-sm transition hover:border-brand-500"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-800">{c.label ?? "Bez naziva"}</h3>
                  <p className="text-xs text-slate-500">
                    {c.maxWidth} × {c.maxHeight} × {c.maxDepth} m · {c.itemCount} stavki ·{" "}
                    {date(c.createdAt)}
                  </p>
                </div>
                {c.status === "DRAFT" ? (
                  <Badge tone="amber">U pripremi</Badge>
                ) : (
                  <Badge tone="green">Zakljucen</Badge>
                )}
              </div>
              <ProgressBar
                label="Zapremina"
                value={c.summary.volumePct}
                detail={`${c.summary.usedM3} / ${c.summary.capacityM3} m³`}
              />
              <p className="mt-4 flex justify-between text-sm">
                <span className="text-slate-500">{c.summary.totalUnits} komada</span>
                <span>
                  Vrednost robe: <b>{money(c.summary.goodsValue)}</b>
                </span>
              </p>
            </Link>
          ))}
        </div>
      )}

      <ContainerFormModal
        open={creating}
        onClose={() => setCreating(false)}
        onSaved={(c) => router.push(`/importer/containers/${c.id}`)}
      />
    </>
  );
}
