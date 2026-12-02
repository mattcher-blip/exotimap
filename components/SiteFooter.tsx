"use client";

import Link from "next/link";
import { usePrefs } from "@/components/Preferences";

export function SiteFooter() {
  const { t } = usePrefs();
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <p className="font-serif text-lg text-forest">exotimap</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{t.footer.about}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            <a className="underline-offset-4 hover:underline" href="mailto:post@exoteninsel.com">
              post@exoteninsel.com
            </a>
          </p>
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
