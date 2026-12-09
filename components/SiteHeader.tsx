"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { LeafMark } from "@/components/LeafMark";
import { LocaleControls, usePrefs } from "@/components/Preferences";

export function SiteHeader({ search, compact = false }: { search?: ReactNode; compact?: boolean } = {}) {
  const { locale } = usePrefs();
  const homeHref = `/?lang=${locale}`;

  if (search) {
    return (
      <header className="z-40 w-full min-w-0 max-w-full shrink-0 border-b border-line/80 bg-cream/85 backdrop-blur-md">
        <div className="grid w-full min-w-0 items-center gap-x-2 gap-y-2 px-3 py-2 [grid-template-areas:'brand_lang'_'search_search'] grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-x-3 md:px-6 md:[grid-template-areas:'brand_search_lang']">
          <Link href={homeHref} className="flex min-w-0 items-center gap-2.5 rounded-2xl text-forest [grid-area:brand]">
            <LeafMark className="h-7 w-7 shrink-0 text-leaf" />
            <span className="truncate text-xl font-semibold tracking-tight">exotimap</span>
          </Link>
          <div className="flex min-w-0 justify-end [grid-area:lang]">
            <LocaleControls id="cladogram-lang" compact />
          </div>
          <div className="w-full min-w-0 max-w-full [grid-area:search] md:w-1/2 md:justify-self-center">{search}</div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 w-full max-w-full min-w-0 overflow-x-hidden border-b border-line/80 bg-cream/85 backdrop-blur-md">
      <div
        className={`mx-auto flex w-full max-w-6xl min-w-0 flex-wrap items-center justify-between gap-x-3 px-4 sm:px-6 ${compact ? "min-h-11 gap-y-1 py-1" : "min-h-16 gap-y-2 py-2"}`}
      >
        <Link href={homeHref} className="flex min-w-0 items-center gap-2.5 rounded-2xl text-forest">
          <LeafMark className={`shrink-0 text-leaf ${compact ? "h-6 w-6" : "h-7 w-7"}`} />
          <span className={`truncate font-semibold tracking-tight ${compact ? "text-lg" : "text-xl"}`}>exotimap</span>
        </Link>
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          {/* Temporarily hidden until image pool & advanced mode are finalized */}
          {/* <Link
            href={`/memory?lang=${locale}`}
            className="hidden rounded-full border border-line bg-paper/70 px-3 py-1.5 text-xs font-semibold text-forest transition hover:border-forest sm:inline-flex"
          >
            Fruit Memory
          </Link> */}
          <LocaleControls id="site-lang" dense={compact} />
        </div>
      </div>
    </header>
  );
}
