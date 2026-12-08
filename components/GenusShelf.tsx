"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePrefs } from "@/components/Preferences";
import { TaxonPortrait } from "@/components/PlantDetailModal";
import { markColor } from "@/lib/familyColor";
import { displayName } from "@/lib/cladogram-layout";
import { fill } from "@/lib/i18n";
import { taxonById } from "@/lib/cladogramData";
import {
  genusHydrateIds,
  genusHydrateRest,
  hydrateGenusBatch,
} from "@/lib/genusHydrate";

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
  const [ids, setIds] = useState<string[]>(() => genusHydrateIds(genusId));
  const [rest, setRest] = useState(() => genusHydrateRest(genusId));
  const [busy, setBusy] = useState(() => genusHydrateIds(genusId).length === 0);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !suspendEscape) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, suspendEscape]);

  useEffect(() => {
    const stored = genusHydrateIds(genusId);
    if (stored.length > 0) {
      setIds(stored);
      setRest(genusHydrateRest(genusId));
      setBusy(false);
      return;
    }
    let alive = true;
    setBusy(true);
    void hydrateGenusBatch(genusId)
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
      const batch = await hydrateGenusBatch(genusId);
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
