"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";
import { COLD_BANDS, GARDEN_ENTRIES, GARDEN_SITES, type ColdBand, type GardenSite } from "@/data/garden-check";
import { fill } from "@/lib/i18n";
import { useSavedIds } from "@/lib/useSavedIds";

const STORAGE_KEY = "exotimap.gardenSaved";
const FLORA_MAP = "https://www.floraspotter.com/app?view=map";

function floraSearch(term: string) {
  return `${FLORA_MAP}&search=${encodeURIComponent(term)}`;
}

function frostLabel(limitC: number) {
  const sign = limitC > 0 ? "+" : "−";
  const abs = Math.abs(limitC);
  return `${sign}${abs}`;
}

export function GardenCheckView() {
  const { locale, t } = usePrefs();
  const { ids, toggle } = useSavedIds(STORAGE_KEY);
  const [query, setQuery] = useState("");
  const [site, setSite] = useState<GardenSite | "all">("all");
  const [cold, setCold] = useState<ColdBand | "all">("all");
  const [savedOnly, setSavedOnly] = useState(false);

  const entries = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return GARDEN_ENTRIES.filter((entry) => {
      if (site !== "all" && !entry.sites.includes(site)) return false;
      if (cold !== "all" && entry.cold !== cold) return false;
      if (savedOnly && !ids.has(entry.id)) return false;
      if (!needle) return true;
      const hay = [entry.scientific, entry.family, entry.names[locale], entry.placement[locale], entry.culture[locale]]
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    });
  }, [cold, ids, locale, query, savedOnly, site]);

  return (
    <PageShell>
      <article className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-xs font-semibold tracking-[0.16em] text-leaf uppercase">{t.garden.eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-balance text-ink sm:text-5xl">{t.garden.title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{t.garden.lead}</p>

        <aside className="mt-6 rounded-3xl border border-leaf/30 bg-[color-mix(in_srgb,var(--leaf)_12%,var(--paper))] p-4 sm:p-5">
          <h2 className="text-base font-semibold text-ink">{t.garden.floraTitle}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink/80">{t.garden.floraText}</p>
          <a
            href={FLORA_MAP}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex min-h-10 items-center rounded-full bg-forest px-4 text-sm font-semibold text-paper hover:bg-forest-mid"
          >
            {t.garden.floraMap}
          </a>
        </aside>

        <form className="mt-6 space-y-4" role="search" onSubmit={(event) => event.preventDefault()}>
          <label className="block">
            <span className="sr-only">{t.garden.searchLabel}</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.garden.searchPlaceholder}
              className="surface min-h-12 w-full rounded-full px-4 text-base text-ink outline-none placeholder:text-muted"
              autoComplete="off"
            />
          </label>
          <FilterRow label={t.garden.siteLabel}>
            <FilterChip active={site === "all"} onClick={() => setSite("all")}>
              {t.garden.all}
            </FilterChip>
            {GARDEN_SITES.map((item) => (
              <FilterChip key={item} active={site === item} onClick={() => setSite(item)}>
                {t.garden.sites[item]}
              </FilterChip>
            ))}
          </FilterRow>
          <FilterRow label={t.garden.coldLabel}>
            <FilterChip active={cold === "all"} onClick={() => setCold("all")}>
              {t.garden.all}
            </FilterChip>
            {COLD_BANDS.map((item) => (
              <FilterChip key={item} active={cold === item} onClick={() => setCold(item)}>
                {t.garden.cold[item]}
              </FilterChip>
            ))}
          </FilterRow>
          <label className="inline-flex min-h-10 items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={savedOnly} onChange={(event) => setSavedOnly(event.target.checked)} />
            {t.garden.savedOnly}
          </label>
        </form>

        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">{t.garden.note}</p>

        {entries.length === 0 ? <p className="mt-8 text-sm text-muted">{t.garden.empty}</p> : null}

        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {entries.map((entry) => {
            const saved = ids.has(entry.id);
            return (
              <li key={entry.id} className="surface flex flex-col rounded-3xl p-4 sm:p-5">
                <p className="text-sm text-leaf">{entry.names[locale]}</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink italic">{entry.scientific}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink/85">{entry.placement[locale]}</p>
                <p className="mt-3 text-sm font-medium text-gold">{fill(t.garden.frostLine, { c: frostLabel(entry.limitC) })}</p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {entry.sites.map((item) => (
                    <li key={item} className="rounded-full bg-[color-mix(in_srgb,var(--leaf)_16%,var(--paper))] px-2.5 py-1 text-xs text-ink">
                      {t.garden.sites[item]}
                    </li>
                  ))}
                  <li className="rounded-full bg-[color-mix(in_srgb,var(--gold)_16%,var(--paper))] px-2.5 py-1 text-xs text-ink">{t.garden.cold[entry.cold]}</li>
                </ul>
                <p className="mt-3 text-sm leading-relaxed text-muted">{entry.culture[locale]}</p>
                <p className="mt-2 text-xs text-muted">{fill(t.garden.family, { name: entry.family })}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => toggle(entry.id)}
                    aria-pressed={saved}
                    className={`inline-flex min-h-10 items-center rounded-full px-3 text-sm font-semibold ${saved ? "bg-leaf text-[#101614]" : "border border-line text-ink"}`}
                  >
                    {saved ? t.garden.saved : t.garden.save}
                  </button>
                  <Link href={`/lexikon?q=${encodeURIComponent(entry.scientific)}`} className="inline-flex min-h-10 items-center rounded-full border border-line px-3 text-sm font-semibold text-ink">
                    {t.garden.lexicon}
                  </Link>
                  <Link href={`/kladogramm?taxon=${encodeURIComponent(entry.scientific)}`} className="inline-flex min-h-10 items-center rounded-full border border-line px-3 text-sm font-semibold text-ink">
                    {t.garden.cladogram}
                  </Link>
                  <a href={floraSearch(entry.scientific)} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center rounded-full border border-line px-3 text-sm font-semibold text-leaf">
                    {t.garden.floraExplore}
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
