"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import ProgressBar from "@/components/ui/ProgressBar";
import { Input, Select } from "@/components/ui/Field";
import { Alert } from "@/components/ui/States";
import { api, errorMessage } from "@/lib/client";
import { fitsInside, maxAdditionalUnits, previewAdd } from "@/lib/containerCalc";
import { money, num } from "@/lib/format";
import type { CatalogOffer, ContainerListItem } from "@/lib/types";

type Props = {
  offer: CatalogOffer | null;
  onClose: () => void;
  onAdded: (message: string) => void;
};

export default function AddToContainerModal({ offer, onClose, onAdded }: Props) {
  const [containers, setContainers] = useState<ContainerListItem[]>([]);
  const [containerId, setContainerId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!offer) return;
    setError(null);
    setQuantity(1);
    api<ContainerListItem[]>("/api/importer/containers?status=DRAFT")
      .then((list) => {
        setContainers(list);
        setContainerId((current) => current || list[0]?.id || "");
      })
      .catch((err) => setError(errorMessage(err)));
  }, [offer]);

  const selected = containers.find((c) => c.id === containerId);

  // racunamo kako bi kontejner izgledao posle dodavanja, pre slanja na server
  const preview = useMemo(() => {
    if (!selected || !offer) return null;
    const after = previewAdd(selected.summary, offer, quantity || 0);
    return {
      after,
      fits: fitsInside(offer, selected),
      overflow: after.usedM3 > after.capacityM3,
      maxUnits: maxAdditionalUnits(selected.summary, offer),
    };
  }, [selected, offer, quantity]);

  async function handleAdd() {
    if (!offer || !selected) return;
    setSaving(true);
    setError(null);
    try {
      await api(`/api/importer/containers/${selected.id}/items`, {
        method: "POST",
        body: { productOfferId: offer.id, quantity },
      });
      onAdded(`${quantity} × ${offer.name} dodato u "${selected.label ?? "kontejner"}".`);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const blocked = !preview || !preview.fits || preview.overflow;

  return (
    <Modal
      open={!!offer}
      onClose={onClose}
      title={`Dodaj u kontejner: ${offer?.name ?? ""}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Odustani
          </Button>
          <Button onClick={handleAdd} loading={saving} disabled={quantity < 1 || blocked}>
            Dodaj
          </Button>
        </>
      }
    >
      {containers.length === 0 && !error ? (
        <p className="text-sm text-slate-600">
          Nemate nijedan kontejner u pripremi.{" "}
          <Link href="/importer/containers" className="font-semibold text-brand-700 underline">
            Napravite kontejner
          </Link>{" "}
          pa se vratite u katalog.
        </p>
      ) : (
        <div className="space-y-4">
          {error && <Alert>{error}</Alert>}
          <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
            <Select
              label="Kontejner"
              name="container"
              value={containerId}
              options={containers.map((c) => ({
                value: c.id,
                label: `${c.label ?? "Bez naziva"} (${c.summary.volumePct}% popunjen)`,
              }))}
              onChange={(e) => setContainerId(e.target.value)}
            />
            <Input
              label="Kolicina"
              name="quantity"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(0, Math.floor(Number(e.target.value))))}
            />
          </div>

          {preview && offer && (
            <div className="space-y-3 rounded-md bg-stone-50 p-4">
              {!preview.fits ? (
                <Alert>Pakovanje ovog proizvoda je vece od unutrasnjih dimenzija kontejnera.</Alert>
              ) : (
                <>
                  <p className="text-xs text-slate-500">
                    Moze stati jos najvise <b>{preview.maxUnits}</b> kom.{" "}
                    {preview.maxUnits > 0 && (
                      <button
                        className="text-brand-700 underline"
                        onClick={() => setQuantity(preview.maxUnits)}
                      >
                        popuni do max
                      </button>
                    )}
                  </p>
                  <ProgressBar
                    label="Zapremina posle dodavanja"
                    value={preview.after.volumePct}
                    detail={`${num(preview.after.usedM3)} / ${num(preview.after.capacityM3)} m³`}
                  />
                  <p className="text-sm">
                    Vrednost stavke: <b>{money(Number(offer.price) * quantity)}</b>
                  </p>
                  {preview.overflow && <Alert>Za ovu kolicinu nema dovoljno mesta.</Alert>}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
