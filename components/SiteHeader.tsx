"use client";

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

export function SiteHeader() {
  const { t } = usePrefs();
  const onCladogram = usePathname() === "/kladogramm";
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 text-forest">
          <LeafMark className="h-7 w-7 shrink-0" />
          <span className="truncate font-serif text-xl tracking-tight">exotimap</span>
        </Link>
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <LocaleControls id={onCladogram ? "cladogram-lang" : "site-lang"} />
          <nav aria-label={t.nav.main} className="shrink-0">
            {onCladogram ? (
              <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest transition-colors hover:text-leaf">
                <ArrowLeft />
                {t.nav.home}
              </Link>
            ) : (
              <Link href="/kladogramm" className="text-sm font-semibold text-forest transition-colors hover:text-leaf">
                {t.nav.cladogram}
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
