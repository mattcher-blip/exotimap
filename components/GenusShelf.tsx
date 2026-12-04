"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePrefs } from "@/components/Preferences";
import { TaxonPortrait } from "@/components/PlantDetailModal";
import { markColor } from "@/lib/familyColor";
import { displayName } from "@/lib/cladogram-layout";
import { fill } from "@/lib/i18n";
import {
  attachGenusSpecies,
  genusProgress,
  speciesUnder,
  taxonById,
} from "@/lib/cladogramData";

type ShelfRow = { name: string; usageKey?: number };
type ShelfMemory = {
  ids: string[];
  total: number;
  scanned: number;
  done: boolean;
  pending: ShelfRow[];
};

const memory = new Map<string, ShelfMemory>();
const inflight = new Map<string, Promise<{ ids: string[]; rest: number } | null>>();

function restOf(genusId: string, state: ShelfMemory) {
  const curated = speciesUnder(genusId).filter((taxon) => !taxon.shelf).length;
  if (state.done && state.pending.length === 0) return 0;
  return Math.max(0, state.total - curated - state.ids.length);
}

async function loadShelf(genusId: string) {
  const pending = inflight.get(genusId);
  if (pending) return pending;
  const job = pullShelf(genusId).finally(() => inflight.delete(genusId));
  inflight.set(genusId, job);
  return job;
}

async function pullShelf(genusId: string) {
  const genus = taxonById(genusId);
  const known = genusProgress(genusId);
  if (!genus) return null;
  let state = memory.get(genusId);
  if (!state) {
    state = { ids: [], total: known?.total ?? 0, scanned: 0, done: false, pending: [] };
    memory.set(genusId, state);
  }
  let gained = 0;
  for (let guard = 0; gained < 50 && guard < 12; guard += 1) {
    if (state.pending.length === 0) {
      if (state.done) break;
      const response = await fetch(`/api/genus-batch?genus=${encodeURIComponent(genus.name)}&offset=${state.scanned}&limit=50`);
      if (!response.ok) break;
      const page = (await response.json()) as {
        total?: number;
        nextOffset?: number;
        end?: boolean;
        species?: ShelfRow[];
      };
      const seen = new Set(speciesUnder(genusId).map((taxon) => taxon.name.toLowerCase()));
      for (const row of state.pending) seen.add(row.name.toLowerCase());
      for (const row of page.species ?? []) {
        const name = row.name.trim();
        if (!name || seen.has(name.toLowerCase())) continue;
        state.pending.push({ name, usageKey: row.usageKey });
        seen.add(name.toLowerCase());
      }
      if (typeof page.total === "number" && page.total > 0) state.total = page.total;
      state.scanned = typeof page.nextOffset === "number" ? page.nextOffset : state.scanned;
      if (page.end || (page.species ?? []).length === 0) state.done = true;
    }
    const take = state.pending.splice(0, 50 - gained);
    if (take.length === 0) break;
    const ids = attachGenusSpecies(genusId, take, take.length, true);
    state.ids.push(...ids);
    gained += ids.length;
  }
  return { ids: [...state.ids], rest: restOf(genusId, state) };
}

