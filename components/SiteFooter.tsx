"use client";

import Link from "next/link";
import { usePrefs } from "@/components/Preferences";

export function SiteFooter() {
  const { t } = usePrefs();
  return (
    <footer className="mt-auto">
      <div className="mx-auto flex max-w-6xl justify-end px-4 py-2 sm:px-6">
        <nav aria-label={t.nav.legal} className="flex gap-3 text-xs text-muted/75">
          <Link href="/impressum" className="hover:text-muted">
            {t.nav.impressum}
          </Link>
          <Link href="/datenschutz" className="hover:text-muted">
            {t.nav.privacy}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
