"use client";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { usePrefs } from "@/components/Preferences";

export function PageShell({ children }: { children: React.ReactNode }) {
  const { t } = usePrefs();
  return (
    <div className="contain-inline flex min-h-dvh w-full max-w-full min-w-0 touch-pan-y flex-col overflow-x-clip">
      <a
        href="#inhalt"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-paper"
      >
        {t.nav.skip}
      </a>
      <SiteHeader />
      <main id="inhalt" className="w-full max-w-full min-w-0 flex-1 overflow-x-clip">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
