import { taxaCatalog, taxonById, type TaxonRank, type TaxonRecord } from "@/lib/cladogramData";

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
  remainder?: number;
};

export type Point = { x: number; y: number };

export type CladeEdge = {
  id: string;
  targetId: string;
  d: string;
  points: Point[];
};

export type TimeMark = {
  id: string;
  label: string;
  y: number;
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
  /** Geologische Höhe der gewählten Familie. Darüber staffeln sich die Ränge. */
  crownBaseY: number;
};

const MAX_MYA = 480;
/** Gegenwart oben, Basis unten. Die jungen Ränge bekommen den größeren Anteil der Höhe. */
const Y_TOP = 120;
const Y_BOTTOM = 3780;
const X_START = 240;
const RECENT_MYA = 80;
const DEEP_FRACTION = 0.36;
/** Abstand zwischen zwei Rängen oberhalb der Familie, groß genug für Name und Bild. */
export const CROWN_STEP = 78;

function leafGapFor(leafCount: number) {
  const base = 280;
  const extra = Math.round(Math.min(72, (leafCount / 3) * 0.3));
  return base + extra;
}

const TIME_MARKS: { id: string; mya: number; label: string }[] = [
  { id: "m400", mya: 400, label: "400" },
  { id: "m300", mya: 300, label: "300" },
  { id: "m200", mya: 200, label: "200" },
  { id: "m100", mya: 100, label: "100" },
  { id: "m0", mya: 0, label: "Heute" },
];

function yOf(mya: number) {
  const height = Y_BOTTOM - Y_TOP;
  if (mya >= RECENT_MYA) {
    const t = (MAX_MYA - mya) / (MAX_MYA - RECENT_MYA);
    return Y_BOTTOM - t * height * DEEP_FRACTION;
  }
  const t = (RECENT_MYA - mya) / RECENT_MYA;
  return Y_BOTTOM - height * DEEP_FRACTION - t * height * (1 - DEEP_FRACTION);
}

function tipCount(taxon: TaxonRecord): number {
  const children = childrenOf(taxon.id);
  if (children.length === 0) return 1;
  return children.reduce((sum, child) => sum + tipCount(child), 0);
}

function roundedBranch(x1: number, y1: number, elbow: number, x2: number, y2: number): { d: string; points: Point[] } {
  if (Math.abs(x1 - x2) < 0.5) {
    return { d: `M ${x1} ${y1} V ${y2}`, points: [{ x: x1, y: y1 }, { x: x2, y: y2 }] };
  }
  const dir = x2 > x1 ? 1 : -1;
  const room = Math.min(14, Math.abs(x2 - x1) / 2, Math.abs(y1 - elbow) / 2, Math.max(0, elbow - y2) / 2);
  if (room < 2) {
    return {
      d: `M ${x1} ${y1} V ${elbow} H ${x2} V ${y2}`,
      points: [
        { x: x1, y: y1 },
        { x: x1, y: elbow },
        { x: x2, y: elbow },
        { x: x2, y: y2 },
      ],
    };
  }
  return {
    d: [
      `M ${x1} ${y1}`,
      `V ${elbow + room}`,
      `Q ${x1} ${elbow} ${x1 + dir * room} ${elbow}`,
      `H ${x2 - dir * room}`,
      `Q ${x2} ${elbow} ${x2} ${elbow - room}`,
      `V ${y2}`,
    ].join(" "),
    points: [
      { x: x1, y: y1 },
      { x: x1, y: elbow + room },
      { x: x1 + dir * room, y: elbow },
      { x: x2 - dir * room, y: elbow },
      { x: x2, y: elbow - room },
      { x: x2, y: y2 },
    ],
  };
}

function childrenOf(parentId: string | null) {
  return taxaCatalog()
    .filter((taxon) => taxon.parentId === parentId && !taxon.shelf)
    .sort((a, b) => Number(Boolean(a.remainder)) - Number(Boolean(b.remainder)));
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
    remainder: taxon.remainder,
  };
}

type Built = { id: string; x: number; y: number };

const EMPTY_COLLAPSED = new Set<string>();

