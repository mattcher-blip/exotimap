import { TAXON_INDEX } from "@/lib/cladogramData";

/** Feste Palette. Dieselbe Familie trifft immer denselben Ton. */
const PALETTE = [
  "#3dd68c",
  "#f97316",
  "#38bdf8",
  "#e879f9",
  "#facc15",
  "#fb7185",
  "#a3e635",
  "#22d3ee",
  "#c084fc",
  "#fb923c",
  "#4ade80",
  "#60a5fa",
  "#f472b6",
  "#fbbf24",
  "#2dd4bf",
  "#a78bfa",
  "#f43f5e",
  "#84cc16",
  "#818cf8",
  "#f59e0b",
  "#34d399",
  "#f9a8d4",
];

export function familyKeyOf(id: string) {
  let current = TAXON_INDEX.get(id);
  const seen = new Set<string>();
  while (current && !seen.has(current.id)) {
    if (current.rank === "family") return current.id;
    seen.add(current.id);
    current = current.parentId ? TAXON_INDEX.get(current.parentId) : undefined;
  }
  return null;
}

function hashFamily(id: string) {
  let hash = 2166136261;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function familyColor(id: string) {
  const key = familyKeyOf(id);
  if (!key) return null;
  return PALETTE[hashFamily(key) % PALETTE.length];
}

/** Eigene Töne für Gattungen. Dieselbe Gattung trifft immer denselben Ton. */
const GENUS_PALETTE = [
  "#38bdf8",
  "#e879f9",
  "#facc15",
  "#fb7185",
  "#a3e635",
  "#22d3ee",
  "#c084fc",
  "#4ade80",
  "#60a5fa",
  "#f472b6",
  "#fbbf24",
  "#2dd4bf",
  "#a78bfa",
  "#f43f5e",
  "#84cc16",
  "#818cf8",
  "#34d399",
  "#f9a8d4",
  "#67e8f9",
  "#d946ef",
  "#bef264",
  "#93c5fd",
  "#fda4af",
  "#5eead4",
  "#c4b5fd",
  "#86efac",
  "#7dd3fc",
  "#f0abfc",
  "#fde047",
  "#6ee7b7",
];

export function genusKeyOf(id: string) {
  let current = TAXON_INDEX.get(id);
  const seen = new Set<string>();
  while (current && !seen.has(current.id)) {
    if (current.rank === "genus") return current.id;
    seen.add(current.id);
    current = current.parentId ? TAXON_INDEX.get(current.parentId) : undefined;
  }
  return null;
}

export function genusColor(id: string) {
  const key = genusKeyOf(id);
  if (!key) return null;
  const family = familyColor(id);
  let index = hashFamily(key) % GENUS_PALETTE.length;
  if (family && GENUS_PALETTE[index].toLowerCase() === family.toLowerCase()) {
    index = (index + 1) % GENUS_PALETTE.length;
  }
  return GENUS_PALETTE[index];
}

/** Knoten und Bilder: Gattungsfarbe ab der Gattung, sonst die Familienfarbe. */
export function markColor(id: string) {
  return genusColor(id) ?? familyColor(id);
}

/** Dieselbe Farbe für Punkt, Bildrahmen und die Verbindung dazwischen. Eine aktive Suche oder Auswahl gewinnt. */
export function pointColor(id: string, highlighted: boolean, street: boolean) {
  if (street && highlighted) return "var(--chart-street)";
  if (highlighted) return "var(--chart-gold)";
  return markColor(id) ?? "var(--chart-line)";
}

/** Linien: Gattungsfarbe erst oberhalb der Gattung, die Gattung selbst bleibt in der Familienfarbe angebunden. */
export function lineColor(targetId: string) {
  const genus = genusKeyOf(targetId);
  if (genus && genus !== targetId) return genusColor(targetId);
  return familyColor(targetId);
}
