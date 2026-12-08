import { taxonById, type TaxonRecord } from "@/lib/cladogramData";

/** Herkunftsregionen, die sich aus vorhandenen Herkunftstexten ableiten lassen. */
export type RegionId = "south" | "americas" | "asia" | "africa" | "oceania" | "europe";

const SOUTH = /südamerika|brasil|bahia|amazon|anden|chile|argentin|peru|kolumbien|venezuela|guyana|guayana|paraguay|uruguay|bolivien|ecuador|patagon|cerrado|atlantikwald|valdivia|itacar/;
const AMERICAS = /mittelamerika|nordamerika|mexik|karibik|florida|kaliforn|antillen|westindien|zentralamerika|louisiana|texas/;
const ASIA = /asien|china|indien|japan|malesien|philippinen|himalaya|taiwan|korea|borneo|sumatra|\bjava\b|sulawesi|sri lanka|thailand|vietnam|myanmar|indonesien|malays/;
const AFRICA = /afrika|madagaskar|maskaren|mauritius|réunion|reunion|eswatini|äthiopien|kongo/;
const OCEANIA = /australien|neuseeland|tasmanien|queensland|victoria|neuguinea|neukaledonien|pazifik|ozeanien|polynesien|melanesien|hawaii|hawai|fidschi|new south wales/;
const EUROPE = /europa|mittelmeer|mediterran|iberien|kanaren|madeira|azoren|makarones/;
const AMERICAS_BROAD = /(^|[^a-zäöüß])amerika\b/;

/** Regionsschlüssel aus einem vorhandenen Herkunftssatz. Ohne Text bleibt die Liste leer. */
export function regionsInText(text: string): RegionId[] {
  const value = text.toLowerCase();
  const hits: RegionId[] = [];
  if (SOUTH.test(value)) hits.push("south");
  if (AMERICAS.test(value)) hits.push("americas");
  if (ASIA.test(value)) hits.push("asia");
  if (AFRICA.test(value)) hits.push("africa");
  if (OCEANIA.test(value)) hits.push("oceania");
  if (EUROPE.test(value)) hits.push("europe");
  if (AMERICAS_BROAD.test(value)) {
    if (!hits.includes("south")) hits.push("south");
    if (!hits.includes("americas")) hits.push("americas");
  }
  return hits;
}

/** Eigener Herkunftstext, sonst der nächste Vorfahre, der einen solchen Text trägt. */
export function originOf(taxon: TaxonRecord) {
  let current: TaxonRecord | undefined = taxon;
  for (let guard = 0; current && guard < 8; guard += 1) {
    const text = current.origin?.trim();
    if (text) return text;
    current = current.parentId ? taxonById(current.parentId) : undefined;
  }
  return null;
}

export function familyOf(taxon: TaxonRecord) {
  let current: TaxonRecord | undefined = taxon;
  for (let guard = 0; current && guard < 8; guard += 1) {
    if (current.rank === "family") return current;
    current = current.parentId ? taxonById(current.parentId) : undefined;
  }
  return null;
}