function retainedIds(focusId: string) {
  if (!taxonById(focusId)) return null;
  const keep = new Set<string>();
  let current = taxonById(focusId);
  while (current) {
    keep.add(current.id);
    current = current.parentId ? taxonById(current.parentId) : undefined;
  }
  const stack = [focusId];
  while (stack.length > 0) {
    const id = stack.pop();
    if (!id) continue;
    for (const child of childrenOf(id)) {
      if (keep.has(child.id)) continue;
      keep.add(child.id);
      stack.push(child.id);
    }
  }
  return keep;
}

export function layoutTree(
  collapsed: ReadonlySet<string> = EMPTY_COLLAPSED,
  focusId?: string,
  spacing?: { leaf?: number; crown?: number; time?: number },
): CladogramModel {
  const retain = focusId ? retainedIds(focusId) : null;
  const childList = (id: string) => {
    const children = childrenOf(id);
    return retain ? children.filter((child) => retain.has(child.id)) : children;
  };
  const roots = childrenOf(null);
  if (roots.length !== 1) {
    throw new Error("Das Kladogramm braucht genau eine Wurzel.");
  }
  const nodes: CladeNode[] = [];
  const edges: CladeEdge[] = [];
  let leaf = 0;

  function countVisibleTips(taxon: TaxonRecord): number {
    const children = childList(taxon.id);
    const real = children.filter((child) => !child.remainder);
    if (real.length === 0 || collapsed.has(taxon.id)) return 1;
    return children.reduce((sum, child) => sum + countVisibleTips(child), 0);
  }

  const leafScale = spacing?.leaf ?? 1;
  const crownStep = CROWN_STEP * (spacing?.crown ?? 1);
  const timeScale = spacing?.time ?? 1;
  const yAt = (mya: number) => {
    const y = yOf(mya);
    return Y_BOTTOM - (Y_BOTTOM - y) * timeScale;
  };
  const LEAF_GAP = Math.max(96, Math.round(leafGapFor(countVisibleTips(roots[0])) * leafScale));
  let crownBaseY = Number.NEGATIVE_INFINITY;

  function walk(taxon: TaxonRecord, parentMya: number, crownParentY: number | null, siblingIndex = 0, siblingCount = 1): Built {
    if (taxon.mya > parentMya) {
      throw new Error(`Zeitfolge stimmt nicht: ${taxon.id} liegt vor dem Elternknoten.`);
    }
    // Viele Geschwister sonst auf einer Linie: auf vier Etagen staffeln, kleine Gruppen wie bei Myrtaceae bleiben liegen.
    const stair = crownParentY !== null && siblingCount >= 8 ? (siblingIndex % 4) * Math.round(crownStep * 0.55) : 0;
    const y = crownParentY === null ? yAt(taxon.mya) : crownParentY - crownStep - stair;
    if (taxon.rank === "family") crownBaseY = Math.max(crownBaseY, y);
    const nextCrown = taxon.rank === "family" || crownParentY !== null ? y : null;
    const children = childList(taxon.id);
    const real = children.filter((child) => !child.remainder);
    const fold = real.length > 0 && collapsed.has(taxon.id);
    if (real.length === 0 || fold) {
      const x = X_START + leaf * LEAF_GAP;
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
      if (!fold) {
        for (const extra of children) {
          if (!extra.remainder) continue;
          const ex = x + Math.round(LEAF_GAP * 0.42);
          const ey = y + 52;
          nodes.push(toNode(extra, ex, ey, true));
          const branch = roundedBranch(x, y, y + 24, ex, ey);
          edges.push({
            id: `${taxon.id}-${extra.id}`,
            targetId: extra.id,
            d: branch.d,
            points: branch.points,
          });
        }
      }
      return { id: taxon.id, x, y };
    }

    let placedReal = 0;
    const built = children.map((child) => {
      const index = child.remainder ? 0 : placedReal++;
      const count = child.remainder ? 1 : real.length;
      return walk(child, taxon.mya, nextCrown, index, count);
    });
    const x = (built[0].x + built[built.length - 1].x) / 2;
    nodes.push(toNode(taxon, x, y, false));

    const nearestChildY = Math.max(...built.map((child) => child.y));
    const gap = Math.max(0, y - nearestChildY);
    const offset = gap <= 18 ? gap * 0.45 : Math.min(gap * 0.42, 140, gap - 10);
    const elbow = y - offset;
    for (const child of built) {
      const branch = roundedBranch(x, y, elbow, child.x, child.y);
      edges.push({
        id: `${taxon.id}-${child.id}`,
        targetId: child.id,
        d: branch.d,
        points: branch.points,
      });
    }
    return { id: taxon.id, x, y };
  }

  walk(roots[0], Number.POSITIVE_INFINITY, null);

  const lastX = X_START + Math.max(0, leaf - 1) * LEAF_GAP;
  const nodeTop = nodes.reduce((top, node) => Math.min(top, node.y), Y_TOP);
  if (crownBaseY === Number.NEGATIVE_INFINITY) crownBaseY = nodeTop;
  return {
    nodes,
    edges,
    marks: TIME_MARKS.map((mark) => ({
      id: mark.id,
      label: mark.label,
      y: yAt(mark.mya),
    })),
    rootId: roots[0].id,
    minX: 48,
    maxX: lastX + 72,
    minY: Math.min(Y_TOP - 36, nodeTop) - 48,
    maxY: Y_BOTTOM + 48,
    leafGap: LEAF_GAP,
    crownBaseY,
  };
}

