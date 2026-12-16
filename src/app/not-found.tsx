import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <p className="text-6xl font-extrabold text-brand-600">404</p>
        <h1 className="mt-2 text-xl font-bold text-slate-800">Stranica nije pronadjena</h1>
        <p className="mt-1 text-sm text-slate-500">Proverite adresu ili se vratite na pocetnu.</p>
        <LinkButton href="/" className="mt-6">
          Pocetna
        </LinkButton>
      </div>
    </main>
  );
}
