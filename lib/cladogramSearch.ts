import { taxaCatalog, taxonById, textByLang, type TaxonRecord, type UiLang } from "@/lib/cladogramData";
import { foldTaxonName, synonymsOfAccepted } from "@/lib/taxonSynonyms";
import { vernacularEntries } from "@/lib/vernacularNames";

export type CladogramSearchHit = {
  taxon: TaxonRecord;
  familyName: string | null;
  matched: string | null;
  localeName: string | null;
  score: number;
};

const RANK_WEIGHT: Record<string, number> = { species: 0, genus: 1, family: 2 };

function familyNameOf(taxon: TaxonRecord) {
  let current: TaxonRecord | undefined = taxon;
  for (let guard = 0; current && guard < 8; guard += 1) {
    if (current.rank === "family") return current.name;
    current = current.parentId ? taxonById(current.parentId) : undefined;
  }
  return null;
}

export function taxonGenusToken(taxon: { name: string }) {
  return foldTaxonName(taxon.name).split(" ")[0] ?? "";
}

/** Single-token query that exactly names a curated genus (e.g. “Plinia”). */
export function exactGenusForQuery(query: string) {
  const needle = foldTaxonName(query);
  if (needle.length < 2 || needle.includes(" ")) return null;
  return (
    taxaCatalog().find(
      (taxon) => taxon.rank === "genus" && !taxon.remainder && foldTaxonName(taxon.name) === needle,
    ) ?? null
  );
}

function scoreOf(folded: string, needle: string, genusLocked: boolean) {
  if (needle.length < 2 || !folded) return null;
  if (folded === needle) return 0;
  const tokens = folded.split(" ").filter(Boolean);
  // Exact token (“Plinia …” / trivial name word).
  if (tokens.includes(needle)) return 1;
  // While locking to a known genus, do not fuzzy-match “pliniinae” or foreign synonyms.
  if (genusLocked) return null;
  // Incomplete typing: “plini” → Plinia, but not “plinia” → Pliniinae.
  if (needle.length >= 3 && tokens.some((token) => token.startsWith(needle) && token.length > needle.length)) {
    return 2;
  }
  return null;
}

function keepForGenusQuery(taxon: TaxonRecord, needle: string, matchedLabel: string | null) {
  const genus = taxonGenusToken(taxon);
  if (genus === needle) return true;
  // Vernacular / common-name hits for a genus word are intentionally ignored;
  // users looking for “Jaboticaba” type that trivial name instead.
  void matchedLabel;
  return false;
}

/**
 * Globale Suche über den ganzen Kladogramm-Bestand.
 * 0 = exakter Name, 1 = eigenständiges Wort im Trivialnamen, 2 = Teilwort-Präfix.
 * Gattungsabfragen wie „Plinia“ bleiben auf diese Gattung beschränkt.
 */
export function searchCladogram(query: string, locale: UiLang = "de") {
  const needle = foldTaxonName(query);
  if (needle.length < 2) return [];
  const genusHit = exactGenusForQuery(query);
  const genusLocked = Boolean(genusHit);
  // Include shelf species loaded from counter/cluster nodes.
  const catalog = taxaCatalog().filter((taxon) => !taxon.remainder);
  const byFold = new Map<string, TaxonRecord>();
  for (const taxon of catalog) {
    const key = foldTaxonName(taxon.name);
    const previous = byFold.get(key);
    if (!previous || (RANK_WEIGHT[taxon.rank] ?? 9) < (RANK_WEIGHT[previous.rank] ?? 9)) byFold.set(key, taxon);
  }
  const resolveName = (scientific: string) => {
    const folded = foldTaxonName(scientific);
    const direct = byFold.get(folded);
    if (direct) return direct;
    const genus = folded.split(" ")[0];
    if (!genus || genus === folded) return undefined;
    return byFold.get(genus);
  };
  const best = new Map<string, { taxon: TaxonRecord; score: number; matched: string | null }>();
  const keep = (taxon: TaxonRecord, score: number, label: string) => {
    if (genusLocked && !keepForGenusQuery(taxon, needle, label)) return;
    const matched = foldTaxonName(label) === foldTaxonName(taxon.name) ? null : label;
    const current = best.get(taxon.id);
    if (!current || score < current.score) {
      best.set(taxon.id, { taxon, score, matched });
      return;
    }
    if (score === current.score && matched && !current.matched) current.matched = matched;
  };

  for (const taxon of catalog) {
    const labels = [
      taxon.name,
      taxon.cladeLabel,
      ...Object.values(taxon.commonNames ?? {}),
      ...(taxon.synonyms ?? []),
      // Historical synonyms of *other* genera (e.g. Eugenia ← “Plinia rubra”)
      // must not pull those genera into a locked genus query.
      ...(genusLocked ? [] : synonymsOfAccepted(taxon.name)),
    ];
    for (const label of labels) {
      if (!label) continue;
      const score = scoreOf(foldTaxonName(label), needle, genusLocked);
      if (score === null) continue;
      keep(taxon, score, label);
    }
  }
  // Vernaculars: skip for exact genus locks so “Plinia” stays taxonomic.
  if (!genusLocked) {
    for (const entry of vernacularEntries()) {
      const taxon = resolveName(entry.taxon);
      if (!taxon) continue;
      for (const part of entry.name.split(/[,;]/)) {
        const label = part.trim();
        if (!label) continue;
        const score = scoreOf(foldTaxonName(label), needle, false);
        if (score === null) continue;
        keep(taxon, score, label);
      }
    }
  }

  return [...best.values()]
    .sort(
      (left, right) =>
        left.score - right.score ||
        (RANK_WEIGHT[left.taxon.rank] ?? 9) - (RANK_WEIGHT[right.taxon.rank] ?? 9) ||
        left.taxon.name.localeCompare(right.taxon.name, "en"),
    )
    .slice(0, 48)
    .map((hit) => {
      const spoken = textByLang(locale, hit.taxon.commonNames);
      const localeName = spoken && foldTaxonName(spoken) !== foldTaxonName(hit.taxon.name) ? spoken : null;
      const matched =
        hit.matched && localeName && foldTaxonName(hit.matched) === foldTaxonName(localeName) ? null : hit.matched;
      return {
        taxon: hit.taxon,
        familyName: familyNameOf(hit.taxon),
        matched,
        localeName,
        score: hit.score,
      } satisfies CladogramSearchHit;
    });
}
