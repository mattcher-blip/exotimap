import { LAND_PLANTS, type Clade } from "@/lib/clades";

export type CladeNode = {
  id: string;
  parentId: string | null;
  name: string;
  common: string;
  rank: string;
  mya: number;
  summary: string;
  x: number;
  y: number;
  tip: boolean;
  focus: boolean;
};

export type CladeEdge = {
  id: string;
  d: string;
  focus: boolean;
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
  focusId: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  leafGap: number;
};

const MAX_MYA = 480;
const X_START = 168;
const X_END = 1680;
const Y_START = 132;
const LEAF_GAP = 86;

const TIME_MARKS: { id: string; mya: number; label: string }[] = [
  { id: "m400", mya: 400, label: "400" },
  { id: "m300", mya: 300, label: "300" },
  { id: "m200", mya: 200, label: "200" },
  { id: "m100", mya: 100, label: "100" },
  { id: "m0", mya: 0, label: "Heute" },
];

function xOf(mya: number) {
  return X_START + ((MAX_MYA - mya) / MAX_MYA) * (X_END - X_START);
}

function isFocusClade(clade: Clade): boolean {
  if (clade.id === "eugenia" || clade.id.startsWith("eugenia-")) return true;
  return clade.children?.some(isFocusClade) ?? false;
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

type Built = { id: string; x: number; y: number; focus: boolean };

function layoutTree(root: Clade): CladogramModel {
  const nodes: CladeNode[] = [];
  const edges: CladeEdge[] = [];
  let leaf = 0;

  function walk(clade: Clade, parentId: string | null, parentMya: number): Built {
    if (clade.mya > parentMya) {
      throw new Error(`Zeitfolge stimmt nicht: ${clade.id} liegt vor dem Elternknoten.`);
    }
    const x = xOf(clade.mya);
    const children = clade.children ?? [];
    if (children.length === 0) {
      const y = Y_START + leaf * LEAF_GAP;
      leaf += 1;
      const focus = isFocusClade(clade);
      nodes.push({
        id: clade.id,
        parentId,
        name: clade.name,
        common: clade.common,
        rank: clade.rank,
        mya: clade.mya,
        summary: clade.summary,
        x,
        y,
        tip: true,
        focus,
      });
      return { id: clade.id, x, y, focus };
    }

    const built = children.map((child) => walk(child, clade.id, clade.mya));
    const y = (built[0].y + built[built.length - 1].y) / 2;
    const focus = isFocusClade(clade);
    nodes.push({
      id: clade.id,
      parentId,
      name: clade.name,
      common: clade.common,
      rank: clade.rank,
      mya: clade.mya,
      summary: clade.summary,
      x,
      y,
      tip: false,
      focus,
    });

    const minChildX = Math.min(...built.map((child) => child.x));
    const gap = Math.max(0, minChildX - x);
    const offset = Math.max(8, Math.min(gap * 0.42, 90, Math.max(8, gap - 8)));
    const elbow = x + offset;
    for (const child of built) {
      edges.push({
        id: `${clade.id}-${child.id}`,
        d: roundedBranch(x, y, elbow, child.x, child.y),
        focus: child.focus,
      });
    }
    return { id: clade.id, x, y, focus };
  }

  walk(root, null, Number.POSITIVE_INFINITY);

  const lastY = Y_START + Math.max(0, leaf - 1) * LEAF_GAP;
  return {
    nodes,
    edges,
    marks: TIME_MARKS.map((mark) => ({
      id: mark.id,
      label: mark.label,
      x: xOf(mark.mya),
    })),
    rootId: root.id,
    focusId: "eugenia",
    minX: 36,
    maxX: X_END + 12,
    minY: 28,
    maxY: lastY + 56,
    leafGap: LEAF_GAP,
  };
}

export const CLADOGRAM = layoutTree(LAND_PLANTS);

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

export function labelPriority(node: CladeNode) {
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
  if (node.focus && node.rank === "Klade") return 72;
  if (node.rank === "Klade") return 62;
  if (node.rank === "Ordnung" || node.rank === "Familie") return 52;
  if (node.rank === "Klasse" || node.rank === "Unterklasse") return 46;
  if (node.rank === "Gattung") return 30;
  return 12;
}

export function wantsLabel(node: CladeNode, scale: number) {
  const priority = labelPriority(node);
  if (priority >= 84) return true;
  if (scale >= 0.58 && priority >= 62) return true;
  if (scale >= 0.9 && priority >= 46) return true;
  if (scale >= 1.15 && priority >= 30) return true;
  return scale >= 1.4;
}
