import type { ReactNode } from "react";

type Tone = "green" | "amber" | "slate" | "red" | "blue" | "teal";

const tones: Record<Tone, string> = {
  green: "bg-emerald-100 text-emerald-800",
  amber: "bg-amber-100 text-amber-800",
  slate: "bg-slate-200 text-slate-700",
  red: "bg-red-100 text-red-700",
  blue: "bg-sky-100 text-sky-800",
  teal: "bg-brand-100 text-brand-800",
};

export default function Badge({ tone = "slate", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