const rootTaxon = taxaCatalog().find((taxon) => taxon.parentId === null);
if (rootTaxon) tallySpecies(rootTaxon);

export function descendantSpecies(id: string) {
  return DESCENDANT_SPECIES.get(id) ?? 0;
}

export function isCollapsible(id: string) {
  return childrenOf(id).length > 0;
}

export const CLADOGRAM = layoutTree();

export const CLADOGRAM_INDEX = new Map(CLADOGRAM.nodes.map((node) => [node.id, node]));

export function pointAlong(points: Point[], t: number): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1 || t <= 0) return points[0];
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    total += Math.hypot(points[index].x - points[index - 1].x, points[index].y - points[index - 1].y);
  }
  let remain = total * Math.min(1, t);
  for (let index = 1; index < points.length; index += 1) {
    const dx = points[index].x - points[index - 1].x;
    const dy = points[index].y - points[index - 1].y;
    const segment = Math.hypot(dx, dy);
    if (remain <= segment || index === points.length - 1) {
      const share = segment === 0 ? 0 : Math.min(1, remain / segment);
      return { x: points[index - 1].x + dx * share, y: points[index - 1].y + dy * share };
    }
    remain -= segment;
  }
  return points[points.length - 1];
}

/** Nachkommen eines Knotens, ohne den Knoten selbst. */
export function descendantIds(nodes: { id: string; parentId: string | null }[], rootId: string | null) {
  const children = new Map<string, string[]>();
  for (const node of nodes) {
    if (!node.parentId) continue;
    const list = children.get(node.parentId);
    if (list) list.push(node.id);
    else children.set(node.parentId, [node.id]);
  }
  const ids = new Set<string>();
  if (!rootId) return ids;
  const stack = [...(children.get(rootId) ?? [])];
  while (stack.length > 0) {
    const id = stack.pop();
    if (!id || ids.has(id)) continue;
    ids.add(id);
    for (const child of children.get(id) ?? []) stack.push(child);
  }
  return ids;
}

const INTRO_HOLD = 1200;
const INTRO_RIDE = 4200;
const INTRO_FADE = 1200;
const INTRO_SETTLE = 2800;
/** Die Pause und der Anfang der Fahrt entfallen, damit der Startausschnitt früher da ist. */
const INTRO_SKIP = 3000;

export function easeInOut(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 2 * x * x : 1 - ((-2 * x + 2) ** 2) / 2;
}

