"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Alert } from "@/components/ui/States";
import { useAuth } from "@/components/layout/AuthProvider";
import { api, errorMessage } from "@/lib/client";
import type { User } from "@/lib/types";

type FormState = {
  role: "IMPORTER" | "SUPPLIER";
  companyName: string;
  country: string;
  address: string;
  email: string;
  password: string;
  confirm: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

const initial: FormState = {
  role: "IMPORTER",
  companyName: "",
  country: "",
  address: "",
  email: "",
  password: "",
  confirm: "",
};

// validacija na klijentu pre slanja zahteva
function validate(f: FormState): Errors {
  const errors: Errors = {};
  if (f.companyName.trim().length < 2) errors.companyName = "Naziv firme je obavezan";
  if (!f.country.trim()) errors.country = "Drzava je obavezna";
  if (f.address.trim().length < 5) errors.address = "Unesite punu adresu firme";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) errors.email = "Email nije ispravan";
  if (f.password.length < 6) errors.password = "Najmanje 6 karaktera";
  else if (!/\d/.test(f.password)) errors.password = "Lozinka mora sadrzati bar jednu cifru";
  if (f.confirm !== f.password) errors.confirm = "Lozinke se ne poklapaju";
  return errors;
}

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();

  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setServerError(null);
    try {
      const { confirm: _confirm, ...payload } = form;
      void _confirm;
      const data = await api<{ user: User }>("/api/auth/register", {
        method: "POST",
        body: payload,
      });
      setUser(data.user);
      router.replace("/dashboard");
    } catch (err) {
      setServerError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-lg border border-stone-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Registracija firme</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">
          Izaberite da li vasa firma uvozi robu ili je nudi.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {serverError && <Alert>{serverError}</Alert>}

          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ["IMPORTER", "Uvoznik", "Trazim robu i pravim kontejnere"],
                ["SUPPLIER", "Dobavljac", "Nudim proizvode uvoznicima"],
              ] as const
            ).map(([value, title, desc]) => (
              <button
                type="button"
                key={value}
                onClick={() => update("role", value)}
                className={`rounded-lg border-2 p-4 text-left transition ${
                  form.role === value
                    ? "border-brand-500 bg-brand-50"
                    : "border-stone-200 hover:border-stone-300"
                }`}
              >
                <p className="font-bold text-slate-800">{title}</p>
                <p className="text-xs text-slate-500">{desc}</p>
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Naziv firme"
              name="companyName"
              value={form.companyName}
              error={errors.companyName}
              onChange={(e) => update("companyName", e.target.value)}
            />
            <Input
              label="Drzava"
              name="country"
              value={form.country}
              error={errors.country}
              onChange={(e) => update("country", e.target.value)}
            />
          </div>

          <Input
            label="Adresa"
            name="address"
            value={form.address}
            error={errors.address}
            placeholder="Ulica i broj, grad"
            onChange={(e) => update("address", e.target.value)}
          />

          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            error={errors.email}
            onChange={(e) => update("email", e.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Lozinka"
              name="password"
              type="password"
              value={form.password}
              error={errors.password}
              onChange={(e) => update("password", e.target.value)}
            />
            <Input
              label="Ponovi lozinku"
              name="confirm"
              type="password"
              value={form.confirm}
              error={errors.confirm}
              onChange={(e) => update("confirm", e.target.value)}
            />
          </div>

          <Button type="submit" loading={submitting} className="w-full">
            Napravi nalog
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Vec imate nalog?{" "}
          <Link href="/login" className="font-semibold text-brand-700 hover:underline">
            Prijavite se
          </Link>
        </p>
      </div>
    </main>
  );
}
