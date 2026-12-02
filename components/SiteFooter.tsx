import Link from "next/link";
import { Placeholder } from "@/components/Placeholder";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <p className="font-serif text-lg text-forest">exotimap</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Informationsangebot der Exoteninsel Simone Thomas.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            <Placeholder>
              Straße und Hausnummer, Postleitzahl und Ort, Telefon, E-Mail der
              Exoteninsel Simone Thomas
            </Placeholder>
          </p>
        </div>
        <nav aria-label="Rechtliches" className="flex gap-6 text-sm font-semibold">
          <Link href="/impressum" className="text-forest underline-offset-4 hover:underline">
            Impressum
          </Link>
          <Link href="/datenschutz" className="text-forest underline-offset-4 hover:underline">
            Datenschutz
          </Link>
        </nav>
      </div>
    </footer>
  );
}
