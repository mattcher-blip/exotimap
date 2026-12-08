"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useTaxonPortrait } from "@/components/PlantDetailModal";
import {
  taxaCatalog,
  taxonImage,
  type TaxonRecord,
  type UiLang,
} from "@/lib/cladogramData";
import { generaMatchingNeedle, genusBadgeRest, hydrateGenusFully } from "@/lib/genusHydrate";
import { setGenusRemainder } from "@/lib/cladogramData";
import { fill, type Dictionary } from "@/lib/i18n";
import { familyOf, originOf, regionsInText, type RegionId } from "@/lib/originRegion";
import { taxonTraits, type PlantFilter } from "@/lib/plantFilter";
import { exactGenusForQuery, taxonGenusToken } from "@/lib/cladogramSearch";
import { foldTaxonName, synonymsOfAccepted } from "@/lib/taxonSynonyms";
import { vernacularsOfTaxon } from "@/lib/vernacularNames";

const LIST_RANKS = new Set(["family", "genus", "species"]);

function defaultFamily() {
  const found = taxaCatalog().find((taxon) => taxon.rank === "family" && taxon.name === "Myrtaceae");
  return found?.id ?? "all";
}

/** Gattungen stehen geschlossen vor den Arten, jeweils alphabetisch. */
function rankBucket(rank: string) {
  if (rank === "genus") return 0;
  if (rank === "species") return 1;
  return 2;
}
const REGION_ORDER: RegionId[] = ["south", "americas", "asia", "africa", "oceania", "europe"];
const TRAITS = ["woody", "climber", "edible", "hardy"] as const;

type Row = {
  taxon: TaxonRecord;
  familyId: string | null;
  familyName: string | null;
  origin: string | null;
  regions: RegionId[];
  vernaculars: string[];
  traits: Exclude<PlantFilter, "all">[];
  haystack: string;
};

function pushName(names: string[], seen: Set<string>, scientific: string, value?: string) {
  const text = value?.trim();
  if (!text) return;
  const key = foldTaxonName(text);
  if (!key || key === scientific || seen.has(key)) return;
  seen.add(key);
  names.push(text);
}

function buildRows(locale: UiLang): Row[] {
  const rows: Row[] = [];
  for (const taxon of taxaCatalog()) {
    // Include shelf species loaded from counter/cluster nodes.
    if (taxon.remainder || !LIST_RANKS.has(taxon.rank)) continue;
    const scientific = foldTaxonName(taxon.name);
    const seen = new Set<string>();
    const vernaculars: string[] = [];
    pushName(vernaculars, seen, scientific, taxon.commonNames?.[locale]);
    if (locale !== "en") pushName(vernaculars, seen, scientific, taxon.commonNames?.en);
    if (locale !== "de") pushName(vernaculars, seen, scientific, taxon.commonNames?.de);
    for (const value of Object.values(taxon.commonNames ?? {})) pushName(vernaculars, seen, scientific, value);
    for (const value of vernacularsOfTaxon(taxon.name)) pushName(vernaculars, seen, scientific, value);
    const origin = originOf(taxon);
    const family = familyOf(taxon);
    const searchNames = vernacularsOfTaxon(taxon.name);
    const haystack = [taxon.name, ...Object.values(taxon.commonNames ?? {}), ...searchNames, ...synonymsOfAccepted(taxon.name)]
      .map((part) => foldTaxonName(part))
      .filter(Boolean)
      .join("\n");
    rows.push({
      taxon,
      familyId: family?.id ?? null,
      familyName: family?.name ?? null,
      origin,
      regions: origin ? regionsInText(origin) : [],
      vernaculars: vernaculars.slice(0, 3),
      traits: taxonTraits(taxon),
      haystack,
    });
  }
  rows.sort((left, right) => {
    const byRank = rankBucket(left.taxon.rank) - rankBucket(right.taxon.rank);
    if (byRank) return byRank;
    return left.taxon.name.localeCompare(right.taxon.name, "en");
  });
  return rows;
}

