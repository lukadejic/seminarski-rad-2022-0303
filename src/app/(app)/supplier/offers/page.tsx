"use client";

import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import { Input, Select } from "@/components/ui/Field";
import { ConfirmModal } from "@/components/ui/Modal";
import { Alert, EmptyState, Loader } from "@/components/ui/States";
import OfferFormModal from "@/components/supplier/OfferFormModal";
import { useFetch } from "@/hooks/useFetch";
import { api, errorMessage } from "@/lib/client";
import { money, num } from "@/lib/format";
import { unitVolumeM3 } from "@/lib/containerCalc";
import type { ProductCategory, ProductOffer } from "@/lib/types";

export default function SupplierOffersPage() {
  const offers = useFetch<ProductOffer[]>("/api/supplier/offers");
  const categories = useFetch<ProductCategory[]>("/api/categories");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ProductOffer | null>(null);
  const [toDelete, setToDelete] = useState<ProductOffer | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (offers.data ?? []).filter(
      (p) =>
        (!categoryFilter || p.categoryId === categoryFilter) &&
        (!q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)),
    );
  }, [offers.data, search, categoryFilter]);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(p: ProductOffer) {
    setEditing(p);
    setFormOpen(true);
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api(`/api/supplier/offers/${toDelete.id}`, { method: "DELETE" });
      setMessage({ tone: "success", text: `Ponuda "${toDelete.name}" je obrisana.` });
      offers.reload();
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Moja ponuda"
        subtitle="Proizvodi koje nudite uvoznicima sa kojima saradjujete"
        actions={<Button onClick={openCreate}>+ Nova ponuda</Button>}
      />

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
        <Input
          name="search"
          placeholder="Pretraga po nazivu ili sifri..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          name="category"
          value={categoryFilter}
          placeholder="Sve kategorije"
          options={(categories.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
          onChange={(e) => setCategoryFilter(e.target.value)}
        />
      </div>

      {offers.loading ? (
        <Loader />
      ) : offers.error ? (
        <Alert>{offers.error}</Alert>
      ) : visible.length === 0 ? (
        <EmptyState
          title="Nema ponuda"
          text={
            search || categoryFilter
              ? "Nijedna ponuda ne odgovara filteru."
              : "Dodajte prvu ponudu proizvoda."
          }
          action={!search && !categoryFilter && <Button onClick={openCreate}>Dodaj ponudu</Button>}
        />
      ) : (
        <Card padded={false}>
          <div className="table-scroll">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Proizvod</th>
                  <th className="px-4 py-3">Kategorija</th>
                  <th className="px-4 py-3 text-right">Cena</th>
                  <th className="px-4 py-3">Pakovanje (cm)</th>
                  <th className="px-4 py-3 text-right">Zapremina</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {visible.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.imageUrl} alt="" className="h-11 w-11 rounded object-cover" />
                        <div>
                          <p className="font-semibold text-slate-800">{p.name}</p>
                          <p className="font-mono text-xs text-slate-500">{p.code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{p.categoryName}</td>
                    <td className="px-4 py-3 text-right font-semibold">{money(p.price)}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {p.width} × {p.height} × {p.depth}
                    </td>
                    <td className="px-4 py-3 text-right">{num(unitVolumeM3(p), 4)} m³</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Button size="sm" variant="secondary" onClick={() => openEdit(p)}>
                        Izmeni
                      </Button>{" "}
                      <Button size="sm" variant="dangerGhost" onClick={() => setToDelete(p)}>
                        Obrisi
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <OfferFormModal
        open={formOpen}
        offer={editing}
        categories={categories.data ?? []}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          offers.reload();
          setMessage({
            tone: "success",
            text: editing ? "Izmene su sacuvane." : "Ponuda je dodata.",
          });
        }}
        onCategoryAdded={categories.reload}
      />

      <ConfirmModal
        open={!!toDelete}
        message={
          <>
            Da li sigurno zelite da obrisete ponudu <b>{toDelete?.name}</b>?
          </>
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
