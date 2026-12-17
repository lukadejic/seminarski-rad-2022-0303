"use client";

import { useEffect, useState, type FormEvent } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Alert } from "@/components/ui/States";
import { api, errorMessage } from "@/lib/client";
import { num } from "@/lib/format";
import type { ProductCategory, ProductOffer } from "@/lib/types";

type Props = {
  open: boolean;
  offer: ProductOffer | null;
  categories: ProductCategory[];
  onClose: () => void;
  onSaved: () => void;
  onCategoryAdded: () => void;
};

const empty = {
  code: "",
  name: "",
  categoryId: "",
  description: "",
  imageUrl: "",
  price: "",
  width: "",
  height: "",
  depth: "",
};

type FormValues = typeof empty;

function fromOffer(o: ProductOffer): FormValues {
  return {
    code: o.code,
    name: o.name,
    categoryId: o.categoryId,
    description: o.description ?? "",
    imageUrl: o.imageUrl,
    price: o.price,
    width: String(o.width),
    height: String(o.height),
    depth: String(o.depth),
  };
}

export default function OfferFormModal({
  open,
  offer,
  categories,
  onClose,
  onSaved,
  onCategoryAdded,
}: Props) {
  const [values, setValues] = useState<FormValues>(empty);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [imageOk, setImageOk] = useState(true);

  useEffect(() => {
    if (open) {
      setValues(offer ? fromOffer(offer) : empty);
      setError(null);
      setNewCategory("");
    }
  }, [open, offer]);

  const set = (key: keyof FormValues, value: string) => setValues((v) => ({ ...v, [key]: value }));

  // zapremina jednog pakovanja u m3 - prikazuje se dok korisnik kuca
  const volume =
    (Number(values.width) * Number(values.height) * Number(values.depth)) / 1_000_000 || 0;

  async function addCategory() {
    if (!newCategory.trim()) return;
    try {
      const created = await api<ProductCategory>("/api/categories", {
        method: "POST",
        body: { name: newCategory },
      });
      onCategoryAdded();
      set("categoryId", created.id);
      setNewCategory("");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api(offer ? `/api/supplier/offers/${offer.id}` : "/api/supplier/offers", {
        method: offer ? "PUT" : "POST",
        body: values,
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      width="lg"
      title={offer ? `Izmena: ${offer.name}` : "Nova ponuda"}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} type="button">
            Odustani
          </Button>
          <Button form="offer-form" type="submit" loading={saving}>
            Sacuvaj
          </Button>
        </>
      }
    >
      <form id="offer-form" onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert>{error}</Alert>}

        <div className="grid gap-4 md:grid-cols-[1fr_180px]">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Sifra"
              name="code"
              value={values.code}
              onChange={(e) => set("code", e.target.value)}
              required
            />
            <Input
              label="Naziv"
              name="name"
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              required
            />
            <div className="sm:col-span-2">
              <Input
                label="Slika (URL)"
                name="imageUrl"
                placeholder="https://..."
                value={values.imageUrl}
                onChange={(e) => {
                  set("imageUrl", e.target.value);
                  setImageOk(true);
                }}
                required
              />
            </div>
          </div>
          <div className="grid h-36 place-items-center overflow-hidden rounded-md border border-dashed border-stone-300 bg-stone-50 text-xs text-slate-400">
            {values.imageUrl && imageOk ? (
              <img
                src={values.imageUrl}
                alt="pregled"
                className="h-full w-full object-cover"
                onError={() => setImageOk(false)}
              />
            ) : (
              "Pregled slike"
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Kategorija"
            name="categoryId"
            value={values.categoryId}
            placeholder="-- izaberite --"
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            onChange={(e) => set("categoryId", e.target.value)}
            required
          />
          <div className="flex items-end gap-2">
            <Input
              label="Nova kategorija"
              name="newCategory"
              value={newCategory}
              placeholder="npr. Rasveta"
              onChange={(e) => setNewCategory(e.target.value)}
            />
            <Button type="button" variant="secondary" onClick={addCategory}>
              Dodaj
            </Button>
          </div>
        </div>

        <Textarea
          label="Opis i karakteristike"
          name="description"
          hint="npr. Snaga 900W; garancija 2 godine; materijal celik"
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
        />

        <div className="grid gap-4 sm:grid-cols-4">
          <Input
            label="Cena (EUR)"
            name="price"
            type="number"
            step="0.01"
            min="0"
            value={values.price}
            onChange={(e) => set("price", e.target.value)}
            required
          />
          <Input
            label="Sirina (cm)"
            name="width"
            type="number"
            step="0.1"
            min="0"
            value={values.width}
            onChange={(e) => set("width", e.target.value)}
            required
          />
          <Input
            label="Visina (cm)"
            name="height"
            type="number"
            step="0.1"
            min="0"
            value={values.height}
            onChange={(e) => set("height", e.target.value)}
            required
          />
          <Input
            label="Dubina (cm)"
            name="depth"
            type="number"
            step="0.1"
            min="0"
            value={values.depth}
            onChange={(e) => set("depth", e.target.value)}
            required
          />
        </div>
        <p className="text-xs text-slate-500">
          Zapremina pakovanja: <b>{num(volume, 4)} m³</b>
          {volume > 0 && (
            <> · u standardni 20ft kontejner staje oko {Math.floor(33 / volume)} kom.</>
          )}
        </p>
      </form>
    </Modal>
  );
}
