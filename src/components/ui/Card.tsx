import type { ReactNode } from "react";

type CardProps = {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  padded?: boolean;
};

export default function Card({
  title,
  actions,
  children,
  className = "",
  padded = true,
}: CardProps) {
  return (
    <section className={`rounded-lg border border-stone-200 bg-white shadow-sm ${className}`}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-stone-200 px-5 py-3">
          <h2 className="text-sm font-bold text-slate-700">{title}</h2>
          {actions}
        </header>
      )}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  note,
  tone = "brand",
}: {
  label: string;
  value: ReactNode;
  note?: string;
  tone?: "brand" | "cargo" | "slate";
}) {
  const stripe = { brand: "bg-brand-500", cargo: "bg-cargo-500", slate: "bg-slate-500" }[tone];
  return (
    <div className="relative overflow-hidden rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <span className={`absolute inset-y-0 left-0 w-1 ${stripe}`} />
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  );
}
