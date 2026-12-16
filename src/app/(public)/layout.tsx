import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-brand-900"
          >
            <span className="grid h-8 w-8 place-items-center rounded bg-brand-900 text-cargo-400">
              U
            </span>
            Uvoz<span className="text-brand-600">Hub</span>
          </Link>
          <nav className="flex items-center gap-2 text-sm font-semibold">
            <Link href="/login" className="rounded px-3 py-2 text-slate-600 hover:text-brand-700">
              Prijava
            </Link>
            <Link
              href="/register"
              className="rounded bg-brand-600 px-4 py-2 text-white hover:bg-brand-700"
            >
              Registracija
            </Link>
          </nav>
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <footer className="border-t border-stone-200 bg-white py-6 text-center text-xs text-slate-400">
        UvozHub · Internet tehnologije {new Date().getFullYear()}
      </footer>
    </div>
  );
}