/** Vier Phasen: Pause, Fahrt, Orange ausblenden, dann Zoom auf den Startausschnitt. */
export function introClock(elapsed: number) {
  const time = Math.max(0, elapsed) + INTRO_SKIP;
  const holdEnd = INTRO_HOLD;
  const rideEnd = holdEnd + INTRO_RIDE;
  const fadeEnd = rideEnd + INTRO_FADE;
  const total = fadeEnd + INTRO_SETTLE;
  if (time >= total) return { phase: 4 as const, ride: 1, settle: 1, orange: 0, done: true };
  if (time < holdEnd) return { phase: 1 as const, ride: 0, settle: 0, orange: 0, done: false };
  if (time < rideEnd) {
    const ride = (time - holdEnd) / INTRO_RIDE;
    return { phase: 2 as const, ride, settle: 0, orange: Math.min(1, ride / 0.08), done: false };
  }
  if (time < fadeEnd) {
    const fade = (time - rideEnd) / INTRO_FADE;
    const smooth = fade * fade * (3 - 2 * fade);
    return { phase: 3 as const, ride: 1, settle: 0, orange: 1 - smooth, done: false };
  }
  const settle = (time - fadeEnd) / INTRO_SETTLE;
  return { phase: 4 as const, ride: 1, settle, orange: 0, done: false };
}

/** Weg von einem oberen Bild entlang der Linie hinunter zur Familie, ohne Suchmarkierung. */
export function openingRide(model: CladogramModel, focusId: string): Point[] {
  const family = model.nodes.find((node) => node.id === focusId) ?? model.nodes.find((node) => node.rank === "family");
  if (!family) return [];
  const tips = model.nodes.filter((node) => node.tip && !node.remainder && node.y < family.y - 80);
  if (tips.length === 0) return [];
  tips.sort(
    (a, b) =>
      Math.hypot(a.x - family.x, a.y - family.y) - Math.hypot(b.x - family.x, b.y - family.y) || a.y - b.y,
  );
  const tip = tips[0];
  const route = streetRoute(model, tip.id);
  let start = 0;
  let best = Number.POSITIVE_INFINITY;
  route.points.forEach((point, index) => {
    const distance = Math.hypot(point.x - family.x, point.y - family.y);
    if (distance < best) {
      best = distance;
      start = index;
    }
  });
  const points = route.points.slice(start).reverse();
  if (points.length >= 2) return points;
  return [
    { x: tip.x, y: tip.y },
    { x: family.x, y: family.y },
  ];
}

export function streetRoute(model: CladogramModel, targetId: string) {
  const byId = new Map(model.nodes.map((node) => [node.id, node]));
  const lineage = lineageOf(targetId);
  const rideStart = lineage.some((node) => node.id === "angiospermae") ? "angiospermae" : lineage[0]?.id;
  let started = false;
  const points: Point[] = [];
  const stations: { id: string; t: number }[] = [];
  let length = 0;

  for (const step of lineage) {
    if (!started) {
      if (step.id !== rideStart) continue;
      started = true;
    }
    const node = byId.get(step.id);
    if (!node) break;
    if (points.length === 0) {
      points.push({ x: node.x, y: node.y });
      stations.push({ id: node.id, t: 0 });
      continue;
    }
    const edge = model.edges.find((item) => item.targetId === node.id);
    const segment = edge?.points ?? [{ x: node.x, y: node.y }];
    const origin = points[points.length - 1];
    const usable =
      segment.length > 0 && Math.hypot(segment[0].x - origin.x, segment[0].y - origin.y) < 1.5
        ? segment.slice(1)
        : segment;
    for (const point of usable) {
      length += Math.hypot(point.x - points[points.length - 1].x, point.y - points[points.length - 1].y);
      points.push(point);
    }
    stations.push({ id: node.id, t: length });
  }

  const total = length || 1;
  return {
    points,
    stations: stations.map((station) => ({ id: station.id, t: length === 0 ? 0 : station.t / total })),
  };
}

