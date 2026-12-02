import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { Placeholder } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: "Impressum",
  description: "Impressum der Exoteninsel Simone Thomas mit gekennzeichneten Platzhaltern.",
};

export default function ImpressumPage() {
  return (
    <PageShell>
      <article className="mx-auto w-full max-w-2xl px-5 py-16 sm:px-6 sm:py-24">
        <p className="text-xs font-semibold tracking-[0.16em] text-leaf uppercase">Rechtliches</p>
        <h1 className="mt-3 font-serif text-4xl text-forest sm:text-5xl">Impressum</h1>
        <p className="mt-6 rounded-2xl border border-gold/30 bg-gold-soft px-4 py-3 text-sm leading-relaxed text-ink">
          Diese Seite enthält Platzhalter. Vor einer Veröffentlichung sind sie durch die vollständigen
          Pflichtangaben der Exoteninsel Simone Thomas zu ersetzen.
        </p>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">Angaben gemäß § 5 DDG</h2>
          <p>Exoteninsel Simone Thomas</p>
          <p>
            <Placeholder>Straße und Hausnummer</Placeholder>
          </p>
          <p>
            <Placeholder>Postleitzahl und Ort</Placeholder>
          </p>
          <p>
            <Placeholder>Land</Placeholder>
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">Kontakt</h2>
          <p>
            Telefon: <Placeholder>Telefonnummer</Placeholder>
          </p>
          <p>
            E-Mail: <Placeholder>E-Mail-Adresse</Placeholder>
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">Verantwortlich für den Inhalt</h2>
          <p>
            Simone Thomas, Exoteninsel
            <br />
            <Placeholder>Anschrift wie oben, vollständig eintragen</Placeholder>
          </p>
        </section>
      </article>
    </PageShell>
  );
}
