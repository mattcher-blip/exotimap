import Link from "next/link";
import { LeafMark } from "@/components/LeafMark";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-forest">
          <LeafMark className="h-7 w-7 shrink-0" />
          <span className="font-serif text-xl tracking-tight">exotimap</span>
        </Link>
        <nav aria-label="Hauptnavigation">
          <Link
            href="/kladogramm"
            className="text-sm font-semibold text-forest transition-colors hover:text-leaf"
          >
            Kladogramm
          </Link>
        </nav>
      </div>
    </header>
  );
}
