"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LeafMark } from "@/components/LeafMark";
import { LocaleControls, usePrefs } from "@/components/Preferences";

function ArrowLeft() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        d="M19 12H5M11 6l-6 6 6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SiteHeader({
  search,
  renderTools,
}: {
  search?: ReactNode;
  renderTools?: () => ReactNode;
} = {}) {
  const { t } = usePrefs();
  const pathname = usePathname();
  const onCladogram = pathname === "/kladogramm";
  const onHome = pathname === "/";
  const homeLink = onCladogram ? (
    <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest transition-colors hover:text-leaf">
      <ArrowLeft />
      {t.nav.home}
    </Link>
  ) : (
    <Link href="/kladogramm" className="text-sm font-semibold text-forest transition-colors hover:text-leaf">
      {t.nav.cladogram}
    </Link>
  );

  if (search) {
    const cladogramHome = (
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest transition-colors hover:text-leaf max-sm:min-h-10 max-sm:min-w-7 max-sm:justify-center"
      >
        <ArrowLeft />
        <span className="max-sm:sr-only">{t.nav.home}</span>
      </Link>
    );
    return (
      <header className="z-30 w-full min-w-0 shrink-0 border-b border-line/80 bg-cream/85 backdrop-blur-md">
        <div className="grid w-full min-w-0 items-center gap-x-1 gap-y-1.5 px-1.5 py-2 [grid-template-areas:'brand_brand'_'cluster_zoom'_'search_search'] grid-cols-[minmax(0,1fr)_auto] sm:gap-x-2 sm:gap-y-2 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-3 lg:[grid-template-areas:'brand_search_cluster']">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 text-forest [grid-area:brand]" aria-label={`exotimap, ${t.home.compass}`}>
            <LeafMark className="h-7 w-7 shrink-0 text-leaf" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-xl font-semibold tracking-tight">exotimap</span>
              <span className="block truncate text-xs font-medium tracking-wide text-muted">{t.home.compass}</span>
            </span>
          </Link>
          <div className="flex min-w-0 items-center justify-start gap-1 [grid-area:cluster] sm:gap-2 lg:min-w-max lg:justify-end lg:gap-3">
            <LocaleControls id="cladogram-lang" compact />
            <nav aria-label={t.nav.main} className="shrink-0">
              {cladogramHome}
            </nav>
            <div className="hidden shrink-0 lg:block">{renderTools?.()}</div>
          </div>
          <div className="shrink-0 justify-self-end [grid-area:zoom] lg:hidden">{renderTools?.()}</div>
          <div className="w-full min-w-0 max-w-full [grid-area:search]">{search}</div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 text-forest">
          <LeafMark className="h-7 w-7 shrink-0 text-leaf" />
          <span className="truncate text-xl font-semibold tracking-tight">exotimap</span>
        </Link>
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <LocaleControls id={onCladogram ? "cladogram-lang" : "site-lang"} />
          {onHome ? null : (
            <nav aria-label={t.nav.main} className="shrink-0">
              {homeLink}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
