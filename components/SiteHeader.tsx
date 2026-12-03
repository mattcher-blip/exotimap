"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { LeafMark } from "@/components/LeafMark";
import { LocaleControls, usePrefs } from "@/components/Preferences";

export function SiteHeader({ search }: { search?: ReactNode } = {}) {
  const { locale, t } = usePrefs();
  const homeHref = `/?lang=${locale}`;

  if (search) {
    return (
      <header className="z-40 w-full min-w-0 shrink-0 border-b border-line/80 bg-cream/85 backdrop-blur-md">
        <div className="grid w-full min-w-0 items-center gap-x-2 gap-y-2 px-3 py-2 [grid-template-areas:'brand_lang'_'search_search'] grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-x-3 md:px-6 md:[grid-template-areas:'brand_search_lang']">
          <Link href={homeHref} className="flex min-w-0 items-center gap-2.5 rounded-2xl text-forest [grid-area:brand]">
            <LeafMark className="h-7 w-7 shrink-0 text-leaf" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-xl font-semibold tracking-tight">exotimap</span>
              <span className="block truncate text-xs font-medium tracking-wide text-muted">{t.home.compass}</span>
            </span>
          </Link>
          <div className="flex min-w-0 justify-end [grid-area:lang]">
            <LocaleControls id="cladogram-lang" compact />
          </div>
          <div className="w-full min-w-0 max-w-full [grid-area:search]">{search}</div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-6">
        <Link href={homeHref} className="flex min-w-0 items-center gap-2.5 rounded-2xl text-forest">
          <LeafMark className="h-7 w-7 shrink-0 text-leaf" />
          <span className="truncate text-xl font-semibold tracking-tight">exotimap</span>
        </Link>
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <LocaleControls id="site-lang" />
        </div>
      </div>
    </header>
  );
}
