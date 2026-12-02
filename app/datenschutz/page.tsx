import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { Placeholder } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: "Datenschutz",
  description: "Datenschutzhinweise der Exoteninsel Simone Thomas mit gekennzeichneten Platzhaltern.",
};

export default function DatenschutzPage() {
  return (
    <PageShell>
      <article className="mx-auto w-full max-w-2xl px-5 py-16 sm:px-6 sm:py-24">
        <p className="text-xs font-semibold tracking-[0.16em] text-leaf uppercase">Rechtliches</p>
        <h1 className="mt-3 font-serif text-4xl text-forest sm:text-5xl">Datenschutz</h1>
        <p className="mt-6 rounded-2xl border border-gold/30 bg-gold-soft px-4 py-3 text-sm leading-relaxed text-ink">
          Entwurf mit Platzhaltern für die Exoteninsel Simone Thomas. Der Text ist keine Rechtsberatung und vor
          der Veröffentlichung zu prüfen und zu ergänzen.
        </p>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">Verantwortliche Stelle</h2>
          <p>
            Exoteninsel Simone Thomas
            <br />
            <Placeholder>Straße und Hausnummer, Postleitzahl und Ort</Placeholder>
            <br />
            E-Mail: <Placeholder>E-Mail-Adresse</Placeholder>
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">Aufruf dieser Website</h2>
          <p>
            Diese Seiten sind ein statisches Informationsangebot. Es gibt kein Nutzerkonto, kein Formular und
            keine eingebundenen Analyse- oder Werbedienste. Beim Aufruf verarbeitet der Server des Hostings die
            üblichen Verbindungsdaten, die technisch nötig sind, um die Seite auszuliefern, etwa IP-Adresse,
            Zeitpunkt und die aufgerufene Adresse.
          </p>
          <p>
            Hosting-Anbieter: <Placeholder>Name und Anschrift des Hosting-Anbieters</Placeholder>
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">Cookies und lokale Speicherung</h2>
          <p>
            Die Seite setzt keine Tracking-Cookies und speichert im Browser keine Profile. Technisch
            erforderliche Daten eines Hostings oder einer späteren Erweiterung sind hier nachzutragen:{" "}
            <Placeholder>falls später Cookies oder lokale Speicher genutzt werden, Zweck und Dauer ergänzen</Placeholder>
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">Ihre Rechte</h2>
          <p>
            Soweit personenbezogene Daten verarbeitet werden, bestehen die Rechte nach der DSGVO, insbesondere
            auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch, sowie das
            Beschwerderecht bei einer Aufsichtsbehörde. Anfragen an:{" "}
            <Placeholder>E-Mail-Adresse der Exoteninsel Simone Thomas</Placeholder>
          </p>
        </section>
      </article>
    </PageShell>
  );
}