function OverviewThumb({ taxon }: { taxon: TaxonRecord }) {
  const local = taxonImage(taxon);
  const ref = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || local) return;
    const root = node.closest("[data-overview-scroll]");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNear(true);
      },
      { root: root instanceof HTMLElement ? root : null, rootMargin: "240px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [local]);
  const remote = useTaxonPortrait(taxon.name, near && !local);
  const src = broken ? undefined : local || remote.hit?.url;
  const letter = taxon.name.trim().charAt(0).toUpperCase();
  return (
    <span ref={ref} className="relative mt-0.5 block h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-line bg-[color:var(--surface,transparent)]">
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" onError={() => setBroken(true)} />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-sm font-semibold text-forest" aria-hidden="true">
          {letter}
        </span>
      )}
    </span>
  );
}

function FilterSelect({
  label,
  value,
  active,
  onChange,
  children,
}: {
  label: string;
  value: string;
  active: boolean;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="relative block min-w-0">
      <span className="sr-only">{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`surface h-10 w-full cursor-pointer appearance-none truncate rounded-full pr-8 pl-3 text-xs font-semibold outline-none ${active ? "choice-active" : "text-forest"}`}
        style={active ? { background: "#f97316", color: "#000000", borderColor: "#f97316", colorScheme: "light" } : undefined}
      >
        {children}
      </select>
      <svg viewBox="0 0 20 20" className={`pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 ${active ? "choice-active-mark" : "text-forest"}`} style={active ? { color: "#000000" } : undefined} aria-hidden="true">
        <path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}

export function CladogramOverview({
  locale,
  catalogVersion,
  searchQuery,
  labels,
  suspendEscape,
  onClose,
  onOpen,
  onFocus,
  onCatalogChange,
}: {
  locale: UiLang;
  catalogVersion: number;
  /** Shared with the header search (“Familie, Gattung oder Artname …”). */
  searchQuery: string;
  labels: Dictionary;
  suspendEscape: boolean;
  onClose: () => void;
  onOpen: (id: string) => void;
  onFocus: (id: string) => void;
  onCatalogChange: () => void;
}) {
  const copy = labels.cladogram.overview;
  const [region, setRegion] = useState<RegionId | "all">("all");
  const [family, setFamily] = useState(defaultFamily);
  const [trait, setTrait] = useState<PlantFilter>("all");
  const [hydrating, setHydrating] = useState(false);
  const rows = useMemo(() => buildRows(locale), [locale, catalogVersion]);
  const families = useMemo(
    () => rows.filter((row) => row.taxon.rank === "family").map((row) => ({ id: row.taxon.id, name: row.taxon.name })),
    [rows],
  );
  const needle = foldTaxonName(searchQuery);
  const genusLock = exactGenusForQuery(searchQuery);
  const visible = rows.filter((row) => {
    if (region !== "all" && !row.regions.includes(region)) return false;
    if (family !== "all" && row.familyId !== family) return false;
    if (trait !== "all" && !row.traits.includes(trait)) return false;
    if (needle) {
      // Gattungsabfrage „Plinia“: nur diese Gattung / ihre Arten — keine
      // historischen Synonyme anderer Gattungen (Eugenia ← Plinia rubra).
      if (genusLock) {
        if (taxonGenusToken(row.taxon) !== needle) return false;
      } else if (!row.haystack.includes(needle)) {
        return false;
      }
    }
    return true;
  });

  useEffect(() => {
    if (suspendEscape) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, suspendEscape]);

  // When the header search names a genus (e.g. “Plinia”), load every accepted
  // species that sits behind counter/cluster nodes into the catalog.
  useEffect(() => {
    if (needle.length < 3) return;
    const genera = generaMatchingNeedle(needle);
    if (genera.length === 0) return;
    let alive = true;
    setHydrating(true);
    void (async () => {
      for (const genusId of genera.slice(0, 4)) {
        await hydrateGenusFully(genusId);
        // Re-assert counter badge after full hydrate (shelf species stay bundled).
        setGenusRemainder(genusId, genusBadgeRest(genusId));
      }
      if (alive) {
        setHydrating(false);
        onCatalogChange();
      }
    })().catch(() => {
      if (alive) setHydrating(false);
    });
    return () => {
      alive = false;
    };
  }, [needle, onCatalogChange]);

  const count = fill(visible.length === 1 ? copy.countOne : copy.countMany, { n: visible.length });

  return (
    <section
      data-overview="list"
      className="absolute inset-0 z-[58] flex min-h-0 flex-col bg-cream text-ink"
      aria-label={copy.title}
    >
      <div className="shrink-0 border-b border-line px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="surface inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-forest"
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
              <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {copy.back}
          </button>
          <h2 className="min-w-0 truncate text-sm font-semibold">{copy.title}</h2>
          <p className="ml-auto shrink-0 text-xs font-semibold text-muted" data-overview-count={visible.length}>
            {hydrating ? labels.cladogram.loadingBranches : count}
          </p>
        </div>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <FilterSelect label={copy.region} value={region} active={region !== "all"} onChange={(value) => setRegion(value as RegionId | "all")}>
            <option value="all">{copy.allRegions}</option>
            {REGION_ORDER.map((id) => (
              <option key={id} value={id}>
                {copy.regions[id]}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label={copy.family} value={family} active={family !== "all"} onChange={setFamily}>
            <option value="all">{copy.allFamilies}</option>
            {families.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label={copy.trait} value={trait} active={trait !== "all"} onChange={(value) => setTrait(value as PlantFilter)}>
            <option value="all">{labels.cladogram.filters.all}</option>
            {TRAITS.map((id) => (
              <option key={id} value={id}>
                {labels.cladogram.filters[id]}
              </option>
            ))}
          </FilterSelect>
        </div>
        {needle ? (
          <p className="mt-2 truncate text-xs text-muted">
            {labels.cladogram.searchLabel}: <span className="font-semibold text-ink">{searchQuery.trim()}</span>
          </p>
        ) : null}
      </div>
      <ul data-overview-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[max(1rem,env(safe-area-inset-bottom))]">
        {visible.length === 0 ? (
          <li className="px-4 py-10 text-center text-sm text-muted">{copy.empty}</li>
        ) : (
          visible.map((row) => (
            <li key={row.taxon.id} className="border-b border-line" data-overview-row={row.taxon.id}>
              <div className="flex items-start gap-2 px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => onOpen(row.taxon.id)}
                  className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                >
                  <OverviewThumb taxon={row.taxon} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold italic text-ink">{row.taxon.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted">
                      {labels.ranks[row.taxon.rank] ?? row.taxon.rank}
                      {row.taxon.rank !== "family" && row.familyName ? ` · ${row.familyName}` : ""}
                    </span>
                    {row.vernaculars.length > 0 ? (
                      <span className="mt-0.5 block truncate text-xs text-ink">{row.vernaculars.join(" · ")}</span>
                    ) : null}
                    {row.origin ? <span className="mt-0.5 block line-clamp-2 text-xs text-muted">{row.origin}</span> : null}
                    {row.traits.length > 0 ? (
                      <span className="mt-1.5 flex flex-wrap gap-1">
                        {row.traits.map((id) => (
                          <span key={id} className="rounded-full bg-forest/15 px-2 py-0.5 text-[10px] font-semibold text-forest">
                            {labels.cladogram.filters[id]}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onFocus(row.taxon.id)}
                  className="mt-0.5 shrink-0 rounded-full border border-line px-2.5 py-1.5 text-[11px] font-semibold text-forest"
                >
                  {copy.show}
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
