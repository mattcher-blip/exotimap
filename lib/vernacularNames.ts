import catalog from "@/lib/vernacular-names.json";
import { foldTaxonName } from "@/lib/taxonSynonyms";

/** Dieselbe Zuordnung wie in FloraSpotter (`lib/data/vernacular-names.json`). */
type VernacularCatalog = {
  scientificNames?: string[];
  entries?: { name: string; taxon: string }[];
};

export type VernacularHit = {
  name: string;
  taxon: string;
};

const data = catalog as VernacularCatalog;

const scientificKeys = new Set((data.scientificNames ?? []).map((name) => foldTaxonName(name)));
const byKey = new Map<string, VernacularHit>();
const namesByTaxon = new Map<string, string[]>();

for (const entry of data.entries ?? []) {
  const key = foldTaxonName(entry.name);
  if (!key || scientificKeys.has(key)) continue;
  const previous = byKey.get(key);
  if (previous && foldTaxonName(previous.taxon) !== foldTaxonName(entry.taxon)) continue;
  if (!previous) byKey.set(key, { name: entry.name, taxon: entry.taxon });
}

for (const row of byKey.values()) {
  const key = foldTaxonName(row.taxon);
  if (!key) continue;
  const list = namesByTaxon.get(key) ?? [];
  list.push(row.name);
  namesByTaxon.set(key, list);
}

/** Trivialnamen, die im Katalog auf diesen wissenschaftlichen Namen zeigen. */
export function vernacularsOfTaxon(scientificName: string) {
  return namesByTaxon.get(foldTaxonName(scientificName)) ?? [];
}

export function vernacularEntries() {
  return data.entries ?? [];
}

export function exactVernacular(query: string): VernacularHit | null {
  const needle = foldTaxonName(query);
  if (needle.length < 3 || scientificKeys.has(needle)) return null;
  return byKey.get(needle) ?? null;
}

/** Wissenschaftliche Namen, deren Trivialname zur Anfrage passt. */
export function taxaMatchingVernacular(query: string) {
  const needle = foldTaxonName(query);
  if (needle.length < 3 || scientificKeys.has(needle)) return [];
  const exact = byKey.get(needle);
  if (exact) return [exact.taxon];
  const hits: string[] = [];
  const seen = new Set<string>();
  for (const row of byKey.values()) {
    if (!foldTaxonName(row.name).startsWith(needle)) continue;
    const key = foldTaxonName(row.taxon);
    if (seen.has(key)) continue;
    seen.add(key);
    hits.push(row.taxon);
    if (hits.length >= 8) break;
  }
  return hits;
}

/** Treffer über den Trivialnamen, nicht über den wissenschaftlichen Namen selbst. */
export function vernacularHint(query: string, taxonName: string): VernacularHit | null {
  const needle = foldTaxonName(query);
  const taxon = foldTaxonName(taxonName);
  if (needle.length < 3 || taxon.includes(needle)) return null;
  const exact = byKey.get(needle);
  if (exact && foldTaxonName(exact.taxon) === taxon) return exact;
  for (const row of byKey.values()) {
    if (foldTaxonName(row.taxon) !== taxon) continue;
    if (foldTaxonName(row.name).startsWith(needle)) return row;
  }
  return null;
}
