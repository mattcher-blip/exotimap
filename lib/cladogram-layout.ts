import { TAXA, TAXON_INDEX, type TaxonRank, type TaxonRecord } from "@/lib/cladogramData";

export type CladeNode = {
  id: string;
  parentId: string | null;
  name: string;
  common: string;
  rank: TaxonRank;
  mya: number;
  summary: string;
  x: number;
  y: number;
  tip: boolean;
  collapsed: boolean;
  hiddenSpecies: number;
  hiddenTips: number;
};

export type CladeEdge = {
  id: string;
  targetId: string;
  d: string;
};

export type TimeMark = {
  id: string;
  label: string;
  x: number;
};

export type CladogramModel = {
  nodes: CladeNode[];
  edges: CladeEdge[];
  marks: TimeMark[];
  rootId: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  leafGap: number;
};

const MAX_MYA = 480;
const X_START = 168;
const X_END = 3720;
const Y_START = 132;
/** Ab hier wird die Zeitachse gestreckt, damit die jungen Eugenia-Ränge Platz haben. */
const RECENT_MYA = 80;
const DEEP_FRACTION = 0.36;

function leafGapFor(leafCount: number) {
  const readableScale = 1.15;
  const clearancePx = 128;
  const base = Math.ceil(clearancePx / readableScale);
  const extra = Math.round(Math.min(18, leafCount / 8));
  return base + extra;
}

const TIME_MARKS: { id: string; mya: number; label: string }[] = [
  { id: "m400", mya: 400, label: "400" },
  { id: "m300", mya: 300, label: "300" },
  { id: "m200", mya: 200, label: "200" },
  { id: "m100", mya: 100, label: "100" },
  { id: "m0", mya: 0, label: "Heute" },
];

function xOf(mya: number) {
  const width = X_END - X_START;
  if (mya >= RECENT_MYA) {
    const t = (MAX_MYA - mya) / (MAX_MYA - RECENT_MYA);
    return X_START + t * width * DEEP_FRACTION;
  }
  const t = (RECENT_MYA - mya) / RECENT_MYA;
  return X_START + width * DEEP_FRACTION + t * width * (1 - DEEP_FRACTION);
}

function tipCount(taxon: TaxonRecord): number {
  const children = childrenOf(taxon.id);
  if (children.length === 0) return 1;
  return children.reduce((sum, child) => sum + tipCount(child), 0);
}

function roundedBranch(x1: number, y1: number, elbow: number, x2: number, y2: number) {
  if (Math.abs(y1 - y2) < 0.5) return `M ${x1} ${y1} H ${x2}`;
  const dir = y2 > y1 ? 1 : -1;
  const room = Math.min(
    14,
    Math.abs(y2 - y1) / 2,
    Math.abs(elbow - x1) / 2,
    Math.max(0, x2 - elbow) / 2,
  );
  if (room < 2) return `M ${x1} ${y1} H ${elbow} V ${y2} H ${x2}`;
  return [
    `M ${x1} ${y1}`,
    `H ${elbow - room}`,
    `Q ${elbow} ${y1} ${elbow} ${y1 + dir * room}`,
    `V ${y2 - dir * room}`,
    `Q ${elbow} ${y2} ${elbow + room} ${y2}`,
    `H ${x2}`,
  ].join(" ");
}

function childrenOf(parentId: string | null) {
  return TAXA.filter((taxon) => taxon.parentId === parentId);
}

const DESCENDANT_SPECIES = new Map<string, number>();

function tallySpecies(taxon: TaxonRecord): number {
  const children = childrenOf(taxon.id);
  const nested = children.reduce((sum, child) => sum + tallySpecies(child), 0);
  DESCENDANT_SPECIES.set(taxon.id, nested);
  return nested + (taxon.rank === "species" ? 1 : 0);
}

function toNode(
  taxon: TaxonRecord,
  x: number,
  y: number,
  tip: boolean,
  collapsed = false,
  hiddenSpecies = 0,
  hiddenTips = 0,
): CladeNode {
  return {
    id: taxon.id,
    parentId: taxon.parentId,
    name: taxon.name,
    common: taxon.commonNames?.de ?? taxon.commonNames?.en ?? taxon.name,
    rank: taxon.rank,
    mya: taxon.mya,
    summary: taxon.summary,
    x,
    y,
    tip,
    collapsed,
    hiddenSpecies,
    hiddenTips,
  };
}

type Built = { id: string; x: number; y: number };

const EMPTY_COLLAPSED = new Set<string>();

