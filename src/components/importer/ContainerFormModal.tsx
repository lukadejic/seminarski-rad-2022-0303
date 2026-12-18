"use client";

import { useEffect, useState, type FormEvent } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Alert } from "@/components/ui/States";
import { api, errorMessage } from "@/lib/client";
import { num } from "@/lib/format";
import type { Container } from "@/lib/types";

// najcesci tipovi kontejnera (unutrasnje mere u metrima)
const presets = [
  { label: "20ft standard", maxWidth: 2.35, maxHeight: 2.39, maxDepth: 5.9 },
  { label: "40ft standard", maxWidth: 2.35, maxHeight: 2.39, maxDepth: 12.03 },
  { label: "40ft High Cube", maxWidth: 2.35, maxHeight: 2.69, maxDepth: 12.03 },
];

type Values = { label: string; maxWidth: string; maxHeight: string; maxDepth: string };

const empty: Values = { label: "", maxWidth: "2.35", maxHeight: "2.39", maxDepth: "5.9" };

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved: (c: Container) => void;
};

export default function ContainerFormModal({ open, onClose, onSaved }: Props) {
  const [values, setValues] = useState<Values>(empty);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setValues(empty);
  }, [open]);

  const set = (key: keyof Values, value: string) => setValues((v) => ({ ...v, [key]: value }));
  const capacity =
    Number(values.maxWidth) * Number(values.maxHeight) * Number(values.maxDepth) || 0;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const saved = await api<Container>("/api/importer/containers", {
        method: "POST",
        body: values,
      });
      onSaved(saved);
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
      title="Novi kontejner"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Odustani
          </Button>
          <Button form="container-form" type="submit" loading={saving}>
            Sacuvaj
          </Button>
        </>
      }
    >
      <form id="container-form" onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Input
          label="Naziv"
          name="label"
          value={values.label}
          placeholder="npr. Jesenja nabavka"
          onChange={(e) => set("label", e.target.value)}
        />

        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Tip kontejnera
          </p>
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() =>
                  setValues((v) => ({
                    ...v,
                    maxWidth: String(p.maxWidth),
                    maxHeight: String(p.maxHeight),
                    maxDepth: String(p.maxDepth),
                  }))
                }
                className="rounded border border-stone-300 px-3 py-1 text-xs font-semibold hover:border-brand-500 hover:text-brand-700"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="Sirina (m)"
            name="maxWidth"
            type="number"
            step="0.01"
            value={values.maxWidth}
            onChange={(e) => set("maxWidth", e.target.value)}
            required
          />
          <Input
            label="Visina (m)"
            name="maxHeight"
            type="number"
            step="0.01"
            value={values.maxHeight}
            onChange={(e) => set("maxHeight", e.target.value)}
            required
          />
          <Input
            label="Duzina (m)"
            name="maxDepth"
            type="number"
            step="0.01"
            value={values.maxDepth}
            onChange={(e) => set("maxDepth", e.target.value)}
            required
          />
        </div>
        <p className="text-xs text-slate-500">
          Kapacitet: <b>{num(capacity, 2)} m³</b>
        </p>
      </form>
    </Modal>
  );
}
