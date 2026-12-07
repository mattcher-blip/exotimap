"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";
import { SpotterGlobe } from "@/components/SpotterGlobe";
import { SPOTTER_ENTRIES, SPOTTER_REGIONS, SPOTTER_THEMES, type SpotterEntry, type SpotterRegion, type SpotterTheme } from "@/data/spotter-discover";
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
  const [mode, setMode] = useState<"globe" | "list">("globe");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [suggestOpen, setSuggestOpen] = useState(false);

  const entries = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return SPOTTER_ENTRIES.filter((entry) => {
      if (region !== "all" && entry.region !== region) return false;
      if (theme !== "all" && entry.theme !== theme) return false;
      if (savedOnly && !ids.has(entry.id)) return false;
      if (!needle) return true;
      const hay = [
        entry.scientific,
        entry.scientific.split(" ")[0],
        entry.family,
        entry.country[locale],
        entry.place[locale],
        entry.origin[locale],
        entry.trait[locale],
        t.spotter.regions[entry.region],
        t.spotter.themes[entry.theme],
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    });
  }, [ids, locale, query, region, savedOnly, t, theme]);

  useEffect(() => {
    if (selectedId && !entries.some((entry) => entry.id === selectedId)) setSelectedId(null);
  }, [entries, selectedId]);

  const selected = entries.find((entry) => entry.id === selectedId) ?? null;

  function choose(entry: SpotterEntry) {
    setSelectedId(entry.id);
    setMode("globe");
    setSuggestOpen(false);
  }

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
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <label className="block">
                <span className="sr-only">{t.spotter.searchLabel}</span>
                <input
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSuggestOpen(true);
                  }}
                  onFocus={() => setSuggestOpen(true)}
                  placeholder={t.spotter.searchPlaceholder}
                  className="surface min-h-12 w-full rounded-full px-4 text-base text-ink outline-none placeholder:text-muted"
                  autoComplete="off"
                  role="combobox"
                  aria-expanded={suggestOpen && query.trim().length > 0 && entries.length > 0}
                  aria-controls="spotter-suggest"
                />
              </label>
              {suggestOpen && query.trim() && entries.length > 0 ? (
                <ul id="spotter-suggest" role="listbox" className="surface absolute z-30 mt-2 max-h-64 w-full overflow-y-auto rounded-2xl p-1">
                  {entries.slice(0, 8).map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        role="option"
                        onClick={() => choose(entry)}
                        className="flex w-full flex-col rounded-xl px-3 py-2 text-left hover:bg-white/5"
                      >
                        <span className="text-sm font-semibold text-ink italic">{entry.scientific}</span>
                        <span className="text-xs text-muted">
                          {entry.place[locale]} · {entry.country[locale]}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <div className="surface inline-flex max-w-full shrink-0 overflow-hidden rounded-full" role="group" aria-label={t.spotter.viewMode}>
              <button
                type="button"
                aria-pressed={mode === "globe"}
                onClick={() => setMode("globe")}
                className={`inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-semibold ${mode === "globe" ? "bg-forest text-paper" : "text-forest"}`}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                  <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <ellipse cx="12" cy="12" rx="3.2" ry="8" fill="none" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M4 12h16M6.2 8h11.6M6.2 16h11.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
                </svg>
                {t.spotter.globe}
              </button>
              <button
                type="button"
                aria-pressed={mode === "list"}
                onClick={() => setMode("list")}
                className={`inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-semibold ${mode === "list" ? "bg-forest text-paper" : "text-forest"}`}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                  <path d="M5 7h14M5 12h14M5 17h14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                {t.spotter.list}
              </button>
            </div>
          </div>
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

        {mode === "globe" ? (
          <div className="relative mt-6">
            <SpotterGlobe
              pins={entries.map((entry) => ({ id: entry.id, lat: entry.lat, lng: entry.lng, label: entry.scientific }))}
              selectedId={selected?.id ?? null}
              onSelect={setSelectedId}
              label={t.spotter.globeLabel}
              zoomInLabel={t.spotter.zoomIn}
              zoomOutLabel={t.spotter.zoomOut}
            />
            {selected ? <SpotCard entry={selected} saved={ids.has(selected.id)} onToggle={() => toggle(selected.id)} onClose={() => setSelectedId(null)} overlay /> : null}
          </div>
        ) : (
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
                  <button type="button" onClick={() => choose(entry)} className="inline-flex min-h-10 items-center rounded-full border border-line px-3 text-sm font-semibold text-ink">
                    {t.spotter.onGlobe}
                  </button>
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
        )}
      </article>
    </PageShell>
  );
}

function SpotCard({
  entry,
  saved,
  onToggle,
  onClose,
}: {
  entry: SpotterEntry;
  saved: boolean;
  onToggle: () => void;
  onClose: () => void;
  overlay?: boolean;
}) {
  const { locale, t } = usePrefs();
  return (
    <aside className="absolute inset-x-3 bottom-3 z-20 max-h-[48%] overflow-y-auto rounded-3xl border border-line bg-cream/95 p-4 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.8)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-gold uppercase">
            {entry.country[locale]} · {t.spotter.themes[entry.theme]}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-ink">{entry.place[locale]}</h2>
          <p className="text-sm text-ink italic">{entry.scientific}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={t.spotter.close} className="min-h-10 min-w-10 rounded-full text-xl text-ink">
          ×
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-ink/90">{entry.trait[locale]}</p>
      <p className="mt-1 text-sm leading-relaxed text-muted">{entry.origin[locale]}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={saved}
          className={`inline-flex min-h-10 items-center rounded-full px-3 text-sm font-semibold ${saved ? "bg-leaf text-[#101614]" : "border border-line text-ink"}`}
        >
          {saved ? t.spotter.saved : t.spotter.save}
        </button>
        <a href={floraSearch(entry.scientific)} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center rounded-full bg-forest px-3 text-sm font-semibold text-paper">
          {t.spotter.floraDiscover}
        </a>
        <Link href={`/lexikon?q=${encodeURIComponent(entry.scientific)}`} className="inline-flex min-h-10 items-center rounded-full border border-line px-3 text-sm font-semibold text-ink">
          {t.spotter.lexicon}
        </Link>
      </div>
    </aside>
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
