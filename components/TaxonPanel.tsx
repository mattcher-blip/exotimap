"use client";

import type { ReactNode } from "react";
import { useRef, useState } from "react";
import { descendantSpecies, isCollapsible } from "@/lib/cladogram-layout";
import {
  GRAFT_STATUS_LABEL,
  RANK_LABEL,
  VIGOR_LABEL,
  italicName,
  rootstocksFor,
  scionsFor,
  siblingCandidates,
  taxonById,
  type GraftingStatus,
  type TaxonRecord,
} from "@/lib/cladogramData";

const DWC_STATUS: Record<"accepted" | "synonym", string> = {
  accepted: "Akzeptiert",
  synonym: "Synonym",
};

export type PanelTab = "overview" | "graft";

const STATUS_CLASS: Record<GraftingStatus, string> = {
  proven: "bg-sage text-forest",
  experimental: "bg-gold-soft text-gold",
  incompatible: "bg-[#f3e4df] text-[#6e3b32]",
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
  const dwc = taxon.dwc;
  if (!dwc) return null;
  const rows = [
    ["Wissenschaftlicher Name", dwc.scientificName],
    ["Autor", dwc.scientificNameAuthorship],
    ["Status", dwc.taxonomicStatus ? DWC_STATUS[dwc.taxonomicStatus] : undefined],
    ["Akzeptierter Name", dwc.acceptedNameUsage],
    ["Referenz-ID", dwc.taxonID],
    ["Nomenklatur-Code", dwc.nomenclaturalCode],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  if (rows.length === 0) return null;
  return (
    <details className="rounded-2xl border border-line bg-cream/80 px-3 py-2 text-xs leading-relaxed text-muted">
      <summary className="cursor-pointer font-semibold text-forest">Taxonomische Metadaten (Darwin Core)</summary>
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
  const taxon = taxonById(id);
  if (!taxon) return null;
  return (
    <button
      type="button"
      onClick={() => onOpen(id)}
      className="text-left text-forest underline-offset-4 hover:underline"
    >
      <span className={italicName(taxon.rank) ? "italic" : undefined}>{taxon.name}</span>
      {taxon.commonNames?.de ? <span className="text-muted"> · {taxon.commonNames.de}</span> : null}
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
  const rootstocks = rootstocksFor(taxon.id);
  const scions = scionsFor(taxon.id);
  const relatives = siblingCandidates(taxon.id);
  const names = [
    taxon.commonNames?.de ? `de ${taxon.commonNames.de}` : null,
    taxon.commonNames?.en ? `en ${taxon.commonNames.en}` : null,
    taxon.commonNames?.pt ? `pt ${taxon.commonNames.pt}` : null,
  ].filter(Boolean);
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
    taxon.summary ||
      taxon.synonyms?.length ||
      names.length ||
      taxon.origin ||
      taxon.growthHabit ||
      taxon.minTempC ||
      taxon.fruitNotes ||
      taxon.dwc,
  );

  return (
    <aside className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-end p-0 sm:p-3">
      <div
        className="pointer-events-auto flex max-h-[min(48vh,28rem)] w-full flex-col overflow-hidden rounded-t-3xl border border-line bg-paper/98 shadow-[0_18px_40px_-24px_rgba(26,60,48,0.5)] sm:max-h-[calc(100%-0.5rem)] sm:w-[23.5rem] sm:rounded-3xl"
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
                <Badge className="bg-sage text-forest">{RANK_LABEL[taxon.rank]}</Badge>
                {taxon.cladeLabel ? <Badge className="bg-gold-soft text-gold">{taxon.cladeLabel}</Badge> : null}
              </div>
              <h2 className={`mt-2 font-serif text-2xl leading-tight text-forest ${italicName(taxon.rank) ? "italic" : ""}`}>
                {taxon.name}
              </h2>
              {species > 0 ? (
                <p className="mt-1 text-sm text-muted">
                  {species} {species === 1 ? "Art" : "Arten"} in dieser Klade
                </p>
              ) : null}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-11 rounded-full px-2 py-1 text-sm text-muted hover:text-forest"
              >
                Schließen
              </button>
              {collapsible && onToggleBranch ? (
                <button
                  type="button"
                  onClick={onToggleBranch}
                  className="min-h-11 rounded-full border border-line bg-cream px-3 text-xs font-semibold text-forest"
                >
                  {branchCollapsed ? "Ast ausklappen" : "Ast einklappen"}
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex gap-1 px-3 pt-3" role="tablist" aria-label="Angaben zum Taxon">
          {(
            [
              ["overview", "Übersicht"],
              ["graft", "Veredelung"],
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
                {lineage.map((node, index) => (
                  <span key={node.id}>
                    {index > 0 ? " › " : null}
                    {node.id === taxon.id ? (
                      <span className="text-forest">{node.commonNames?.de ?? node.name}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpen(node.id, "overview")}
                        className="text-forest underline-offset-4 hover:underline"
                      >
                        {node.commonNames?.de ?? node.name}
                      </button>
                    )}
                  </span>
                ))}
              </p>
              {taxon.summary ? <p className="text-ink">{taxon.summary}</p> : null}
              {names.length > 0 ? <Field label="Trivialnamen" value={names.join(" · ")} /> : null}
              {taxon.synonyms?.length ? <Field label="Synonyme" value={taxon.synonyms.join(", ")} /> : null}
              <Field label="Herkunft" value={taxon.origin} />
              <Field label="Wuchs" value={taxon.growthHabit} />
              <Field label="Kältetoleranz" value={taxon.minTempC} />
              <Field label="Frucht und Samen" value={taxon.fruitNotes} />
              {taxon.mya <= 0 ? (
                <p className="text-muted">Heute lebende Gruppe</p>
              ) : (
                <p className="text-muted">vor rund {taxon.mya} Mio. Jahren</p>
              )}
              {hasProfile ? null : (
                <p className="text-muted">Für diesen Knoten sind noch keine weiteren Angaben hinterlegt.</p>
              )}
              <DarwinCoreDetails taxon={taxon} />
            </>
          ) : (
            <>
              {taxon.graftingNotes ? <p className="text-ink">{taxon.graftingNotes}</p> : null}
              <section className="space-y-2">
                <h3 className="font-serif text-lg text-forest">Geeignete Unterlagen (Edelreis auf …)</h3>
                {rootstocks.length === 0 ? (
                  <p className="text-muted">Keine direkte Unterlage im Datenmodell.</p>
                ) : (
                  <ul className="space-y-2">
                    {rootstocks.map((relation) => (
                      <li key={`${relation.scionId}-${relation.rootstockId}`} className="rounded-2xl border border-line px-3 py-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <TaxonLink id={relation.rootstockId} onOpen={(id) => onOpen(id, "graft")} />
                          <Badge className={STATUS_CLASS[relation.status]}>{GRAFT_STATUS_LABEL[relation.status]}</Badge>
                        </div>
                        {relation.vigorEffect ? <p className="mt-1 text-muted">{VIGOR_LABEL[relation.vigorEffect]}</p> : null}
                        {relation.method ? <p className="text-ink">{relation.method}</p> : null}
                        {relation.notes ? <p className="text-muted">{relation.notes}</p> : null}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section className="space-y-2">
                <h3 className="font-serif text-lg text-forest">Bewährt als Unterlage für …</h3>
                {scions.length === 0 ? (
                  <p className="text-muted">Kein Edelreis verweist auf diesen Knoten.</p>
                ) : (
                  <ul className="space-y-2">
                    {scions.map((relation) => (
                      <li key={`${relation.scionId}-${relation.rootstockId}-scion`} className="rounded-2xl border border-line px-3 py-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <TaxonLink id={relation.scionId} onOpen={(id) => onOpen(id, "graft")} />
                          <Badge className={STATUS_CLASS[relation.status]}>{GRAFT_STATUS_LABEL[relation.status]}</Badge>
                        </div>
                        {relation.vigorEffect ? <p className="mt-1 text-muted">{VIGOR_LABEL[relation.vigorEffect]}</p> : null}
                        {relation.method ? <p className="text-ink">{relation.method}</p> : null}
                        {relation.notes ? <p className="text-muted">{relation.notes}</p> : null}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section className="space-y-2">
                <h3 className="font-serif text-lg text-forest">Nahe Verwandte (Kladen-Kandidaten)</h3>
                {relatives.length === 0 ? (
                  <p className="text-muted">
                    Keine weiteren Geschwister ohne direkte Veredelungsangabe. Neue Testpartner lassen sich im
                    Datenmodell ergänzen.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {relatives.map((relative) => (
                      <li key={relative.id}>
                        <TaxonLink id={relative.id} onOpen={(id) => onOpen(id, "graft")} />
                        <span className="text-muted"> · {RANK_LABEL[relative.rank]}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
          <p className="text-xs leading-relaxed text-muted">
            Vereinfachtes Beispielkladogramm. Veredelungsangaben sind lokale Beispiele, keine Kulturanleitung.
          </p>
        </div>
      </div>
    </aside>
  );
}
