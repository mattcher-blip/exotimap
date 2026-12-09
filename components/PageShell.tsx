"use client";

import { MobileNav } from "@/components/MobileNav";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { usePrefs } from "@/components/Preferences";

export function PageShell({ children, fit = false }: { children: React.ReactNode; fit?: boolean }) {
  const { t } = usePrefs();
  return (
    <div
      className={`contain-inline flex w-full max-w-full min-w-0 touch-pan-y flex-col overflow-x-clip ${
        fit ? "h-dvh max-h-dvh overflow-hidden" : "min-h-dvh"
      }`}
    >
      <a
        href="#inhalt"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-paper"
      >
        {t.nav.skip}
      </a>
      <SiteHeader compact={fit} />
      <main
        id="inhalt"
        className={`flex w-full max-w-full min-w-0 flex-1 flex-col overflow-x-clip ${
          fit ? "min-h-0 overflow-hidden" : ""
        }`}
      >
        {children}
      </main>
      <SiteFooter />
      <MobileNav />
    </div>
  );
}
