import Link from "next/link";
import { BranchIcon, KinshipIcon, OriginIcon } from "@/components/CardIcons";
import { HeroArt } from "@/components/HeroArt";
import { PageShell } from "@/components/PageShell";

const cards = [
  {
    title: "Ursprung bei den Landpflanzen",
    text: "Die Basis unten sind die Landpflanzen. Von diesem gemeinsamen Ursprung führen die Linien nach oben, in Richtung der Gegenwart.",
    icon: OriginIcon,
  },
  {
    title: "Verzweigungen entdecken",
    text: "Jede Gabelung trennt zwei Linien mit einem gemeinsamen Vorfahren. Zoomen Sie hinein, um aus großen Gruppen Familien und Gattungen zu lesen.",
    icon: BranchIcon,
  },
  {
    title: "Verwandtschaften verstehen",
    text: "Je enger zwei Zweige an einer gemeinsamen Gabelung sitzen, desto näher sind sie verwandt. In den Myrtengewächsen liegen Eugenia, Plinia, Myrciaria, Psidium, Campomanesia und Syzygium nebeneinander.",
    icon: KinshipIcon,
  },
];

export default function HomePage() {
  return (
    <PageShell>
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(280px,0.9fr)] lg:gap-16 lg:py-28">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-leaf uppercase">
            Landpflanzen · Myrtaceae · Zeit
          </p>
          <h1 className="mt-4 max-w-xl font-serif text-4xl leading-[1.12] text-forest text-balance sm:text-5xl lg:text-6xl">
            Vom ersten Landgang bis zur Familie der Myrtengewächse (Myrtaceae).
          </h1>
          <div className="mt-6 max-w-xl space-y-4 text-lg leading-relaxed text-ink text-pretty">
            <p>
              Eine Klade ist eine Abstammungsgemeinschaft: ein Vorfahre und alle Lebewesen, die aus ihm
              hervorgegangen sind. Im Kladogramm sitzt dieser Vorfahre an einer Verzweigung. Alles, was darüber
              liegt, gehört zusammen.
            </p>
            <p>
              Die Ansicht beginnt bei den Landpflanzen und steigt bis in die Myrtengewächse. Dort liegen unter
              anderem <em>Eugenia</em>, <em>Plinia</em>, <em>Myrciaria</em>, <em>Psidium</em>, <em>Campomanesia</em>{" "}
              und <em>Syzygium</em>. Ziehen Sie die Fläche, um sie zu verschieben. Mit dem Mausrad, zwei Fingern
              oder den Tasten + und − zoomen Sie hinein und wieder heraus.
            </p>
          </div>
          <div className="mt-8">
            <Link
              href="/kladogramm"
              className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-forest px-8 text-base font-semibold text-paper shadow-[0_16px_36px_-18px_rgba(26,60,48,0.85)] transition-colors hover:bg-forest-mid sm:w-auto"
            >
              Kladogramm öffnen
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>
        </div>
        <HeroArt />
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-6 sm:pb-28" aria-labelledby="erklaerung">
        <div className="max-w-2xl">
          <h2 id="erklaerung" className="font-serif text-3xl text-forest sm:text-4xl">
            Drei Schritte in die Darstellung
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Das Kladogramm ist ein Ausschnitt zum Lernen, keine vollständige Systematik. Die Zeitachse läuft von
            unten, der Basis, nach oben in die Gegenwart.
          </p>
        </div>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <li key={card.title} className="rounded-3xl border border-line bg-paper px-6 py-7">
                <div className="flex items-center justify-between">
                  <Icon />
                  <span className="font-serif text-sm text-gold">0{index + 1}</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl leading-snug text-forest">{card.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink">{card.text}</p>
              </li>
            );
          })}
        </ol>
      </section>
    </PageShell>
  );
}
