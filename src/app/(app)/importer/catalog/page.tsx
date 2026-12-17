"use client";

import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import PageHeader from "@/components/ui/PageHeader";
import { Input, Select } from "@/components/ui/Field";
import { Alert, EmptyState, Loader } from "@/components/ui/States";
import ProductCard from "@/components/importer/ProductCard";
import AddToContainerModal from "@/components/importer/AddToContainerModal";
import { useFetch } from "@/hooks/useFetch";
import { useDebounce } from "@/hooks/useDebounce";
import type { CatalogOffer, ProductCategory } from "@/lib/types";

export default function CatalogPage() {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState("newest");
  const [adding, setAdding] = useState<CatalogOffer | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search);

  // filtriranje radi server, pa samo menjamo URL za fetch
  const url = useMemo(() => {
    const params = new URLSearchParams({ sort });
    if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
    if (categoryId) params.set("categoryId", categoryId);
    return `/api/importer/offers?${params}`;
  }, [debouncedSearch, categoryId, sort]);

  const offers = useFetch<CatalogOffer[]>(url);
  const categories = useFetch<ProductCategory[]>("/api/categories");

  function resetFilters() {
    setSearch("");
    setCategoryId("");
    setSort("newest");
  }

  return (
    <>
      <PageHeader
        title="Katalog ponuda"
        subtitle="Ponuda dobavljaca sa kojima vasa firma saradjuje"
      />

      {flash && (
        <div className="mb-4">
          <Alert tone="success">{flash}</Alert>
        </div>
      )}

      <div className="mb-6 grid gap-3 rounded-lg border border-stone-200 bg-white p-4 md:grid-cols-[2fr_1fr_1fr_auto]">
        <Input
          name="q"
          placeholder="Naziv ili sifra..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          name="categoryId"
          value={categoryId}
          placeholder="Sve kategorije"
          options={(categories.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
          onChange={(e) => setCategoryId(e.target.value)}
        />
        <Select
          name="sort"
          value={sort}
          options={[
            { value: "newest", label: "Najnovije" },
            { value: "price_asc", label: "Cena rastuce" },
            { value: "price_desc", label: "Cena opadajuce" },
            { value: "name", label: "Naziv A-Z" },
          ]}
          onChange={(e) => setSort(e.target.value)}
        />
        <Button variant="ghost" onClick={resetFilters}>
          Resetuj
        </Button>
      </div>

      {offers.loading ? (
        <Loader />
      ) : offers.error ? (
        <Alert>{offers.error}</Alert>
      ) : (offers.data ?? []).length === 0 ? (
        <EmptyState
          title="Nema ponuda"
          text="Nijedna ponuda partnera ne odgovara pretrazi. Ako nemate partnere, obratite se administratoru."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {offers.data!.map((o) => (
            <ProductCard key={o.id} offer={o} onAddToContainer={() => setAdding(o)} />
          ))}
        </div>
      )}

      <AddToContainerModal offer={adding} onClose={() => setAdding(null)} onAdded={setFlash} />
    </>
  );
}
