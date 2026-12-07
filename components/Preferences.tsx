"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { dictionaries, isLocale, LOCALES, type Locale } from "@/lib/i18n";

type Prefs = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (typeof dictionaries)["de"];
};

const PrefsContext = createContext<Prefs | null>(null);
const LANG_KEY = "exotimap-lang";

function detectLocale(): Locale {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (isLocale(fromUrl)) return fromUrl;
  const stored = window.localStorage.getItem(LANG_KEY);
  if (isLocale(stored)) return stored;
  const nav = window.navigator.language.slice(0, 2).toLowerCase();
  if (isLocale(nav)) return nav;
  return "de";
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("de");
  const [ready, setReady] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setLocale(detectLocale());
    document.documentElement.dataset.theme = "dark";
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = locale;
    document.documentElement.dataset.theme = "dark";
    window.localStorage.setItem(LANG_KEY, locale);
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
                : pathname === "/impressum"
              ? copy.meta.impressum
              : pathname === "/datenschutz"
                ? copy.meta.privacy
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

  const value = useMemo<Prefs>(() => ({ locale, setLocale, t: dictionaries[locale] }), [locale]);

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
