"use client";

import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";

export function HomeView() {
  const { locale, t } = usePrefs();
  const tiles = [
    {
      href: "/kladogramm",
      external: false,
      image: "/tiles/tile-cladogram.jpg",
      blend: "/Kladogramm-Ansicht.jpg",
      lead: t.home.tiles.cladogramLead,
      accent: t.home.tiles.cladogramAccent,
      accentClass: "text-forest",
      text: t.home.tiles.cladogramText,
      cta: true,
    },
    // Temporarily hidden until image pool & advanced mode are finalized
    /* Fruit Memory — Einstieg ausgeblendet, Route/Komponenten bleiben im Projekt
    {
      href: "/memory",
      external: false,
      image: "/tiles/tile-cladogram.jpg",
      lead: t.home.tiles.memoryLead,
      accent: t.home.tiles.memoryAccent,
      accentClass: "text-gold",
      text: t.home.tiles.memoryText,
      cta: true,
    },
    */
    /* BotanikLexikon — ausgeblendet, Fokus bleibt auf dem Kladogramm
    {
      href: "/lexikon",
      external: false,
      image: "/tiles/tile-lexicon-botany.jpg",
      lead: t.home.tiles.lexiconLead,
      accent: t.home.tiles.lexiconAccent,
      accentClass: "text-forest",
      text: t.home.tiles.lexiconText,
    },
    */
    /* Klima & Garten-Check — ausgeblendet, Dateien bleiben im Projekt
    {
      href: "/garten-check",
      external: false,
      image: "/tiles/tile-garden.jpg",
      lead: t.home.tiles.gardenLead,
      accent: t.home.tiles.gardenAccent,
      accentClass: "text-forest",
      text: t.home.tiles.gardenText,
    },
    */
    /* Spotter-Entdecker — ausgeblendet, Dateien bleiben im Projekt
    {
      href: "/spotter-entdecker",
      external: false,
      image: "/tiles/tile-spotter.jpg",
      lead: t.home.tiles.spotterLead,
      accent: t.home.tiles.spotterAccent,
      accentClass: "text-leaf",
      text: t.home.tiles.spotterText,
    },
    */
  ];

  const solo = tiles.length === 1;

  return (
    <PageShell fit>
      <section
        className={`mx-auto flex w-full min-w-0 flex-1 flex-col overflow-x-hidden px-4 py-4 sm:px-6 sm:py-5 md:min-h-0 md:py-3 ${
          solo ? "max-w-6xl xl:max-w-7xl" : "max-w-6xl"
        }`}
        aria-labelledby="start"
      >
        <h1
          id="start"
          className={`max-w-2xl leading-tight font-semibold tracking-tight text-balance text-ink ${
            solo
              ? "text-2xl sm:text-3xl md:text-2xl lg:text-3xl"
              : "text-2xl sm:text-3xl md:text-2xl"
          }`}
        >
          {t.home.headline}
        </h1>
        <ul
          className={`mt-4 grid w-full min-w-0 flex-1 gap-3.5 sm:mt-5 sm:gap-4 md:mt-3 md:min-h-0 ${
            solo ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
          }`}
        >
          {tiles.map((tile) => {
            const body = (
              <>
                <img
                  src={tile.image}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                {"blend" in tile && tile.blend ? (
                  <img
                    src={tile.blend}
                    alt=""
                    className={`absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03] ${
                      solo
                        ? "object-[72%_center] md:object-[68%_center] lg:object-[62%_center] xl:object-[58%_center]"
                        : "object-[78%_center]"
                    }`}
                    style={{
                      maskImage: solo
                        ? "linear-gradient(90deg, transparent 0%, transparent 10%, rgba(0,0,0,0.22) 28%, rgba(0,0,0,0.7) 44%, #000 58%, #000 100%)"
                        : "linear-gradient(90deg, transparent 0%, transparent 16%, rgba(0,0,0,0.28) 34%, rgba(0,0,0,0.72) 48%, #000 62%, #000 100%)",
                      WebkitMaskImage: solo
                        ? "linear-gradient(90deg, transparent 0%, transparent 10%, rgba(0,0,0,0.22) 28%, rgba(0,0,0,0.7) 44%, #000 58%, #000 100%)"
                        : "linear-gradient(90deg, transparent 0%, transparent 16%, rgba(0,0,0,0.28) 34%, rgba(0,0,0,0.72) 48%, #000 62%, #000 100%)",
                    }}
                  />
                ) : null}
                <span
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,11,9,0.9)_0%,rgba(7,11,9,0.55)_32%,transparent_64%)]"
                  style={{
                    maskImage: solo
                      ? "linear-gradient(90deg, #000 0%, #000 34%, transparent 58%)"
                      : "linear-gradient(90deg, #000 0%, #000 28%, transparent 52%)",
                    WebkitMaskImage: solo
                      ? "linear-gradient(90deg, #000 0%, #000 34%, transparent 58%)"
                      : "linear-gradient(90deg, #000 0%, #000 28%, transparent 52%)",
                  }}
                  aria-hidden="true"
                />
                <span
                  className={`relative z-10 max-w-[18rem] drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)] sm:max-w-sm md:max-w-md ${
                    solo ? "lg:max-w-xl" : ""
                  }`}
                >
                  <h2
                    className={`leading-tight tracking-tight text-white ${
                      solo
                        ? "text-base sm:text-lg md:text-xl lg:text-2xl"
                        : "text-sm sm:text-base"
                    }`}
                  >
                    <span className="font-light text-white/90">{tile.lead}</span>
                    <span className={`font-bold ${tile.accentClass}`}>{tile.accent}</span>
                  </h2>
                  <p
                    className={`mt-1 leading-snug text-white/80 ${
                      solo
                        ? "line-clamp-3 text-xs sm:text-sm md:mt-2 md:line-clamp-3 md:text-sm lg:text-base"
                        : "line-clamp-2 text-xs"
                    }`}
                  >
                    {tile.text}
                  </p>
                </span>
                {"cta" in tile && tile.cta ? (
                  <span
                    className={`absolute z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-forest px-5 text-sm font-semibold text-paper shadow-[0_12px_28px_-10px_rgba(0,0,0,0.75)] transition-colors group-hover:bg-forest-mid ${
                      solo
                        ? "right-4 bottom-4 sm:right-6 sm:bottom-6 md:right-7 md:bottom-7 lg:min-h-12 lg:px-6 lg:text-base"
                        : "right-4 bottom-4 sm:right-5 sm:bottom-5"
                    }`}
                  >
                    {tile.href === "/memory" ? t.home.tiles.memoryAccent : t.home.open}
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                ) : null}
              </>
            );
            const className = solo
              ? "group relative flex h-full min-h-[240px] w-full min-w-0 max-w-full items-start overflow-hidden rounded-3xl border border-white/10 p-4 shadow-[0_22px_48px_-30px_rgba(0,0,0,0.75)] sm:min-h-[300px] sm:p-5 md:min-h-0 md:p-6 lg:p-7"
              : "group relative flex h-full min-h-[220px] w-full min-w-0 max-w-full items-start overflow-hidden rounded-3xl border border-white/10 p-3 shadow-[0_22px_48px_-30px_rgba(0,0,0,0.75)] sm:p-4";
            return (
              <li
                key={tile.lead + tile.accent}
                className={`min-w-0 overflow-hidden md:h-full md:min-h-0 ${
                  solo ? "w-full" : ""
                }`}
              >
                {tile.href ? (
                  <Link
                    href={tile.href}
                    className={className}
                    {...(tile.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  >
                    {body}
                  </Link>
                ) : (
                  <article aria-disabled="true" className={`${className} cursor-default`}>
                    {body}
                  </article>
                )}
              </li>
            );
          })}
        </ul>

        <Link
          href={`/memory?lang=${locale}`}
          className="group relative mt-3 flex w-full min-w-0 shrink-0 items-center justify-between gap-3 overflow-hidden rounded-none border border-line/80 px-4 py-3.5 shadow-[0_14px_32px_-24px_rgba(0,0,0,0.75)] transition hover:border-gold/45 sm:mt-3.5 sm:px-5 sm:py-4 md:mt-3"
        >
          <span
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,#101914_0%,#15241c_42%,#1a2c22_100%)]"
            aria-hidden="true"
          />
          <span className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {(
              [
                { src: "/grafting/apple.jpg", className: "right-[7%] top-1/2 h-16 w-12 -translate-y-[58%] -rotate-[14deg] sm:h-[4.75rem] sm:w-14 md:h-20 md:w-[3.75rem]" },
                { src: "/grafting/mango.jpg", className: "right-[18%] top-1/2 h-[4.25rem] w-[3.15rem] -translate-y-[42%] rotate-[8deg] sm:h-[5rem] sm:w-[3.7rem] md:h-[5.5rem] md:w-16" },
                { src: "/grafting/kiwi-2.jpg", className: "right-[30%] top-1/2 hidden h-16 w-12 -translate-y-[62%] -rotate-[6deg] sm:block sm:h-[4.5rem] sm:w-[3.35rem] md:h-[5.1rem] md:w-[3.85rem]" },
                { src: "/tiles/tile-soon.jpg", className: "right-[41%] top-1/2 hidden h-14 w-10 -translate-y-[48%] rotate-[16deg] md:block md:h-[4.6rem] md:w-[3.4rem]" },
              ] as const
            ).map((card) => (
              <span
                key={card.src}
                className={`absolute overflow-hidden rounded-[0.35rem] border border-gold/35 bg-[#14201a] shadow-[0_10px_22px_-14px_rgba(0,0,0,0.9)] ${card.className}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={card.src} alt="" className="h-full w-full object-cover opacity-90" />
                <span className="absolute inset-0 bg-[linear-gradient(160deg,rgba(12,20,16,0.15)_0%,rgba(12,20,16,0.45)_100%)]" />
              </span>
            ))}
            <span className="absolute right-[2%] top-1/2 hidden h-14 w-10 -translate-y-1/2 rotate-[22deg] border border-gold/30 bg-[linear-gradient(160deg,#1c2a23_0%,#14201a_100%)] shadow-[0_10px_22px_-14px_rgba(0,0,0,0.9)] lg:block">
              <span className="absolute inset-0 grid place-items-center text-sm text-gold/70">♣</span>
            </span>
            <span className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,16,13,0.94)_0%,rgba(10,16,13,0.82)_38%,rgba(10,16,13,0.42)_62%,rgba(10,16,13,0.55)_100%)]" />
          </span>

          <span className="relative z-10 min-w-0">
            <span className="block text-[10px] font-semibold tracking-[0.16em] text-gold uppercase sm:text-[11px]">
              {t.home.tiles.memoryLead}
              {t.home.tiles.memoryAccent}
            </span>
            <span className="mt-0.5 block text-sm font-semibold leading-snug text-ink sm:text-[0.95rem] md:truncate">
              {t.home.tiles.memoryBanner}
            </span>
          </span>
          <span className="relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-none border border-forest/40 bg-forest px-3 py-1.5 text-xs font-semibold text-paper transition-colors group-hover:bg-forest-mid sm:px-3.5">
            {t.home.tiles.memoryPlay}
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </Link>
      </section>
    </PageShell>
  );
}
