"use client";

import { useMemo, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import { ConfirmModal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Field";
import { Alert, EmptyState, Loader } from "@/components/ui/States";
import { useFetch } from "@/hooks/useFetch";
import { api, errorMessage } from "@/lib/client";
import { date } from "@/lib/format";
import type { Collaboration, User } from "@/lib/types";

export default function AdminCollaborationsPage() {
  const collabs = useFetch<Collaboration[]>("/api/admin/collaborations");
  const users = useFetch<User[]>("/api/admin/users");

  const [importerId, setImporterId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Collaboration | null>(null);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  const options = (role: User["role"]) =>
    (users.data ?? [])
      .filter((u) => u.role === role)
      .map((u) => ({ value: u.id, label: `${u.companyName ?? u.email} (${u.country ?? "-"})` }));

  // da admin odmah vidi da li par vec postoji
  const alreadyExists = useMemo(
    () =>
      (collabs.data ?? []).some((c) => c.importerId === importerId && c.supplierId === supplierId),
    [collabs.data, importerId, supplierId],
  );

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await api("/api/admin/collaborations", { method: "POST", body: { importerId, supplierId } });
      setMessage({ tone: "success", text: "Saradnja je uspostavljena." });
      setSupplierId("");
      collabs.reload();
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    try {
      await api(`/api/admin/collaborations/${toDelete.id}`, { method: "DELETE" });
      setMessage({ tone: "success", text: "Saradnja je prekinuta." });
      collabs.reload();
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    } finally {
      setToDelete(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Saradnje"
        subtitle="Uvoznik vidi ponudu samo onih dobavljaca sa kojima je povezan"
      />

      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      <Card title="Nova saradnja" className="mb-6">
        <form onSubmit={handleCreate} className="grid items-end gap-3 md:grid-cols-[1fr_1fr_auto]">
          <Select
            label="Uvoznik"
            name="importerId"
            value={importerId}
            placeholder="-- izaberite --"
            options={options("IMPORTER")}
            onChange={(e) => setImporterId(e.target.value)}
          />
          <Select
            label="Dobavljac"
            name="supplierId"
            value={supplierId}
            placeholder="-- izaberite --"
            options={options("SUPPLIER")}
            onChange={(e) => setSupplierId(e.target.value)}
          />
          <Button
            type="submit"
            loading={saving}
            disabled={!importerId || !supplierId || alreadyExists}
          >
            Povezi
          </Button>
        </form>
        {alreadyExists && (
          <p className="mt-2 text-xs text-amber-700">Ove dve firme vec saradjuju.</p>
        )}
      </Card>

      {collabs.loading ? (
        <Loader />
      ) : collabs.error ? (
        <Alert>{collabs.error}</Alert>
      ) : (collabs.data ?? []).length === 0 ? (
        <EmptyState
          title="Nema saradnji"
          text="Povezite prvog uvoznika i dobavljaca formom iznad."
        />
      ) : (
        <Card padded={false}>
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Uvoznik</th>
                <th className="px-4 py-3">Dobavljac</th>
                <th className="px-4 py-3">Od</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {collabs.data!.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{c.importerCompany}</p>
                    <p className="text-xs text-slate-500">{c.importerEmail}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{c.supplierCompany}</p>
                    <p className="text-xs text-slate-500">
                      {c.supplierEmail} · {c.supplierCountry}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{date(c.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="dangerGhost" onClick={() => setToDelete(c)}>
                      Prekini
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <ConfirmModal
        open={!!toDelete}
        confirmLabel="Prekini saradnju"
        message={
          <>
            Uvoznik <b>{toDelete?.importerCompany}</b> vise nece videti ponudu dobavljaca{" "}
            <b>{toDelete?.supplierCompany}</b>.
          </>
        }
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
