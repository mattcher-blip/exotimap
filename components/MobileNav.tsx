"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PlantScanner } from "@/components/PlantScanner";
import { usePrefs } from "@/components/Preferences";

const NAV_H = "h-[calc(4rem+env(safe-area-inset-bottom))]";
const SPACER_H = "h-[calc(4rem+env(safe-area-inset-bottom))]";

function ScanIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 21 21" />
    </svg>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const { t } = usePrefs();
  const [scanOpen, setScanOpen] = useState(false);
  const [soon, setSoon] = useState(false);
  const soonTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(soonTimer.current), []);

  function showSoon() {
    setSoon(true);
    window.clearTimeout(soonTimer.current);
    soonTimer.current = window.setTimeout(() => setSoon(false), 2400);
  }

  if (pathname === "/") return null;

  const items: ({ href: string; label: string; soon?: boolean } | null)[] = [
    { href: "/kladogramm", label: t.nav.cladogram },
    { href: "/lexikon", label: t.nav.lexicon },
    null,
    { href: "/veredeln", label: t.nav.grafting },
    { href: "", label: t.nav.sister, soon: true },
  ];

  return (
    <>
      <div aria-hidden="true" className={`${SPACER_H} w-full shrink-0 md:hidden`} />
      {soon ? (
        <p
          role="status"
          className="fixed inset-x-0 bottom-[calc(4.6rem+env(safe-area-inset-bottom))] z-50 mx-auto w-fit max-w-[90vw] rounded-full bg-ink px-4 py-2 text-center text-sm font-semibold text-paper shadow-lg"
        >
          {t.home.tiles.comingSoon}
        </p>
      ) : null}
      <nav
        aria-label={t.nav.main}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden ${NAV_H}`}
      >
        <div className="mx-auto flex h-full max-w-lg items-stretch justify-between px-2">
          {items.map((item, index) =>
            item === null ? (
              <button
                key="scan"
                type="button"
                onClick={() => setScanOpen(true)}
                aria-label={t.scan.open}
                title={t.scan.open}
                className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-muted transition-colors hover:text-ink"
              >
                <span className="text-base leading-none text-[var(--chart-street)]" aria-hidden="true">
                  <ScanIcon className="h-4 w-4" />
                </span>
                {t.nav.scan}
              </button>
            ) : (
              item.soon ? (
                <button
                  key={item.label}
                  type="button"
                  onClick={showSoon}
                  className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-muted transition-colors hover:text-ink"
                >
                  <span className="text-base leading-none" aria-hidden="true">
                    ✦
                  </span>
                  {item.label}
                </button>
              ) : (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                  pathname.startsWith(item.href) ? "text-forest" : "text-muted hover:text-ink"
                }`}
              >
                <span className="text-base leading-none" aria-hidden="true">
                  {index === 0 ? "♣" : index === 1 ? "❧" : index === 3 ? "✂" : "✦"}
                </span>
                {item.label}
              </Link>
              )
            ),
          )}
        </div>
      </nav>
      <PlantScanner open={scanOpen} onClose={() => setScanOpen(false)} />
    </>
  );
}
