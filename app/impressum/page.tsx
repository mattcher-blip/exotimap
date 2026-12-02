import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Impressum",
  description:
    "Impressum gemäß § 5 DDG für exotimap.com, betrieben von Exoteninsel (Simone Thomas, Wilsdruff).",
};

export default function ImpressumPage() {
  return (
    <PageShell>
      <article className="mx-auto w-full max-w-2xl px-5 py-16 sm:px-6 sm:py-24">
        <p className="text-xs font-semibold tracking-[0.16em] text-leaf uppercase">Rechtliches</p>
        <h1 className="mt-3 font-serif text-4xl text-forest sm:text-5xl">Impressum</h1>
        <p className="mt-6 text-base leading-relaxed text-ink">
          Informationspflichten gemäß <strong>§ 5 Digitale-Dienste-Gesetz (DDG)</strong> für den
          digitalen Dienst <strong>exotimap</strong> (exotimap.com).
        </p>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">Dienstanbieter</h2>
          <p>
            <strong>Name / Firma:</strong>
            <br />
            Exoteninsel
          </p>
          <p>
            <strong>Vertretungsberechtigte Person:</strong>
            <br />
            Frau Simone Thomas
          </p>
          <p>
            <strong>Vollständige Anschrift (kein Postfach):</strong>
            <br />
            Rosenstr. 15
            <br />
            01723 Wilsdruff
            <br />
            Germany
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">Kontaktdaten</h2>
          <p>
            E-Mail:{" "}
            <a className="text-forest underline-offset-4 hover:underline" href="mailto:post@exoteninsel.com">
              post@exoteninsel.com
            </a>
            <br />
            E-Mail:{" "}
            <a className="text-forest underline-offset-4 hover:underline" href="mailto:info@exoteninsel.com">
              info@exoteninsel.com
            </a>
            <br />
            Telefon: Bitte kontaktieren Sie uns zunächst per E-Mail; wir melden uns zeitnah zurück und
            nennen auf Wunsch eine Telefonnummer für die unmittelbare Kommunikation.
            <br />
            Website:{" "}
            <a
              className="text-forest underline-offset-4 hover:underline"
              href="https://www.exoteninsel.com"
            >
              https://www.exoteninsel.com
            </a>
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">Umsatzsteuer-Identifikationsnummer</h2>
          <p>
            Steuernummer: 210/299/31868
            <br />
            Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz (UStG):{" "}
            <strong>DE355374089</strong>
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">
            Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV
          </h2>
          <p>
            Frau Simone Thomas
            <br />
            Rosenstr. 15, 01723 Wilsdruff, Germany
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">EU-Streitbeilegung / Verbraucherstreitbeilegung</h2>
          <p>
            Die europäische Plattform zur Online-Streitbeilegung wurde zum 20. Juli 2025 eingestellt.
            Unsere E-Mail-Adresse finden Sie oben im Impressum.
          </p>
          <p>
            Wir sind bereit, an einem außergerichtlichen Schlichtungsverfahren teilzunehmen. Zuständige
            Verbraucherschlichtungsstelle: Universalschlichtungsstelle des Bundes, Straßburger Straße 8,
            77694 Kehl am Rhein,{" "}
            <a
              className="text-forest underline-offset-4 hover:underline"
              href="https://www.verbraucher-schlichter.de"
            >
              www.verbraucher-schlichter.de
            </a>
            .
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">Haftung für Inhalte</h2>
          <p>
            Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den
            allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 DDG sind wir als Diensteanbieter jedoch
            nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach
            Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen. Verpflichtungen zur
            Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben
            hiervon unberührt.
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">Haftung für Links</h2>
          <p>
            Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss
            haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte
            der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber verantwortlich.
          </p>
        </section>

        <p className="mt-12 text-sm text-muted">Stand: Dezember 2026 · Exoteninsel / exotimap</p>
      </article>
    </PageShell>
  );
}
