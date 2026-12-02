import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Datenschutz",
  description:
    "Datenschutzerklärung für exotimap.com: Verantwortliche Exoteninsel (Simone Thomas) und Hosting bei Vercel.",
};

export default function DatenschutzPage() {
  return (
    <PageShell>
      <article className="mx-auto w-full max-w-2xl px-5 py-16 sm:px-6 sm:py-24">
        <p className="text-xs font-semibold tracking-[0.16em] text-leaf uppercase">Rechtliches</p>
        <h1 className="mt-3 font-serif text-4xl text-forest sm:text-5xl">Datenschutz</h1>
        <p className="mt-6 text-base leading-relaxed text-ink">
          Der Schutz Ihrer personenbezogenen Daten ist uns wichtig. Mit dieser Datenschutzerklärung
          informieren wir Sie gemäß Art. 13 und 14 DSGVO über die Verarbeitung personenbezogener Daten bei
          Nutzung der Website <strong>exotimap.com</strong>.
        </p>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">1. Verantwortlicher</h2>
          <p>
            Exoteninsel
            <br />
            Frau Simone Thomas
            <br />
            Rosenstr. 15
            <br />
            01723 Wilsdruff
            <br />
            Germany
          </p>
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
          <p>
            Steuernummer: 210/299/31868
            <br />
            Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz (UStG):{" "}
            <strong>DE355374089</strong>
          </p>
          <p>
            Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV: Frau Simone Thomas, Rosenstr. 15, 01723
            Wilsdruff, Germany.
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">2. Welche Daten wir verarbeiten</h2>
          <p>
            exotimap.com ist ein statisches Informationsangebot mit einem im Browser dargestellten
            Kladogramm. Es gibt kein Nutzerkonto, keine Anmeldung, kein Formular, keine eigene Datenbank
            mit Besucherdaten, keine Zahlungs- oder Abo-Funktion, keinen KI-Bildscanner, keine
            Standortabfrage und keine App-Store-Analyse.
          </p>
          <p>Beim Aufruf der Seiten können technisch notwendige Verbindungsdaten anfallen:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>IP-Adresse,</li>
            <li>Datum und Uhrzeit des Abrufs,</li>
            <li>aufgerufene Adresse (URL),</li>
            <li>Browsertyp und Betriebssystem (User-Agent),</li>
            <li>Referrer, soweit der Browser ihn übermittelt.</li>
          </ul>
          <p>
            Die Website setzt keine Tracking-Cookies und legt im Browser kein Profil und keinen lokalen
            Speicher (localStorage) an.
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">3. Zwecke und Rechtsgrundlagen</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Bereitstellung der aufgerufenen Seite und Auslieferung der Inhalte: Art. 6 Abs. 1 lit. f
              DSGVO (berechtigtes Interesse an einem erreichbaren Informationsangebot).
            </li>
            <li>
              Betriebssicherheit, Fehleranalyse und Missbrauchsprävention anhand von Server-Logfiles:
              Art. 6 Abs. 1 lit. f DSGVO.
            </li>
          </ul>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">4. Server-Logfiles und Hosting (Vercel)</h2>
          <p>
            Die Website <strong>exotimap.com</strong> wird bei <strong>Vercel Inc.</strong> (USA/EU-Regionen
            je nach Konfiguration) gehostet. Dabei können Zugriffsdaten (z. B. IP-Adresse, Zeitpunkt,
            aufgerufene URL, User-Agent) in Server-Logfiles verarbeitet werden. Die Verarbeitung erfolgt auf
            Grundlage von Art. 6 Abs. 1 lit. f DSGVO (sicherer und effizienter Betrieb). Mit Vercel besteht
            eine Auftragsverarbeitungsbeziehung; bei Übermittlungen in Drittländer stützen wir uns auf
            geeignete Garantien (insbesondere Standardvertragsklauseln gemäß Art. 46 DSGVO). Weitere
            Informationen:{" "}
            <a
              className="text-forest underline-offset-4 hover:underline"
              href="https://vercel.com/legal/privacy-policy"
            >
              vercel.com/legal/privacy-policy
            </a>
            .
          </p>
          <p>
            Eine Weitergabe dieser Logfiles zu Werbezwecken oder an Analyse-Dienste von App-Stores erfolgt
            nicht. Es werden keine Konten, Zahlungsdaten, Standortdaten oder hochgeladenen Bilder
            verarbeitet, weil exotimap.com diese Funktionen nicht anbietet.
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">5. Speicherdauer</h2>
          <p>
            Server-Logfiles werden nur so lange gespeichert, wie es für den sicheren Betrieb, die
            Fehleranalyse und die Abwehr von Missbrauch erforderlich ist, und anschließend gelöscht oder
            anonymisiert, sofern keine längere gesetzliche Pflicht entgegensteht. Da keine Nutzerkonten
            geführt werden, fallen darüber hinaus keine Kontodaten an, die wir löschen könnten.
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">6. Rechte der Betroffenen</h2>
          <p>Sie haben gegenüber dem Verantwortlichen insbesondere folgende Rechte:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Auskunft</strong> (Art. 15 DSGVO) über die Sie betreffenden Daten,
            </li>
            <li>
              <strong>Berichtigung</strong> (Art. 16 DSGVO),
            </li>
            <li>
              <strong>Löschung</strong> (Art. 17 DSGVO),
            </li>
            <li>
              <strong>Einschränkung der Verarbeitung</strong> (Art. 18 DSGVO),
            </li>
            <li>
              <strong>Datenübertragbarkeit</strong> (Art. 20 DSGVO),
            </li>
            <li>
              <strong>Widerspruch</strong> gegen Verarbeitungen auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO
              (Art. 21 DSGVO),
            </li>
            <li>
              <strong>Widerruf</strong> erteilter Einwilligungen mit Wirkung für die Zukunft (Art. 7 Abs. 3
              DSGVO), soweit eine Einwilligung eingeholt wurde.
            </li>
          </ul>
          <p>
            Zur Ausübung Ihrer Rechte genügt eine formlose Nachricht an{" "}
            <a className="text-forest underline-offset-4 hover:underline" href="mailto:post@exoteninsel.com">
              post@exoteninsel.com
            </a>
            .
          </p>
          <p>
            <strong>Beschwerderecht:</strong> Sie können sich bei einer Datenschutz-Aufsichtsbehörde
            beschweren, insbesondere in dem Mitgliedstaat Ihres gewöhnlichen Aufenthalts, Ihres
            Arbeitsplatzes oder des Orts des mutmaßlichen Verstoßes. Für Sachsen ist u. a. der Sächsische
            Datenschutzbeauftragte zuständig (
            <a className="text-forest underline-offset-4 hover:underline" href="https://www.saechsdsb.de">
              www.saechsdsb.de
            </a>
            ).
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="font-serif text-2xl text-forest">7. Stand</h2>
          <p>Dezember 2026 · Exoteninsel / exotimap</p>
        </section>
      </article>
    </PageShell>
  );
}
