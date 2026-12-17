import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { money, num } from "@/lib/format";
import { unitVolumeM3 } from "@/lib/containerCalc";
import type { CatalogOffer } from "@/lib/types";

type Props = {
  offer: CatalogOffer;
  onAddToContainer: () => void;
};

export default function ProductCard({ offer: o, onAddToContainer }: Props) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
      <div className="relative aspect-[4/3] bg-stone-100">
        <img src={o.imageUrl} alt={o.name} className="h-full w-full object-cover" loading="lazy" />
        <span className="absolute left-2 top-2">
          <Badge tone="teal">{o.categoryName}</Badge>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="font-mono text-[11px] text-slate-400">{o.code}</p>
        <h3 className="font-bold leading-snug text-slate-800">{o.name}</h3>
        <p className="mt-0.5 text-xs text-slate-500">
          {o.supplierCompany} · {o.supplierCountry}
        </p>

        {o.description && (
          <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-600">
            {o.description}
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between">
            <span className="text-xl font-extrabold text-brand-800">{money(o.price)}</span>
            <span className="text-right text-[11px] leading-tight text-slate-500">
              {o.width} × {o.height} × {o.depth} cm
              <br />
              {num(unitVolumeM3(o), 3)} m³
            </span>
          </div>
          <Button size="sm" variant="accent" className="mt-3 w-full" onClick={onAddToContainer}>
            Dodaj u kontejner
          </Button>
        </div>
      </div>
    </article>
  );
}
