"use client";

import { useEffect, useId, useState } from "react";
import { LeafMark } from "@/components/LeafMark";
import { usePrefs } from "@/components/Preferences";
import { lineageOf } from "@/lib/cladogram-layout";
import {
  commonName,
  italicName,
  taxonById,
  taxonImage,
  textByLang,
  type TaxonRecord,
} from "@/lib/cladogramData";

export function TaxonPortrait({
  taxon,
  size,
  caption,
  label,
  onOpen,
}: {
  taxon: TaxonRecord;
  size: number;
  caption?: string;
  label: string;
  onOpen: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const src = taxonImage(taxon);
  return (
    <button
      type="button"
      title={taxon.name}
      aria-label={label}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        event.stopPropagation();
        onOpen();
      }}
      className="pointer-events-auto flex flex-col items-center"
      style={{ width: size }}
    >
      <span
        className="flex items-center justify-center overflow-hidden rounded-xl border border-line bg-cream text-leaf shadow-sm"
        style={{ width: size, height: size }}
      >
        {src && !failed ? (
          <img src={src} alt="" className="h-full w-full object-cover" onError={() => setFailed(true)} />
        ) : (
          <LeafMark className={size >= 48 ? "h-7 w-7" : "h-4 w-4"} />
        )}
      </span>
      {caption ? (
        <span
          className="mt-0.5 w-full truncate text-center text-[10px] font-semibold leading-tight text-forest"
          style={{ fontStyle: italicName(taxon.rank) ? "italic" : "normal" }}
        >
          {caption}
        </span>
      ) : null}
    </button>
  );
}

function Section({ title, children }: { title: string; children: string }) {
  return (
    <section>
      <h3 className="text-xs font-semibold tracking-[0.12em] text-leaf uppercase">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink">{children}</p>
    </section>
  );
}

export function PlantDetailModal({ taxonId, onClose }: { taxonId: string; onClose: () => void }) {
  const { locale, t } = usePrefs();
  const titleId = useId();
  const taxon = taxonById(taxonId);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  if (!taxon) return null;
  const src = !failed ? taxonImage(taxon) : undefined;
  const common = commonName(taxon, locale);
  const lineage = lineageOf(taxon.id)
    .map((node) => taxonById(node.id))
    .filter((item): item is TaxonRecord => Boolean(item));
  const family = lineage.find((item) => item.rank === "family");
  const features = textByLang(locale, taxon.descriptions, taxon.summary);
  const growth = textByLang(locale, taxon.growthHabitByLang, taxon.growthHabit);
  const fruit = textByLang(locale, taxon.fruitNotesByLang, taxon.fruitNotes);
  const rank = t.ranks[taxon.rank] ?? taxon.cladeLabel ?? taxon.rank;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-6"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="surface flex max-h-[min(92dvh,46rem)] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-leaf uppercase">{rank}</p>
            <h2
              id={titleId}
              className={`mt-1 text-2xl font-semibold tracking-tight text-balance text-ink ${italicName(taxon.rank) ? "italic" : ""}`}
            >
              {taxon.name}
            </h2>
            {common !== taxon.name ? <p className="mt-1 text-sm text-muted">{common}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-forest hover:border-forest"
          >
            {t.panel.close}
          </button>
        </div>
        <div className="overflow-y-auto px-5 pt-5 pb-8">
          <figure>
            {src ? (
              <img src={src} alt={taxon.name} className="aspect-[4/3] w-full rounded-3xl border border-line object-cover" onError={() => setFailed(true)} />
            ) : (
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-3xl border border-line bg-cream text-leaf">
                <LeafMark className="h-14 w-14" />
                <figcaption className="text-sm text-muted">{t.cladogram.noPortrait}</figcaption>
              </div>
            )}
          </figure>
          <div className="mt-5 space-y-4">
            {family ? (
              <p className="text-sm text-ink">
                <span className="text-muted">{t.ranks.family}: </span>
                {family.name}
              </p>
            ) : null}
            {lineage.length > 1 ? (
              <section>
                <h3 className="text-xs font-semibold tracking-[0.12em] text-leaf uppercase">{t.cladogram.taxonomy}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">
                  {lineage.map((item, index) => (
                    <span key={item.id}>
                      {index > 0 ? <span className="text-muted"> › </span> : null}
                      <span className={italicName(item.rank) ? "italic" : ""}>{item.name}</span>
                    </span>
                  ))}
                </p>
              </section>
            ) : null}
            {features ? <Section title={t.cladogram.features}>{features}</Section> : null}
            {growth ? <Section title={t.panel.growth}>{growth}</Section> : null}
            {taxon.origin ? <Section title={t.panel.origin}>{taxon.origin}</Section> : null}
            {fruit ? <Section title={t.panel.fruit}>{fruit}</Section> : null}
            {taxon.minTempC ? <Section title={t.panel.cold}>{taxon.minTempC}</Section> : null}
            {taxon.graftingNotes ? <Section title={t.panel.graft}>{taxon.graftingNotes}</Section> : null}
            <p className="text-xs leading-relaxed text-muted">{t.panel.disclaimer}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
