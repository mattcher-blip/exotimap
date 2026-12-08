import { remainderId, taxaCatalog, taxonById, type TaxonRecord } from "@/lib/cladogramData";

export type PlantFilter = "all" | "woody" | "climber" | "edible" | "hardy";

function textOf(taxon: TaxonRecord) {
  return [taxon.summary, taxon.growthHabit, taxon.fruitNotes, taxon.minTempC, taxon.mark, taxon.graftingNotes]
    .filter((part): part is string => Boolean(part))
    .join("\n")
    .toLowerCase();
}

function isClimber(text: string) {
  return /kletter|lianen|liane|\bliana\b|windend|rankend|schling/.test(text);
}

function isWoody(text: string) {
  return /baum|bäume|strauch|sträuch|gehölz|\btree\b|\btrees\b|\bshrub\b|\bshrubs\b/.test(text);
}

function isEdible(text: string) {
  return /essbar|gegessen|fruchtfleisch|gewürz|obstgehöl|obstbaum|obstart/.test(text);
}

/** Frost und Kalthaus aus dem vorhandenen Kältetext, ohne bloße „frostfrei“-Hinweise. */
function isHardy(text: string) {
  const cool = /frost|kalthaus|kühle|kühletoler|nahe 0|−\s?\d|-\s?\d+\s*°/.test(text);
  if (!cool) return false;
  const lightOrCool = /leichten frost|leichter frost|vertragen leichten|verträgt leichten|−\s?\d|-\s?\d+\s*°|nahe 0|kühle|kühletoler|kalthaus/.test(text);
  if (/frostfrei/.test(text) && !lightOrCool) return false;
  if (/warmhaus|unter etwa 10|ohne längere kühle|tropisch-warm/.test(text) && !lightOrCool) return false;
  return true;
}

function signal(taxon: TaxonRecord, filter: Exclude<PlantFilter, "all">) {
  const text = textOf(taxon);
  if (!text) return false;
  if (filter === "climber") return isClimber(text);
  if (filter === "woody") return isWoody(text);
  if (filter === "edible") return isEdible(text);
  return isHardy(text);
}

function matchesFilter(taxon: TaxonRecord, filter: Exclude<PlantFilter, "all">) {
  let current: TaxonRecord | undefined = taxon;
  for (let guard = 0; current && guard < 8; guard += 1) {
    if (current.rank === "family" || current.rank === "clade") return current === taxon && signal(current, filter);
    if (signal(current, filter)) return true;
    current = current.parentId ? taxonById(current.parentId) : undefined;
  }
  return false;
}

const TRAIT_ORDER = ["woody", "climber", "edible", "hardy"] as const;

/** Merkmale eines Taxons, mit derselben Vererbung wie der Kladogramm-Filter. */
export function taxonTraits(taxon: TaxonRecord) {
  return TRAIT_ORDER.filter((trait) => matchesFilter(taxon, trait));
}

/** Passende Taxa über alle Familien. `null` ist der ungefilterte Normalzustand. */
export function matchingIds(filter: PlantFilter) {
  if (filter === "all") return null;
  const ids = new Set<string>();
  for (const taxon of taxaCatalog()) {
    if (taxon.remainder || taxon.shelf) continue;
    if (!matchesFilter(taxon, filter)) continue;
    ids.add(taxon.id);
    if (taxon.rank === "genus") ids.add(remainderId(taxon.id));
  }
  return ids;
}
