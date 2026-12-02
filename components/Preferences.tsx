"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { dictionaries, isLocale, LOCALES, type Locale } from "@/lib/i18n";

type Theme = "light" | "dark";

type Prefs = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  t: (typeof dictionaries)["de"];
};

const PrefsContext = createContext<Prefs | null>(null);
const LANG_KEY = "exotimap-lang";
const THEME_KEY = "exotimap-theme";

function detectLocale(): Locale {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (isLocale(fromUrl)) return fromUrl;
  const stored = window.localStorage.getItem(LANG_KEY);
  if (isLocale(stored)) return stored;
  const nav = window.navigator.language.slice(0, 2).toLowerCase();
  if (isLocale(nav)) return nav;
  return "de";
}

function detectTheme(): Theme {
  const stored = window.localStorage.getItem(THEME_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("de");
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setLocale(detectLocale());
    setTheme(detectTheme());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = locale;
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(LANG_KEY, locale);
    window.localStorage.setItem(THEME_KEY, theme);
    const url = new URL(window.location.href);
    if (url.searchParams.get("lang") !== locale) {
      url.searchParams.set("lang", locale);
      const next = `${url.pathname}?${url.searchParams.toString()}${url.hash}`;
      window.history.replaceState(null, "", next);
    }
  }, [ready, locale, theme]);

  useEffect(() => {
    if (!ready) return;
    const copy = dictionaries[locale];
    const title =
      pathname === "/kladogramm"
        ? copy.meta.cladogram
        : pathname === "/lexikon"
          ? copy.meta.lexicon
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

  const value = useMemo<Prefs>(
    () => ({ locale, setLocale, theme, setTheme, t: dictionaries[locale] }),
    [locale, theme],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const value = useContext(PrefsContext);
  if (!value) throw new Error("Preferences missing");
  return value;
}

export function LocaleControls({ id = "exotimap-lang", compact = false }: { id?: string; compact?: boolean }) {
  const { locale, setLocale, theme, setTheme, t } = usePrefs();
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
        className={`h-11 rounded-full border border-line bg-cream px-2 text-sm font-semibold text-forest ${compact ? "max-sm:h-10 max-sm:px-1 max-sm:text-xs" : ""}`}
      >
        {LOCALES.map((code) => (
          <option key={code} value={code}>
            {code.toUpperCase()}
          </option>
        ))}
      </select>
      <div className="inline-flex overflow-hidden rounded-full border border-line bg-cream" role="group" aria-label={t.theme}>
        <button
          type="button"
          aria-pressed={theme === "light"}
          onClick={() => setTheme("light")}
          className={`h-11 px-2.5 text-xs font-semibold sm:px-3 sm:text-sm ${compact ? "max-sm:h-10 max-sm:px-1" : ""} ${theme === "light" ? "bg-forest text-paper" : "text-forest"}`}
        >
          {t.light}
        </button>
        <button
          type="button"
          aria-pressed={theme === "dark"}
          onClick={() => setTheme("dark")}
          className={`h-11 px-2.5 text-xs font-semibold sm:px-3 sm:text-sm ${compact ? "max-sm:h-10 max-sm:px-1" : ""} ${theme === "dark" ? "bg-forest text-paper" : "text-forest"}`}
        >
          {t.dark}
        </button>
      </div>
    </div>
  );
}
