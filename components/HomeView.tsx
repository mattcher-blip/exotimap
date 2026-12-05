"use client";

import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";

export function HomeView() {
  const { t } = usePrefs();
  const tiles = [
    {
      href: "/kladogramm",
      external: false,
      image: "/tiles/tile-cladogram.jpg",
      lead: t.home.tiles.cladogramLead,
      accent: t.home.tiles.cladogramAccent,
      accentClass: "text-forest",
      text: t.home.tiles.cladogramText,
    },
    {
      href: "/lexikon",
      external: false,
      image: "/tiles/tile-lexicon.jpg",
      lead: t.home.tiles.lexiconLead,
      accent: t.home.tiles.lexiconAccent,
      accentClass: "text-forest",
      text: t.home.tiles.lexiconText,
    },
    {
      href: "/veredeln",
      external: false,
      image: "/grafting/whip.jpg",
      lead: t.home.tiles.graftLead,
      accent: t.home.tiles.graftAccent,
      accentClass: "text-forest",
      text: t.home.tiles.graftText,
    },
    {
      href: "",
      external: false,
      soon: true,
      image: "/tiles/tile-floraspotter.jpg",
      lead: t.home.tiles.sisterLead,
      accent: t.home.tiles.sisterAccent,
      accentClass: "text-leaf",
      text: t.home.tiles.sisterText,
    },
  ];

  return (
    <PageShell fit>
      <section
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col overflow-x-hidden px-4 py-4 sm:px-6 sm:py-5 md:min-h-0 md:py-3"
        aria-labelledby="start"
      >
        <h1 id="start" className="max-w-xl text-2xl leading-tight font-semibold tracking-tight text-balance text-ink sm:text-3xl md:text-2xl">
          {t.home.headline}
        </h1>
        <ul className="mt-4 grid w-full min-w-0 flex-1 grid-cols-2 grid-rows-2 gap-3.5 sm:mt-5 sm:gap-4 md:mt-3 md:min-h-0">
          {tiles.map((tile) => {
            const body = (
              <>
                <img
                  src={tile.image}
                  alt=""
                  className={`absolute inset-0 h-full w-full object-cover${tile.soon ? "" : " transition duration-700 group-hover:scale-[1.04]"}`}
                />
                <span
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,11,9,0.82)_0%,rgba(7,11,9,0.28)_36%,transparent_62%)]"
                  aria-hidden="true"
                />
                <span className="relative z-10 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
                  <h2 className="text-sm leading-tight tracking-tight text-white sm:text-base">
                    <span className="font-light text-white/90">{tile.lead}</span>
                    <span className={`font-bold ${tile.accentClass}`}>{tile.accent}</span>
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-snug text-white/80">{tile.text}</p>
                </span>
                {tile.soon ? (
                  <span className="pointer-events-none absolute top-1/2 left-1/2 z-20 w-[145%] -translate-x-1/2 -translate-y-1/2 -rotate-12 bg-[var(--chart-street)] py-2 text-center text-sm font-extrabold tracking-[0.18em] text-white uppercase shadow-[0_12px_28px_rgba(0,0,0,0.45)] sm:text-base">
                    {t.home.tiles.comingSoon}
                  </span>
                ) : null}
              </>
            );
            const className =
              "group relative flex h-full min-h-[220px] w-full min-w-0 max-w-full items-start overflow-hidden rounded-3xl border border-white/10 p-3 shadow-[0_22px_48px_-30px_rgba(0,0,0,0.75)] sm:p-4";
            return (
              <li key={tile.lead + tile.accent} className="min-w-0 overflow-hidden md:h-full md:min-h-0">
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
      </section>
    </PageShell>
  );
}
