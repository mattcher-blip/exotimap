"use client";

import Link from "next/link";
import { usePrefs } from "@/components/Preferences";

export function SiteFooter() {
  const { t } = usePrefs();
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-lg font-semibold tracking-tight text-forest">exotimap</p>
          <p className="text-xs font-medium tracking-wide text-muted">{t.home.compass}</p>
        </div>
        <nav aria-label={t.nav.legal} className="flex gap-6 text-sm font-semibold">
          <Link href="/impressum" className="text-forest underline-offset-4 hover:underline">
            {t.nav.impressum}
          </Link>
          <Link href="/datenschutz" className="text-forest underline-offset-4 hover:underline">
            {t.nav.privacy}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
