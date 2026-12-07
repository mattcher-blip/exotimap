"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";
import { SPOTTER_ENTRIES, SPOTTER_REGIONS, SPOTTER_THEMES, type SpotterRegion, type SpotterTheme } from "@/data/spotter-discover";
import { useSavedIds } from "@/lib/useSavedIds";

const STORAGE_KEY = "exotimap.spotterSaved";
const FLORA_MAP = "https://www.floraspotter.com/app?view=map";

function floraSearch(term: string) {
  return `${FLORA_MAP}&search=${encodeURIComponent(term)}`;
}

export function SpotterDiscoverView() {
  const { locale, t } = usePrefs();
  const { ids, toggle } = useSavedIds(STORAGE_KEY);
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<SpotterRegion | "all">("all");
  const [theme, setTheme] = useState<SpotterTheme | "all">("all");
  const [savedOnly, setSavedOnly] = useState(false);

  const entries = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return SPOTTER_ENTRIES.filter((entry) => {
      if (region !== "all" && entry.region !== region) return false;
      if (theme !== "all" && entry.theme !== theme) return false;
      if (savedOnly && !ids.has(entry.id)) return false;
      if (!needle) return true;
      const hay = [entry.scientific, entry.family, entry.place[locale], entry.origin[locale], entry.trait[locale], t.spotter.regions[entry.region], t.spotter.themes[entry.theme]]
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    });
  }, [ids, locale, query, region, savedOnly, t, theme]);

  return (
    <PageShell>
      <article className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-xs font-semibold tracking-[0.16em] text-leaf uppercase">{t.spotter.eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-balance text-ink sm:text-5xl">{t.spotter.title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{t.spotter.lead}</p>

        <aside className="mt-6 rounded-3xl border border-[color-mix(in_srgb,var(--gold)_45%,transparent)] bg-[color-mix(in_srgb,var(--gold)_12%,var(--paper))] p-4 sm:p-5">
          <h2 className="text-base font-semibold text-ink">{t.spotter.floraTitle}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink/85">{t.spotter.floraText}</p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/75">{t.spotter.launch}</p>
          <a
            href={FLORA_MAP}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex min-h-10 items-center rounded-full bg-forest px-4 text-sm font-semibold text-paper hover:bg-forest-mid"
          >
            {t.spotter.floraMap}
          </a>
        </aside>

        <form className="mt-6 space-y-4" role="search" onSubmit={(event) => event.preventDefault()}>
          <label className="block">
            <span className="sr-only">{t.spotter.searchLabel}</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.spotter.searchPlaceholder}
              className="surface min-h-12 w-full rounded-full px-4 text-base text-ink outline-none placeholder:text-muted"
              autoComplete="off"
            />
          </label>
          <FilterRow label={t.spotter.regionLabel}>
            <FilterChip active={region === "all"} onClick={() => setRegion("all")}>
              {t.spotter.all}
            </FilterChip>
            {SPOTTER_REGIONS.map((item) => (
              <FilterChip key={item} active={region === item} onClick={() => setRegion(item)}>
                {t.spotter.regions[item]}
              </FilterChip>
            ))}
          </FilterRow>
          <FilterRow label={t.spotter.themeLabel}>
            <FilterChip active={theme === "all"} onClick={() => setTheme("all")}>
              {t.spotter.all}
            </FilterChip>
            {SPOTTER_THEMES.map((item) => (
              <FilterChip key={item} active={theme === item} onClick={() => setTheme(item)}>
                {t.spotter.themes[item]}
              </FilterChip>
            ))}
          </FilterRow>
          <label className="inline-flex min-h-10 items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={savedOnly} onChange={(event) => setSavedOnly(event.target.checked)} />
            {t.spotter.savedOnly}
          </label>
        </form>

        {entries.length === 0 ? <p className="mt-8 text-sm text-muted">{t.spotter.empty}</p> : null}

        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {entries.map((entry) => {
            const saved = ids.has(entry.id);
            return (
              <li key={entry.id} className="surface flex flex-col rounded-3xl p-4 sm:p-5">
                <p className="text-xs font-semibold tracking-[0.12em] text-gold uppercase">
                  {t.spotter.regions[entry.region]} · {t.spotter.themes[entry.theme]}
                </p>
                <h2 className="mt-2 text-lg font-semibold tracking-tight text-ink">{entry.place[locale]}</h2>
                <p className="mt-1 text-base text-ink italic">{entry.scientific}</p>
                <p className="text-sm text-muted">{entry.family}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink/85">
                  <span className="font-semibold text-ink">{t.spotter.origin}. </span>
                  {entry.origin[locale]}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/85">
                  <span className="font-semibold text-ink">{t.spotter.trait}. </span>
                  {entry.trait[locale]}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => toggle(entry.id)}
                    aria-pressed={saved}
                    className={`inline-flex min-h-10 items-center rounded-full px-3 text-sm font-semibold ${saved ? "bg-leaf text-[#101614]" : "border border-line text-ink"}`}
                  >
                    {saved ? t.spotter.saved : t.spotter.save}
                  </button>
                  <Link href={`/lexikon?q=${encodeURIComponent(entry.scientific)}`} className="inline-flex min-h-10 items-center rounded-full border border-line px-3 text-sm font-semibold text-ink">
                    {t.spotter.lexicon}
                  </Link>
                  <Link href={`/kladogramm?taxon=${encodeURIComponent(entry.scientific)}`} className="inline-flex min-h-10 items-center rounded-full border border-line px-3 text-sm font-semibold text-ink">
                    {t.spotter.cladogram}
                  </Link>
                  <a href={floraSearch(entry.scientific)} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center rounded-full border border-line px-3 text-sm font-semibold text-leaf">
                    {t.spotter.floraSpot}
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </article>
    </PageShell>
  );
}

function FilterRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-muted uppercase">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-10 rounded-full px-3 text-sm font-semibold ${active ? "bg-forest text-paper" : "border border-line text-ink"}`}
    >
      {children}
    </button>
  );
}
