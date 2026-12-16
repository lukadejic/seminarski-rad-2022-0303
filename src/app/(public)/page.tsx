import { LinkButton } from "@/components/ui/Button";

const features = [
  {
    title: "Za dobavljace",
    text: "Postavite katalog proizvoda sa sifrom, slikom, opisom, dimenzijama pakovanja i cenom. Ponudu vide samo vasi partneri.",
  },
  {
    title: "Za uvoznike",
    text: "Pregledajte ponudu svojih partnera i slozite kontejner u koji roba zaista staje, uz pregled zapremine i vrednosti robe.",
  },
  {
    title: "Za administratore",
    text: "Povezujte uvoznike sa dobavljacima i odredite ko kome vidi ponudu.",
  },
];

const steps = [
  "Dobavljac objavljuje ponudu",
  "Admin povezuje partnere",
  "Uvoznik bira robu",
  "Kontejner spreman za transport",
];

export default function LandingPage() {
  return (
    <main>
      <section className="bg-brand-900 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-cargo-400">
              Uvoz bez tabela i mejlova
            </p>
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">
              Od ponude dobavljaca do punog kontejnera.
            </h1>
            <p className="mt-5 max-w-md text-brand-100">
              UvozHub povezuje firme koje uvoze robu sa njihovim dobavljacima iz inostranstva i
              pomaze im da planiraju svaku posiljku.
            </p>
            <div className="mt-8 flex gap-3">
              <LinkButton href="/register" variant="accent" size="lg">
                Napravi nalog
              </LinkButton>
              <LinkButton
                href="/login"
                variant="ghost"
                size="lg"
                className="text-white hover:bg-white/10"
              >
                Vec imam nalog
              </LinkButton>
            </div>
          </div>

          {/* stilizovan kontejner */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="rounded-md border-4 border-cargo-600 bg-cargo-500 p-3 shadow-2xl">
              <div className="grid grid-cols-8 gap-1.5">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-10 rounded-sm ${i < 17 ? "bg-cargo-600/70" : "bg-cargo-400/50"}`}
                  />
                ))}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-brand-100">
              <span>Popunjenost 71%</span>
              <span>23,6 / 33,1 m³</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-lg border border-stone-200 bg-white p-6">
              <h3 className="font-bold text-brand-800">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>

        <ol className="mt-14 grid gap-4 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-100 font-bold text-brand-700">
                {i + 1}
              </span>
              <span className="text-sm font-medium text-slate-700">{s}</span>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
