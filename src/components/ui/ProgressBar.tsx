type ProgressBarProps = {
  label: string;
  value: number;
  detail?: string;
};

export default function ProgressBar({ label, value, detail }: ProgressBarProps) {
  const pct = Math.min(Math.max(value, 0), 100);
  const color = value > 100 ? "bg-red-500" : value >= 85 ? "bg-cargo-500" : "bg-brand-500";

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-xs">
        <span className="font-semibold text-slate-600">{label}</span>
        <span className={value > 100 ? "font-bold text-red-600" : "text-slate-500"}>
          {detail ? `${detail} · ` : ""}
          {value.toFixed(1)}%
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-stone-200">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
