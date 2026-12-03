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