export function lineageOf(id: string) {
  const chain: CladeNode[] = [];
  const seen = new Set<string>();
  let record = taxonById(id);
  while (record && !seen.has(record.id)) {
    seen.add(record.id);
    const laid = CLADOGRAM_INDEX.get(record.id);
    chain.push(
      laid ?? {
        id: record.id,
        parentId: record.parentId,
        name: record.name,
        common: record.commonNames?.de ?? record.name,
        rank: record.rank,
        mya: record.mya,
        summary: record.summary,
        x: 0,
        y: 0,
        tip: record.rank === "species",
        collapsed: false,
        hiddenSpecies: 0,
        hiddenTips: 0,
      },
    );
    record = record.parentId ? taxonById(record.parentId) : undefined;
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

const NAME_SEPARATOR = /[\u00B7\u2022\u2027\u2219\u30FB\uFF65\u00A0\u202F\u2007\u2009\u200A]+/g;

/** Wissenschaftlicher Name mit normalem Leerzeichen, ohne Mittelpunkt oder Sonderabstand. */
export function displayName(name: string) {
  return name.replace(NAME_SEPARATOR, " ").replace(/\s+/g, " ").trim();
}

/** Weiches Einblenden zwischen zwei Schwellen, 0 darunter und 1 darüber. */
export function fadeIn(value: number, start: number, end: number) {
  if (value <= start) return 0;
  if (value >= end) return 1;
  const t = (value - start) / (end - start);
  return t * t * (3 - 2 * t);
}

/** Gleicher Kachelmaßstab wie im Arten-Overlay, danach kleinere Stufen, wenn der Platz fehlt. */
export const PORTRAIT_SHELF_SIZE = 52;
export const PORTRAIT_BLEED_X = 1100;
export const PORTRAIT_BLEED_Y = 420;
/** Unterkante der Kacheln bleibt über dem Familien-Auswahlbalken. */
export const PORTRAIT_FOOTER = 96;

type PackedBox = { x: number; y: number; size: number };
type PackedLabel = { x: number; y: number; w: number; h: number };

function packedHits(a: PackedBox, b: PackedBox, pad = 4) {
  return a.x < b.x + b.size + pad && b.x < a.x + a.size + pad && a.y < b.y + b.size + pad && b.y < a.y + a.size + pad;
}

function portraitLane(id: string) {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) hash = (hash * 33 + id.charCodeAt(index)) >>> 0;
  return hash % 2;
}

export type PackedPortrait = { id: string; x: number; y: number; size: number; stem: number };

/**
 * Vorschaubilder in versetzten Reihen, bei dichten Familien auch in weiteren Lagen.
 * Jede Art behält ihre Reihe, solange die Kachel keine andere Kachel und keinen Namen schneidet.
 */
function placePacked(
  item: { id: string; sx: number; sy: number },
  attempt: { size: number; lane: number; shift: number; compact?: boolean },
  bounds: { width: number; height: number; bleedX: number; bleedY: number; bottom: number },
  spots: PackedBox[],
  labels: PackedLabel[],
  checkLabels: boolean,
  pad = 4,
) {
  const footerTop = bounds.height - bounds.bottom;
  let stem = attempt.compact ? 6 + attempt.lane * (attempt.size + 4) : 8 + attempt.lane * (attempt.size + 8);
  let box: PackedBox = {
    x: item.sx - attempt.size / 2 + Math.round(attempt.size * attempt.shift),
    y: item.sy - attempt.size - stem,
    size: attempt.size,
  };
  if (bounds.bottom > 0 && box.y + box.size > footerTop && box.y < bounds.height) {
    const lifted = footerTop - attempt.size;
    const nextStem = item.sy - (lifted + attempt.size);
    if (nextStem < 6 || nextStem > 88) return null;
    stem = nextStem;
    box = { ...box, y: lifted };
  }
  if (box.x < -bounds.bleedX || box.x + attempt.size > bounds.width + bounds.bleedX) return null;
  if (box.y < -bounds.bleedY || item.sy > bounds.height + bounds.bleedY) return null;
  if (spots.some((spot) => packedHits(box, spot, pad))) return null;
  if (
    checkLabels &&
    labels.some((label) => box.x < label.x + label.w && label.x < box.x + box.size && box.y < label.y + label.h && label.y < box.y + box.size)
  ) {
    return null;
  }
  return { id: item.id, x: box.x, y: box.y, size: attempt.size, stem };
}

export function packPortraitRows(
  items: { id: string; sx: number; sy: number; tier: number; sizes: number[] }[],
  bounds: { width: number; height: number; bleedX: number; bleedY: number; bottom?: number },
  labels: PackedLabel[],
  reserved: PackedBox[] = [],
  relaxLabels = true,
): PackedPortrait[] {
  const limit = { ...bounds, bottom: bounds.bottom ?? 0 };
  const spots = [...reserved];
  const placed: PackedPortrait[] = [];
  const ranked = [...items].sort((a, b) => a.tier - b.tier || a.sx - b.sx || a.sy - b.sy);
  for (const item of ranked) {
    const preferred = portraitLane(item.id);
    const lanes = [preferred, ...[0, 1, 2, 3].filter((lane) => lane !== preferred)];
    const attempts: { size: number; lane: number; shift: number; compact?: boolean }[] = [];
    for (const size of item.sizes) {
      for (const lane of lanes) attempts.push({ size, lane, shift: lane === 0 ? -0.16 : lane === 1 ? 0.16 : 0 });
    }
    const small = item.sizes[item.sizes.length - 1] ?? 24;
    attempts.push({ size: small, lane: 0, shift: -0.62 }, { size: small, lane: 0, shift: 0.62 });
    if (small <= 20) {
      for (const shift of [-1.15, -0.7, 0.7, 1.15]) {
        attempts.push({ size: small, lane: 0, shift, compact: true }, { size: small, lane: 1, shift, compact: true });
      }
    }
    for (const attempt of attempts) {
      const slot = placePacked(item, attempt, limit, spots, labels, true);
      if (!slot) continue;
      spots.push({ x: slot.x, y: slot.y, size: slot.size });
      placed.push(slot);
      break;
    }
  }
  const seen = new Set(placed.map((item) => item.id));
  const footerTop = limit.height - limit.bottom;
  const near = relaxLabels
    ? ranked.filter(
        (item) => !seen.has(item.id) && item.sx >= -24 && item.sx <= limit.width + 24 && item.sy >= 0 && item.sy <= footerTop + 8,
      )
    : [];
  for (const item of near) {
    const preferred = portraitLane(item.id);
    const lanes = [preferred, ...[0, 1, 2, 3].filter((lane) => lane !== preferred)];
    const attempts: { size: number; lane: number; shift: number }[] = [];
    for (const size of [32, 24]) {
      for (const lane of lanes) attempts.push({ size, lane, shift: lane === 0 ? -0.16 : lane === 1 ? 0.16 : 0 });
    }
    attempts.push({ size: 24, lane: 0, shift: -0.62 }, { size: 24, lane: 0, shift: 0.62 });
    for (const attempt of attempts) {
      const slot = placePacked(item, attempt, limit, spots, labels, false);
      if (!slot) continue;
      spots.push({ x: slot.x, y: slot.y, size: slot.size });
      placed.push(slot);
      break;
    }
  }
  const open = ranked.filter(
    (item) => !seen.has(item.id) && !placed.some((slot) => slot.id === item.id) && item.sx >= -80 && item.sx <= limit.width + 80 && item.sy >= -80 && item.sy <= footerTop + 24,
  );
  for (const item of open) {
    const attempts: { size: number; lane: number; shift: number; compact?: boolean }[] = [];
    for (const size of [18, 16]) {
      for (const lane of [0, 1]) {
        for (const shift of [-1.2, -0.65, 0, 0.65, 1.2]) attempts.push({ size, lane, shift, compact: true });
      }
    }
    for (const attempt of attempts) {
      const slot = placePacked(item, attempt, limit, spots, labels, true, 2);
      if (!slot) continue;
      spots.push({ x: slot.x, y: slot.y, size: slot.size });
      placed.push(slot);
      break;
    }
  }
  return placed;
}

export function wantsLabel(node: CladeNode, scale: number, highlighted = false) {
  const priority = labelPriority(node, highlighted);
  if (priority >= 84) return true;
  if (priority >= 52) return scale >= 0.18;
  if (priority >= 30) return scale >= 0.32;
  return scale >= 0.62;
}

export function taxonOf(id: string) {
  const taxon = taxonById(id);
  if (!taxon) throw new Error(`Unbekanntes Taxon: ${id}`);
  return taxon;
}
