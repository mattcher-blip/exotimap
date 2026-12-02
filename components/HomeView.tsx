"use client";

import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HomeView() {
  const { t } = usePrefs();
  const tiles = [
    {
      href: "/kladogramm",
      external: false,
      index: "01",
      title: t.home.tiles.cladogramTitle,
      text: t.home.tiles.cladogramText,
    },
    {
      href: "/lexikon",
      external: false,
      index: "02",
      title: t.home.tiles.lexiconTitle,
      text: t.home.tiles.lexiconText,
    },
    {
      href: null,
      external: false,
      index: "03",
      title: t.home.tiles.soonTitle,
      text: t.home.tiles.soonText,
    },
    {
      href: "https://www.floraspotter.com",
      external: true,
      index: "04",
      title: t.home.tiles.sisterTitle,
      text: t.home.tiles.sisterText,
    },
  ];

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16" aria-labelledby="start">
        <p className="text-xs font-semibold tracking-[0.18em] text-leaf uppercase">exotimap</p>
        <h1 id="start" className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-balance text-ink sm:text-4xl">
          {t.home.compass}
        </h1>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5">
          {tiles.map((tile) => {
            const body = (
              <>
                <span className="text-sm font-semibold tracking-tight text-gold">{tile.index}</span>
                <h2 className="mt-4 text-lg leading-snug font-semibold tracking-tight text-ink sm:text-2xl">{tile.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{tile.text}</p>
                {tile.href ? (
                  <span className="mt-6 inline-flex text-leaf">
                    <Arrow />
                  </span>
                ) : null}
              </>
            );
            const className = "surface flex h-full min-h-52 flex-col rounded-3xl p-4 sm:min-h-64 sm:p-7";
            return (
              <li key={tile.index} className="min-w-0">
                {tile.href ? (
                  <Link
                    href={tile.href}
                    className={`${className} transition-colors hover:border-leaf`}
                    {...(tile.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  >
                    {body}
                  </Link>
                ) : (
                  <article className={className}>{body}</article>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </PageShell>
  );
}
