"use client";

import type { ReactNode } from "react";
import { useRef, useState } from "react";
import { descendantSpecies, isCollapsible } from "@/lib/cladogram-layout";
import { usePrefs } from "@/components/Preferences";
import {
  commonName,
  italicName,
  rootstocksFor,
  scionsFor,
  siblingCandidates,
  taxonById,
  textByLang,
  type GraftingStatus,
  type TaxonRecord,
} from "@/lib/cladogramData";
import { fill } from "@/lib/i18n";

export type PanelTab = "overview" | "graft";

const STATUS_CLASS: Record<GraftingStatus, string> = {
  proven: "bg-sage text-leaf",
  experimental: "bg-gold-soft text-gold",
  incompatible: "bg-danger-bg text-danger-ink",
};

function Badge({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${className}`}>
      {children}
    </span>
  );
}

function Field({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <p>
      <span className="text-muted">{label}: </span>
      <span className="text-ink">{value}</span>
    </p>
  );
}

function DarwinCoreDetails({ taxon }: { taxon: TaxonRecord }) {
  const { t } = usePrefs();
  const dwc = taxon.dwc;
  if (!dwc) return null;
  const status = dwc.taxonomicStatus === "accepted" ? t.panel.accepted : dwc.taxonomicStatus === "synonym" ? t.panel.synonym : undefined;
  const rows = [
    [t.panel.dwcName, dwc.scientificName],
    [t.panel.dwcAuthor, dwc.scientificNameAuthorship],
    [t.panel.dwcStatus, status],
    [t.panel.dwcAccepted, dwc.acceptedNameUsage],
    [t.panel.dwcId, dwc.taxonID],
    [t.panel.dwcCode, dwc.nomenclaturalCode],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  if (rows.length === 0) return null;
  return (
    <details className="surface rounded-2xl px-3 py-2 text-xs leading-relaxed text-muted">
      <summary className="cursor-pointer font-semibold text-forest">{t.panel.dwcTitle}</summary>
      <dl className="mt-2 space-y-1">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="inline text-muted">{label}: </dt>
            <dd className="inline text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function TaxonLink({
  id,
  onOpen,
}: {
  id: string;
  onOpen: (id: string) => void;
}) {
  const { locale } = usePrefs();
  const taxon = taxonById(id);
  if (!taxon) return null;
  const label = commonName(taxon, locale);
  return (
    <button
      type="button"
      onClick={() => onOpen(id)}
      className="text-left text-forest underline-offset-4 hover:underline"
    >
      <span className={italicName(taxon.rank) ? "italic" : undefined}>{taxon.name}</span>
      {label !== taxon.name ? <span className="text-muted"> · {label}</span> : null}
    </button>
  );
}

export function TaxonPanel({
  taxon,
  lineage,
  tab,
  onTab,
  onClose,
  onOpen,
  branchCollapsed = false,
  onToggleBranch,
}: {
  taxon: TaxonRecord;
  lineage: TaxonRecord[];
  tab: PanelTab;
  onTab: (tab: PanelTab) => void;
  onClose: () => void;
  onOpen: (id: string, tab?: PanelTab) => void;
  branchCollapsed?: boolean;
  onToggleBranch?: () => void;
}) {
  const { locale, t } = usePrefs();
  const rootstocks = rootstocksFor(taxon.id);
  const scions = scionsFor(taxon.id);
  const relatives = siblingCandidates(taxon.id);
  const names = (["de", "en", "pt", "es", "fr", "it"] as const)
    .map((code) => (taxon.commonNames?.[code] ? `${code} ${taxon.commonNames[code]}` : null))
    .filter(Boolean);
  const summary = textByLang(locale, taxon.descriptions, taxon.summary);
  const growth = textByLang(locale, taxon.growthHabitByLang, taxon.growthHabit);
  const fruit = textByLang(locale, taxon.fruitNotesByLang, taxon.fruitNotes);
  const species = descendantSpecies(taxon.id);
  const collapsible = isCollapsible(taxon.id);
  const dragStart = useRef<number | null>(null);
  const dragYRef = useRef(0);
  const [dragY, setDragY] = useState(0);

  function onHandleDown(event: React.PointerEvent<HTMLDivElement>) {
    if (window.innerWidth >= 640) return;
    if ((event.target as HTMLElement).closest("button")) return;
    dragStart.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onHandleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (dragStart.current === null) return;
    const next = Math.max(0, event.clientY - dragStart.current);
    dragYRef.current = next;
    setDragY(next);
  }

  function onHandleUp() {
    if (dragYRef.current > 72) onClose();
    dragStart.current = null;
    dragYRef.current = 0;
    setDragY(0);
  }

  const hasProfile = Boolean(
    summary ||
      taxon.synonyms?.length ||
      names.length ||
      taxon.origin ||
      growth ||
      taxon.minTempC ||
      fruit ||
      taxon.dwc,
  );

  return (
    <aside className="pointer-events-none absolute inset-x-0 top-14 bottom-0 z-20 flex items-end justify-end sm:top-16 sm:items-stretch sm:p-3">
      <div
        className="surface pointer-events-auto flex max-h-full w-full flex-col overflow-hidden rounded-t-3xl sm:w-[23.5rem] sm:rounded-3xl"
        style={dragY > 0 ? { transform: `translateY(${dragY}px)` } : undefined}
      >
        <div
          className="touch-none border-b border-line px-4 py-3"
          onPointerDown={onHandleDown}
          onPointerMove={onHandleMove}
          onPointerUp={onHandleUp}
          onPointerCancel={onHandleUp}
        >
          <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-line sm:hidden" aria-hidden="true" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap gap-1.5">
                <Badge className="bg-sage text-leaf">{t.ranks[taxon.rank] ?? taxon.rank}</Badge>
                {taxon.cladeLabel ? <Badge className="bg-gold-soft text-gold">{taxon.cladeLabel}</Badge> : null}
              </div>
              <h2 className={`mt-2 text-2xl leading-tight font-semibold tracking-tight text-ink ${italicName(taxon.rank) ? "italic" : ""}`}>
                {taxon.name}
              </h2>
              {species > 0 ? (
                <p className="mt-1 text-sm text-muted">
                  {fill(species === 1 ? t.panel.speciesOne : t.panel.speciesMany, { n: species })}
                </p>
              ) : null}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-11 rounded-full px-2 py-1 text-sm text-muted hover:text-forest"
              >
                {t.panel.close}
              </button>
              {collapsible && onToggleBranch ? (
                <button
                  type="button"
                  onClick={onToggleBranch}
                  className="min-h-11 rounded-full border border-line bg-cream px-3 text-xs font-semibold text-forest"
                >
                  {branchCollapsed ? t.panel.expand : t.panel.collapse}
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex gap-1 px-3 pt-3" role="tablist" aria-label={t.panel.tabs}>
          {(
            [
              ["overview", t.panel.overview],
              ["graft", t.panel.graft],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => onTab(id)}
              className={`min-h-10 flex-1 rounded-full text-sm font-semibold ${
                tab === id ? "bg-forest text-paper" : "text-forest hover:bg-sage"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-auto px-4 py-4 text-sm leading-relaxed" role="tabpanel">
          {tab === "overview" ? (
            <>
              <p className="text-xs leading-relaxed text-muted">
                {(lineage.findIndex((node) => node.rank === "family") >= 0
                  ? lineage.slice(lineage.findIndex((node) => node.rank === "family"))
                  : lineage
                ).map((node, index) => (
                  <span key={node.id}>
                    {index > 0 ? " › " : null}
                    {node.id === taxon.id ? (
                      <span className="text-forest">{commonName(node, locale)}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpen(node.id, "overview")}
                        className="text-forest underline-offset-4 hover:underline"
                      >
                        {commonName(node, locale)}
                      </button>
                    )}
                  </span>
                ))}
              </p>
              {summary ? <p className="text-ink">{summary}</p> : null}
              {names.length > 0 ? <Field label={t.panel.names} value={names.join(" · ")} /> : null}
              {taxon.synonyms?.length ? <Field label={t.panel.synonyms} value={taxon.synonyms.join(", ")} /> : null}
              <Field label={t.panel.origin} value={taxon.origin} />
              <Field label={t.panel.growth} value={growth} />
              <Field label={t.panel.cold} value={taxon.minTempC} />
              <Field label={t.panel.fruit} value={fruit} />
              {taxon.mya <= 0 ? (
                <p className="text-muted">{t.panel.living}</p>
              ) : (
                <p className="text-muted">{fill(t.panel.age, { n: taxon.mya })}</p>
              )}
              {hasProfile ? null : <p className="text-muted">{t.panel.empty}</p>}
              <DarwinCoreDetails taxon={taxon} />
            </>
          ) : (
            <>
              {taxon.graftingNotes ? <p className="text-ink">{taxon.graftingNotes}</p> : null}
              <section className="space-y-2">
                <h3 className="text-lg font-semibold tracking-tight text-ink">{t.panel.rootstocks}</h3>
                {rootstocks.length === 0 ? (
                  <p className="text-muted">{t.panel.noRootstock}</p>
                ) : (
                  <ul className="space-y-2">
                    {rootstocks.map((relation) => (
                      <li key={`${relation.scionId}-${relation.rootstockId}`} className="surface rounded-2xl px-3 py-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <TaxonLink id={relation.rootstockId} onOpen={(id) => onOpen(id, "graft")} />
                          <Badge className={STATUS_CLASS[relation.status]}>{t.graftStatus[relation.status]}</Badge>
                        </div>
                        {relation.vigorEffect ? <p className="mt-1 text-muted">{t.vigor[relation.vigorEffect]}</p> : null}
                        {relation.method ? <p className="text-ink">{relation.method}</p> : null}
                        {relation.notes ? <p className="text-muted">{relation.notes}</p> : null}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section className="space-y-2">
                <h3 className="text-lg font-semibold tracking-tight text-ink">{t.panel.scions}</h3>
                {scions.length === 0 ? (
                  <p className="text-muted">{t.panel.noScion}</p>
                ) : (
                  <ul className="space-y-2">
                    {scions.map((relation) => (
                      <li key={`${relation.scionId}-${relation.rootstockId}-scion`} className="surface rounded-2xl px-3 py-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <TaxonLink id={relation.scionId} onOpen={(id) => onOpen(id, "graft")} />
                          <Badge className={STATUS_CLASS[relation.status]}>{t.graftStatus[relation.status]}</Badge>
                        </div>
                        {relation.vigorEffect ? <p className="mt-1 text-muted">{t.vigor[relation.vigorEffect]}</p> : null}
                        {relation.method ? <p className="text-ink">{relation.method}</p> : null}
                        {relation.notes ? <p className="text-muted">{relation.notes}</p> : null}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section className="space-y-2">
                <h3 className="text-lg font-semibold tracking-tight text-ink">{t.panel.relatives}</h3>
                {relatives.length === 0 ? (
                  <p className="text-muted">{t.panel.noRelatives}</p>
                ) : (
                  <ul className="space-y-1.5">
                    {relatives.map((relative) => (
                      <li key={relative.id}>
                        <TaxonLink id={relative.id} onOpen={(id) => onOpen(id, "graft")} />
                        <span className="text-muted"> · {t.ranks[relative.rank] ?? relative.rank}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
          <p className="text-xs leading-relaxed text-muted">
            {t.panel.disclaimer}
          </p>
        </div>
      </div>
    </aside>
  );
}
