import catalog from "@/lib/cladogram-synonyms.json";

/** Dieselbe Zuordnung wie in FloraSpotter (`lib/data/cladogram-synonyms.json`). */
type CladogramSynonymCatalog = {
  acceptedNames: string[];
  byAccepted: Record<string, string[]>;
};

export type TaxonSynonym = {
  synonym: string;
  accepted: string;
};

const data = catalog as CladogramSynonymCatalog;

export function foldTaxonName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const byFoldedSynonym = new Map<string, TaxonSynonym>();
const byFoldedAccepted = new Map<string, string[]>();

for (const [accepted, synonyms] of Object.entries(data.byAccepted)) {
  const acceptedKey = foldTaxonName(accepted);
  const list: string[] = [];
  for (const synonym of synonyms) {
    const key = foldTaxonName(synonym);
    if (!key || key === acceptedKey) continue;
    if (!byFoldedSynonym.has(key)) byFoldedSynonym.set(key, { synonym, accepted });
    list.push(synonym);
  }
  if (list.length > 0) byFoldedAccepted.set(acceptedKey, list);
}

export function exactSynonym(query: string) {
  const needle = foldTaxonName(query);
  if (!needle) return null;
  return byFoldedSynonym.get(needle) ?? null;
}

export function synonymsOfAccepted(acceptedName: string) {
  return byFoldedAccepted.get(foldTaxonName(acceptedName)) ?? [];
}

function synonymMatches(synonym: string, needle: string) {
  const folded = foldTaxonName(synonym);
  if (folded === needle) return true;
  const tokens = folded.split(" ");
  if (needle.includes(" ") || needle.length >= 8) return folded.startsWith(needle);
  return tokens.slice(1).some((part) => part.startsWith(needle));
}

/** Akzeptierte Namen, deren Synonym zur Anfrage passt. */
export function acceptedNamesMatchingSynonym(query: string) {
  const needle = foldTaxonName(query);
  if (needle.length < 3) return [];
  const exact = byFoldedSynonym.get(needle);
  if (exact) return [exact.accepted];
  const hits: string[] = [];
  const seen = new Set<string>();
  for (const row of byFoldedSynonym.values()) {
    if (!synonymMatches(row.synonym, needle)) continue;
    if (seen.has(row.accepted)) continue;
    seen.add(row.accepted);
    hits.push(row.accepted);
    if (hits.length >= 8) break;
  }
  return hits;
}

/** Treffer über den Synonymnamen, nicht über den akzeptierten Namen selbst. */
export function synonymHint(query: string, acceptedName: string) {
  const needle = foldTaxonName(query);
  const accepted = foldTaxonName(acceptedName);
  if (needle.length < 3 || accepted.includes(needle)) return null;
  const exact = byFoldedSynonym.get(needle);
  if (exact && foldTaxonName(exact.accepted) === accepted) return exact;
  const names = byFoldedAccepted.get(accepted) ?? [];
  const synonym = names.find((name) => synonymMatches(name, needle));
  return synonym ? { synonym, accepted: acceptedName } : null;
}