export function GenusShelf({
  genusId,
  suspendEscape = false,
  onClose,
  onOpen,
}: {
  genusId: string;
  suspendEscape?: boolean;
  onClose: () => void;
  onOpen: (taxonId: string) => void;
}) {
  const { t } = usePrefs();
  const titleId = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLButtonElement>(null);
  const loading = useRef(false);
  const grown = useRef(false);
  const genus = taxonById(genusId);
  const cached = memory.get(genusId);
  const [ids, setIds] = useState<string[]>(cached?.ids ?? []);
  const [rest, setRest] = useState(() => (cached ? restOf(genusId, cached) : 0));
  const [busy, setBusy] = useState(!cached?.ids.length);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !suspendEscape) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, suspendEscape]);

  useEffect(() => {
    const stored = memory.get(genusId);
    if (stored && stored.ids.length > 0) {
      setIds(stored.ids);
      setRest(restOf(genusId, stored));
      setBusy(false);
      return;
    }
    let alive = true;
    setBusy(true);
    void loadShelf(genusId)
      .then((batch) => {
        if (!alive || !batch) return;
        setIds(batch.ids);
        setRest(batch.rest);
      })
      .catch(() => undefined)
      .finally(() => {
        if (alive) setBusy(false);
      });
    return () => {
      alive = false;
    };
  }, [genusId]);

  useEffect(() => {
    if (!grown.current) return;
    const node = scroller.current;
    if (!node) return;
    const go = () => {
      node.scrollLeft = node.scrollWidth;
    };
    go();
    const frame = requestAnimationFrame(go);
    return () => cancelAnimationFrame(frame);
  }, [ids.length]);

  async function more() {
    if (loading.current || rest <= 0) return;
    loading.current = true;
    grown.current = true;
    setBusy(true);
    try {
      const batch = await loadShelf(genusId);
      if (batch) {
        setIds(batch.ids);
        setRest(batch.rest);
      }
    } finally {
      loading.current = false;
      setBusy(false);
    }
  }

  if (!genus) return null;
  const species = ids.map((id) => taxonById(id)).filter((taxon): taxon is NonNullable<typeof taxon> => Boolean(taxon));

  return (
    <div
      className="fixed inset-0 z-[55] flex items-start justify-center bg-black/45 px-3 pt-16 pb-4 sm:px-6 sm:pt-20"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="surface flex max-h-[calc(100dvh-6.5rem)] w-full max-w-[96rem] flex-col overflow-hidden rounded-[1.75rem] border border-line shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 id={titleId} className="truncate text-xl font-semibold text-ink italic">
            {genus.name}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.panel.close}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-lg font-semibold text-forest hover:border-forest"
          >
            X
          </button>
        </div>
        <div ref={scroller} className="overflow-auto px-4 pt-4 pb-6 sm:px-6">
          <div className="flex w-max items-start">
            <div className="flex h-[5.2rem] items-end pr-4">
              <span className="text-sm font-semibold text-ink italic">{genus.name}</span>
            </div>
            <div className="relative flex items-start">
              <div
                className="pointer-events-none absolute right-8 left-0 h-0.5"
                style={{ top: "5.2rem", background: "var(--chart-line)" }}
              />
              {species.map((taxon) => (
                <div key={taxon.id} className="flex w-[4.5rem] shrink-0 flex-col items-center">
                  <div className="flex h-16 items-end justify-center">
                    <TaxonPortrait
                      taxon={taxon}
                      size={52}
                      direct
                      label={`${t.cladogram.portrait}: ${taxon.name}`}
                      onOpen={() => onOpen(taxon.id)}
                      accent={markColor(taxon.id)}
                    />
                  </div>
                  <div className="h-3 w-px" style={{ background: "var(--chart-line)" }} />
                  <button
                    type="button"
                    onClick={() => onOpen(taxon.id)}
                    aria-label={taxon.name}
                    className="relative z-10 h-3.5 w-3.5 rounded-full border-2"
                    style={{ background: markColor(taxon.id) ?? "var(--leaf)", borderColor: "var(--chart-paper)" }}
                  />
                  <div className="h-2 w-px" style={{ background: "var(--chart-line)" }} />
                  <button
                    type="button"
                    onClick={() => onOpen(taxon.id)}
                    aria-label={displayName(taxon.name)}
                    className="relative mt-1 block w-full"
                    style={{ height: Math.max(88, Math.ceil(displayName(taxon.name).length * 7.6)) }}
                  >
                    <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 text-[13px] leading-none whitespace-nowrap text-ink italic">
                      {displayName(taxon.name)}
                    </span>
                  </button>
                </div>
              ))}
              {rest > 0 ? (
                <div className="flex w-[4.5rem] shrink-0 flex-col items-center">
                  <div className="h-16" />
                  <div className="h-3" />
                  <button
                    ref={counter}
                    type="button"
                    onClick={() => void more()}
                    disabled={busy}
                    aria-label={fill(t.cladogram.moreSpecies, { n: rest })}
                    className="relative z-10 grid h-11 min-w-11 place-items-center rounded-full px-2 text-sm font-bold disabled:opacity-60"
                    style={{ background: "var(--chart-street)", color: "#10211a" }}
                  >
                    {rest}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
          {busy && species.length === 0 ? <p className="px-2 py-6 text-sm text-muted">{t.cladogram.resolving}</p> : null}
        </div>
      </div>
    </div>
  );
}