export function layoutTree(collapsed: ReadonlySet<string> = EMPTY_COLLAPSED): CladogramModel {
  const roots = childrenOf(null);
  if (roots.length !== 1) {
    throw new Error("Das Kladogramm braucht genau eine Wurzel.");
  }
  const nodes: CladeNode[] = [];
  const edges: CladeEdge[] = [];
  let leaf = 0;

  function countVisibleTips(taxon: TaxonRecord): number {
    const children = childrenOf(taxon.id);
    if (children.length === 0 || collapsed.has(taxon.id)) return 1;
    return children.reduce((sum, child) => sum + countVisibleTips(child), 0);
  }

  const LEAF_GAP = leafGapFor(countVisibleTips(roots[0]));

  function walk(taxon: TaxonRecord, parentMya: number): Built {
    if (taxon.mya > parentMya) {
      throw new Error(`Zeitfolge stimmt nicht: ${taxon.id} liegt vor dem Elternknoten.`);
    }
    const x = xOf(taxon.mya);
    const children = childrenOf(taxon.id);
    const fold = children.length > 0 && collapsed.has(taxon.id);
    if (children.length === 0 || fold) {
      const y = Y_START + leaf * LEAF_GAP;
      leaf += 1;
      nodes.push(
        toNode(
          taxon,
          x,
          y,
          true,
          fold,
          fold ? (DESCENDANT_SPECIES.get(taxon.id) ?? 0) : 0,
          fold ? tipCount(taxon) : 0,
        ),
      );
      return { id: taxon.id, x, y };
    }

    const built = children.map((child) => walk(child, taxon.mya));
    const y = (built[0].y + built[built.length - 1].y) / 2;
    nodes.push(toNode(taxon, x, y, false));

    const minChildX = Math.min(...built.map((child) => child.x));
    const gap = Math.max(0, minChildX - x);
    const offset = Math.max(8, Math.min(gap * 0.42, 140, Math.max(8, gap - 8)));
    const elbow = x + offset;
    for (const child of built) {
      edges.push({
        id: `${taxon.id}-${child.id}`,
        targetId: child.id,
        d: roundedBranch(x, y, elbow, child.x, child.y),
      });
    }
    return { id: taxon.id, x, y };
  }

  walk(roots[0], Number.POSITIVE_INFINITY);

  const lastY = Y_START + Math.max(0, leaf - 1) * LEAF_GAP;
  return {
    nodes,
    edges,
    marks: TIME_MARKS.map((mark) => ({
      id: mark.id,
      label: mark.label,
      x: xOf(mark.mya),
    })),
    rootId: roots[0].id,
    minX: 36,
    maxX: X_END + 12,
    minY: 28,
    maxY: lastY + 56,
    leafGap: LEAF_GAP,
  };
}

const rootTaxon = TAXA.find((taxon) => taxon.parentId === null);
if (rootTaxon) tallySpecies(rootTaxon);

export function descendantSpecies(id: string) {
  return DESCENDANT_SPECIES.get(id) ?? 0;
}

export function isCollapsible(id: string) {
  return childrenOf(id).length > 0;
}

export const CLADOGRAM = layoutTree();

export const CLADOGRAM_INDEX = new Map(CLADOGRAM.nodes.map((node) => [node.id, node]));

export function lineageOf(id: string) {
  const chain: CladeNode[] = [];
  const seen = new Set<string>();
  let current = CLADOGRAM_INDEX.get(id);
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    chain.push(current);
    current = current.parentId ? CLADOGRAM_INDEX.get(current.parentId) : undefined;
  }
  return chain.reverse();
}

export function labelPriority(node: CladeNode, highlighted = false) {
  if (node.id === "embryophyta") return 100;
  if (node.id === "eugenia") return 96;
  if (node.id === "myrtaceae") return 92;
  if (
    node.id === "angiospermae" ||
    node.id === "spermatophyta" ||
    node.id === "tracheophyta" ||
    node.id === "bryophyta"
  ) {
    return 84;
  }
  if (highlighted && node.rank === "clade") return 72;
  if (node.rank === "clade") return 62;
  if (node.rank === "family" || node.rank === "subfamily") return 52;
  if (node.rank === "genus" || node.rank === "subgenus" || node.rank === "section") return 30;
  return 12;
}

export function wantsLabel(node: CladeNode, scale: number, highlighted = false) {
  const priority = labelPriority(node, highlighted);
  if (priority >= 84) return true;
  if (scale >= 0.58 && priority >= 62) return true;
  if (scale >= 0.9 && priority >= 46) return true;
  if (scale >= 1.15 && priority >= 30) return true;
  return scale >= 1.15;
}

export function taxonOf(id: string) {
  const taxon = TAXON_INDEX.get(id);
  if (!taxon) throw new Error(`Unbekanntes Taxon: ${id}`);
  return taxon;
}
