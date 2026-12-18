"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import Button, { LinkButton } from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import ProgressBar from "@/components/ui/ProgressBar";
import { ConfirmModal } from "@/components/ui/Modal";
import { Alert, EmptyState, Loader } from "@/components/ui/States";
import { useFetch } from "@/hooks/useFetch";
import { api, errorMessage } from "@/lib/client";
import { unitVolumeM3 } from "@/lib/containerCalc";
import { money, num } from "@/lib/format";
import type { Container, ContainerOfferItem, Summary } from "@/lib/types";

type Details = {
  container: Container;
  items: ContainerOfferItem[];
  summary: Summary;
};

export default function ContainerDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error, reload } = useFetch<Details>(`/api/importer/containers/${id}`);

  const [confirmFinalize, setConfirmFinalize] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  if (loading && !data) return <Loader />;
  if (error) return <Alert>{error}</Alert>;
  if (!data) return null;

  const { container, items, summary } = data;
  const editable = container.status === "DRAFT";

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      setMessage({ tone: "success", text: success });
      await reload();
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  function removeItem(item: ContainerOfferItem) {
    run(
      () => api(`/api/importer/containers/${id}/items/${item.id}`, { method: "DELETE" }),
      `${item.name} je uklonjen iz kontejnera.`,
    );
  }

  function finalize() {
    run(
      () => api(`/api/importer/containers/${id}/finalize`, { method: "POST" }),
      "Kontejner je zakljucen.",
    ).then(() => setConfirmFinalize(false));
  }

  return (
    <>
      <PageHeader
        title={container.label ?? "Kontejner"}
        subtitle={`${container.maxWidth} × ${container.maxHeight} × ${container.maxDepth} m · kapacitet ${num(summary.capacityM3)} m³`}
        actions={
          <>
            <LinkButton href="/importer/containers" variant="ghost">
              ← Nazad
            </LinkButton>
            {editable && (
              <>
                <LinkButton href="/importer/catalog" variant="secondary">
                  Dodaj proizvode
                </LinkButton>
                <Button variant="accent" onClick={() => setConfirmFinalize(true)}>
                  Zakljuci
                </Button>
              </>
            )}
          </>
        }
      />

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <Card title={`Stavke (${items.length})`} padded={false}>
          {items.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="Kontejner je prazan"
                text="Proizvode dodajete iz kataloga, dugmetom 'Dodaj u kontejner'."
                action={
                  editable && <LinkButton href="/importer/catalog">Otvori katalog</LinkButton>
                }
              />
            </div>
          ) : (
            <div className="table-scroll">
              <table className="w-full text-sm">
                <thead className="bg-stone-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Proizvod</th>
                    <th className="px-4 py-3 text-right">Cena</th>
                    <th className="px-4 py-3 text-right">Kolicina</th>
                    <th className="px-4 py-3 text-right">m³</th>
                    <th className="px-4 py-3 text-right">Ukupno</th>
                    {editable && <th className="px-4 py-3" />}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.imageUrl}
                            alt=""
                            className="h-10 w-10 rounded object-cover"
                          />
                          <div>
                            <p className="font-semibold">{item.name}</p>
                            <p className="font-mono text-xs text-slate-500">{item.code}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">{money(item.unitPriceAtTime)}</td>
                      <td className="px-4 py-3 text-right">{item.quantity}</td>
                      <td className="px-4 py-3 text-right">
                        {num(unitVolumeM3(item) * item.quantity, 2)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        {money(Number(item.unitPriceAtTime) * item.quantity)}
                      </td>
                      {editable && (
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant="dangerGhost"
                            disabled={busy}
                            onClick={() => removeItem(item)}
                          >
                            Ukloni
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card
          title="Popunjenost"
          actions={
            editable ? (
              <Badge tone="amber">U pripremi</Badge>
            ) : (
              <Badge tone="green">Zakljucen</Badge>
            )
          }
        >
          <div className="space-y-4">
            <ProgressBar
              label="Zapremina"
              value={summary.volumePct}
              detail={`${num(summary.usedM3)} / ${num(summary.capacityM3)} m³`}
            />
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <dt className="text-slate-500">Slobodno</dt>
              <dd className="text-right">{num(summary.freeM3)} m³</dd>
              <dt className="text-slate-500">Ukupno komada</dt>
              <dd className="text-right">{summary.totalUnits}</dd>
              <dt className="border-t border-stone-200 pt-2 font-semibold">Vrednost robe</dt>
              <dd className="border-t border-stone-200 pt-2 text-right font-bold">
                {money(summary.goodsValue)}
              </dd>
            </dl>
          </div>
        </Card>
      </div>

      <ConfirmModal
        open={confirmFinalize}
        title="Zakljucivanje kontejnera"
        confirmLabel="Zakljuci"
        danger={false}
        message="Nakon zakljucivanja kontejner vise ne moze da se menja. Da li zelite da nastavite?"
        loading={busy}
        onConfirm={finalize}
        onClose={() => setConfirmFinalize(false)}
      />
    </>
  );
}
