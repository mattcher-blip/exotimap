"use client";

import Link from "next/link";
import { usePrefs } from "@/components/Preferences";

export function SisterNote({ className = "" }: { className?: string }) {
  const { t } = usePrefs();
  return (
    <p className={`text-sm leading-relaxed text-muted ${className}`}>
      {t.footer.sister}{" "}
      <a
        href="https://www.floraspotter.com"
        className="font-semibold text-leaf underline-offset-4 hover:underline"
        target="_blank"
        rel="noreferrer"
      >
        FloraSpotter
      </a>
    </p>
  );
}

export function SiteFooter() {
  const { t } = usePrefs();
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <p className="text-lg font-semibold tracking-tight text-forest">exotimap</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{t.footer.about}</p>
          <SisterNote className="mt-3" />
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
