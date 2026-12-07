/** Wissenschaftliche Synonyme, die auf einen akzeptierten Namen im Kladogramm zeigen. */
export type TaxonSynonym = {
  synonym: string;
  accepted: string;
};

export const TAXON_SYNONYMS: TaxonSynonym[] = [
  { synonym: "Plinia aureana", accepted: "Plinia phitrantha" },
];

export function foldTaxonName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function exactSynonym(query: string) {
  const needle = foldTaxonName(query);
  if (!needle) return null;
  return TAXON_SYNONYMS.find((row) => foldTaxonName(row.synonym) === needle) ?? null;
}

export function synonymsOfAccepted(acceptedName: string) {
  const needle = foldTaxonName(acceptedName);
  return TAXON_SYNONYMS.filter((row) => foldTaxonName(row.accepted) === needle);
}

/** Treffer über den Synonymnamen, nicht über den akzeptierten Namen selbst. */
export function synonymHint(query: string, acceptedName: string) {
  const needle = foldTaxonName(query);
  const accepted = foldTaxonName(acceptedName);
  if (needle.length < 3 || accepted.includes(needle)) return null;
  return TAXON_SYNONYMS.find((row) => foldTaxonName(row.accepted) === accepted && foldTaxonName(row.synonym).includes(needle)) ?? null;
}
