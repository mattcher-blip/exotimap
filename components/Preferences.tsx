"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { dictionaries, isLocale, LOCALES, type Locale } from "@/lib/i18n";
import { persistLocale, readStoredLocale, resolveLocale } from "@/lib/localeChoice";

type Prefs = {
  locale: Locale;
  ready: boolean;
  setLocale: (locale: Locale) => void;
  t: (typeof dictionaries)["de"];
};

const PrefsContext = createContext<Prefs | null>(null);

function detectLocale() {
  const languages = window.navigator.languages?.length
    ? window.navigator.languages
    : [window.navigator.language ?? ""];
  let timeZone = "";
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    timeZone = "";
  }
  return resolveLocale({
    stored: readStoredLocale(),
    query: new URLSearchParams(window.location.search).get("lang"),
    languages,
    timeZone,
  });
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("de");
  const [ready, setReady] = useState(false);
  const savedRef = useRef(false);
  const pathname = usePathname();
  const chooseLocale = useCallback((next: Locale) => {
    savedRef.current = true;
    persistLocale(next);
    setLocaleState(next);
  }, []);

  useEffect(() => {
    const detected = detectLocale();
    savedRef.current = detected.saved;
    setLocaleState(detected.locale);
    document.documentElement.dataset.theme = "dark";
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = locale;
    document.documentElement.dataset.theme = "dark";
    if (savedRef.current) persistLocale(locale);
    const url = new URL(window.location.href);
    if (url.searchParams.get("lang") !== locale) {
      url.searchParams.set("lang", locale);
      const next = `${url.pathname}?${url.searchParams.toString()}${url.hash}`;
      window.history.replaceState(null, "", next);
    }
  }, [ready, locale]);

  useEffect(() => {
    if (!ready) return;
    const copy = dictionaries[locale];
    const title =
      pathname === "/kladogramm"
        ? copy.meta.cladogram
        : pathname === "/lexikon"
          ? copy.meta.lexicon
          : pathname === "/veredeln"
            ? copy.meta.grafting
            : pathname === "/garten-check"
              ? copy.meta.garden
              : pathname === "/spotter-entdecker"
                ? copy.meta.spotter
                : pathname === "/memory"
                  ? copy.meta.memory
                : pathname === "/impressum"
              ? copy.meta.impressum
              : pathname === "/datenschutz"
                ? copy.meta.privacy
                : pathname === "/intern-stats"
                  ? "Interne Statistik — exotimap"
                  : copy.meta.home;
    const apply = () => {
      if (document.title !== title) document.title = title;
    };
    apply();
    const node = document.querySelector("title");
    const observer = new MutationObserver(apply);
    if (node) observer.observe(node, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [ready, locale, pathname]);

  const value = useMemo<Prefs>(
    () => ({ locale, ready, setLocale: chooseLocale, t: dictionaries[locale] }),
    [chooseLocale, locale, ready],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const value = useContext(PrefsContext);
  if (!value) throw new Error("Preferences missing");
  return value;
}

export function LocaleControls({ id = "exotimap-lang", compact = false, dense = false }: { id?: string; compact?: boolean; dense?: boolean }) {
  const { locale, setLocale, t } = usePrefs();
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <label className="sr-only" htmlFor={id}>
        {t.language}
      </label>
      <select
        id={id}
        value={locale}
        onChange={(event) => {
          if (isLocale(event.target.value)) setLocale(event.target.value);
        }}
        className={`rounded-full border border-line bg-cream px-2 text-sm font-semibold text-forest ${dense ? "h-9" : "h-11"} ${compact ? "max-sm:h-10 max-sm:px-1 max-sm:text-xs" : ""}`}
      >
        {LOCALES.map((code) => (
          <option key={code} value={code}>
            {code.toUpperCase()}
          </option>
        ))}
      </select>
    </div>
  );
}
