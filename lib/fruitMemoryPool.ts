/**
 * Fruit Memory card pool — curated exotic fruit photographs only.
 */
import {
  TAXA,
  commonName,
  textByLang,
  type LangText,
  type TaxonRecord,
  type UiLang,
} from "@/lib/cladogramData";
import { familyOf, originOf } from "@/lib/originRegion";

export type MemoryFruit = {
  id: string;
  scientificName: string;
  commonNames: LangText;
  family: string;
  origin: string;
  blurb: LangText;
  imageUrl: string;
};

/** Everyday supermarket staples — excluded so the game teaches rarer / exotic taxa. */
const EXCLUDED_COMMON_SPECIES = new Set(
  [
    "Malus domestica",
    "Fragaria ananassa",
    "Prunus domestica",
    "Prunus avium",
    "Prunus cerasus",
    "Pyrus communis",
    "Musa acuminata",
    "Musa paradisiaca",
    "Citrus limon",
    "Citrus reticulata",
    "Citrus sinensis",
    "Citrus × aurantium",
    "Vitis vinifera",
    "Olea europaea",
    "Ficus carica",
    "Actinidia deliciosa",
    "Ananas comosus",
    "Persea americana",
    "Solanum lycopersicum",
    "Cucumis melo",
    "Citrullus lanatus",
    "Myrtus communis",
  ].map((name) => name.toLowerCase()),
);

/**
 * Reject distribution/land maps, bark/trunk, whole trees/crowns, flowers/leaves, and graphics.
 * Patterns stay specific enough to avoid wiping legitimate fruit filenames.
 */
const MAP_SUBJECT_RE =
  /(?:^|[^a-z0-9])(?:map|maps|karte|karten|distribution|distributions|range|ranges|region|regions|areal|area|areas|locator|locators|outline|outlines|umriss|umrisse|choropleth|verbreitung|verbreitungskarte|worldmap|world[_-]?map|continent|continents|country[_-]?map|native[_-]?range|occurrence[_-]?map|boundary|boundaries|administrative|barrio|municipio|municipality|department|département|provincia|province)(?:[^a-z0-9]|$)|map[_-]|[_-]map|karte[_-]|[_-]karte|area[_-]?map|map[_-]?area|range[_-]?map|map[_-]?range|distribution[_-]|[_-]distribution|locator[_-]|[_-]locator/i;

/**
 * Known Commons basenames that look like fruit names but are maps / locators / non-fruit.
 * Filename filters alone miss these (e.g. Caimito.jpg = PR barrio map, not star apple).
 */
const BLOCKED_COMMONS_BASENAMES = new Set(
  [
    "Caimito.jpg", // locator map of Caimito barrio, San Juan, Puerto Rico
  ].map((name) => name.toLowerCase()),
);

const NON_FRUIT_SUBJECT_RE = new RegExp(
  `${MAP_SUBJECT_RE.source}|(?:^|[^a-z0-9])(?:bark|trunk|stamm|staemme|stämme|rinde|holz|wood|woody|timber|canopy|habit(?:us)?|crown|wald)(?:[^a-z0-9]|$)|(?:^|[^a-z0-9])(?:tree|trees|baum|baeume|bäume|krone)(?:[^a-z0-9]|$)|flower|flowers|blossom|blossoms|inflorescence|bluete|blüte|bluet|blatt|blaetter|blätter|(?:^|[^a-z0-9])(?:leaf|leaves)(?:[^a-z0-9]|$)|diagram|schema|schematic|infographic|illustration|drawing|sketch|clipart|vector|\\.svg(?:$|\\?)|[_-]svg|logo|icon|emoji|formula|molecule|skeleton|cladogram|phylogen|chart|graph|table|spreadsheet|flag|coat.of.arms|wikipedia-logo|commons-logo|ambox|pencil|symbol|silhouette`,
  "i",
);

/** Positive fruit-photo signals in filenames / paths / tags / alt text. */
const FRUIT_SUBJECT_RE =
  /fruit|fruits|frucht|früchte|fruechte|berry|berries|beere|beeren|drupe|pod|pods|aril|arils|jabuticaba|jaboticaba|cambuca|cambuci|camu[_-]?camu|jambu|caimito|mango|mangoes|papaya|pomegranate|passion|lychee|litchi|longan|durian|mangosteen|rambutan|mamey|sapodilla|pitaya|pitahaya|jackfruit|cherimoya|soursop|guava|feijoa|grumichama|uvaia|cagaita|araza|ara[cç][aá]-?boi|gabiroba|carambola|starfruit|pitanga|acerola|cabeludinha|rumberry|ugni|chirimoya|atemoya|biriba|umbu|caj[aá]|mombin|salak|ackee|miracle[_-]?fruit/i;

/**
 * Verified Wikimedia Commons fruit photographs only (known fruit-in-frame files).
 * Speculative / unverified names (e.g. Feijoa_fruit.jpg) are intentionally omitted
 * so the Memory pool never deals cards without a real photo.
 */
const COMMONS_FILES: Record<string, string> = {
  "Plinia cauliflora": "Jabuticabas.jpg",
  "Plinia edulis": "Cambuca.jpg",
  "Plinia trunciflora": "Jabuticaba.jpg",
  "Eugenia uniflora": "Eugenia_uniflora.jpg",
  "Myrciaria dubia": "Camu_camu.jpg",
  "Psidium guajava": "Psidium_guajava_fruit.jpg",
  "Syzygium jambos": "Syzygium_jambos_fruit.jpg",
  "Syzygium cumini": "Syzygium_cumini_fruit.jpg",
  "Syzygium samarangense": "Syzygium_samarangense_fruit.jpg",
  "Syzygium aqueum": "Jambu_air.jpg",
  "Artocarpus heterophyllus": "Jackfruit_hanging.JPG",
  "Annona cherimola": "Annona_cherimola.jpg",
  "Annona squamosa": "Annona_squamosa_fruit.jpg",
  "Annona muricata": "Annona_muricata.jpg",
  // Not Caimito.jpg — that Commons file is a San Juan (PR) barrio locator map.
  "Chrysophyllum cainito": "Caimito_maduro_Cartagena,_Colombia.JPG",
  "Mangifera indica": "Mangoes_01.jpg",
  "Carica papaya": "Papaya_cross_section_BNC.jpg",
  "Punica granatum": "Pomegranate_fruit.jpg",
  "Passiflora edulis": "Passion_fruit.jpg",
  "Litchi chinensis": "Lychee.jpg",
  "Dimocarpus longan": "Longan_fruits.jpg",
  "Durio zibethinus": "Durian_in_black.jpg",
  "Garcinia mangostana": "Mangosteens.jpg",
  "Nephelium lappaceum": "Rambutan.jpg",
  "Pouteria sapota": "Mamey.jpg",
  "Manilkara zapota": "Sapodilla.jpg",
  "Hylocereus undatus": "Pitaya.jpg",
};

/**
 * Extra basenames known to be fruit photos even without a generic fruit keyword
 * (still rejected if NON_FRUIT_SUBJECT_RE matches).
 */
const FRUIT_BASENAME_ALLOW = new Set(
  [
    "Eugenia_uniflora.jpg",
    "Annona_cherimola.jpg",
    "Annona_muricata.jpg",
    "Durian_in_black.jpg",
    "Jackfruit_hanging.JPG",
    "Jabuticabas.jpg",
    "Cambuca.jpg",
    "Jabuticaba.jpg",
    "Camu_camu.jpg",
    "Jambu_air.jpg",
    "Caimito_maduro_Cartagena,_Colombia.JPG",
    "Mangoes_01.jpg",
    "Papaya_cross_section_BNC.jpg",
    "Lychee.jpg",
    "Rambutan.jpg",
    "Mamey.jpg",
    "Sapodilla.jpg",
    "Pitaya.jpg",
    "Mangosteens.jpg",
  ].map((name) => name.toLowerCase()),
);

/** Genera that count as fruit cards even without fruitNotes. */
const FRUIT_GENERA = new Set(
  [
    "plinia",
    "eugenia",
    "myrciaria",
    "myrcianthes",
    "psidium",
    "acca",
    "campomanesia",
    "syzygium",
    "ugni",
    "luma",
    "artocarpus",
    "annona",
    "rollinia",
    "chrysophyllum",
    "mangifera",
    "carica",
    "punica",
    "passiflora",
    "litchi",
    "dimocarpus",
    "durio",
    "garcinia",
    "theobroma",
    "averrhoa",
    "nephelium",
    "pouteria",
    "manilkara",
    "hylocereus",
    "selenicereus",
    "opuntia",
    "rhodomyrtus",
    "amomyrtus",
    "feijoa",
    "spondias",
    "mosiera",
    "pimenta",
    "blighia",
    "synsepalum",
    "diospyros",
    "ziziphus",
    "anacardium",
    "bouea",
    "phyllanthus",
    "carissa",
    "malpighia",
  ].map((g) => g.toLowerCase()),
);

/** Genera that are rarely fleshy fruit cards in this game (capsules / foliage crops). */
const NON_FLESHY_FRUIT_GENERA = new Set(
  [
    "eucalyptus",
    "corymbia",
    "angophora",
    "leptospermum",
    "metrosideros",
    "callistemon",
    "melaleuca",
    "backhousia",
    "heteropyxis",
    "psiloxylon",
    "kunzea",
    "calothamnus",
    "syncarpia",
  ].map((g) => g.toLowerCase()),
);

function commonsUrl(fileName: string) {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=800`;
}

function genusToken(name: string) {
  return name.trim().split(/\s+/)[0]?.toLowerCase() ?? "";
}

function assetText(...parts: Array<string | null | undefined>) {
  return parts.filter(Boolean).join(" | ");
}

function basenameOf(pathOrFile: string) {
  const cleaned = pathOrFile.split("?")[0] ?? pathOrFile;
  const segments = cleaned.split(/[/\\]/);
  return segments[segments.length - 1] ?? cleaned;
}

function isBlockedCommonsBasename(...parts: Array<string | null | undefined>) {
  return [...parts].some((part) => {
    if (!part) return false;
    return BLOCKED_COMMONS_BASENAMES.has(basenameOf(part).toLowerCase());
  });
}

/** True when path/name/tags look like distribution or land maps. */
export function looksLikeMapAsset(...parts: Array<string | null | undefined>) {
  if (isBlockedCommonsBasename(...parts)) return true;
  return MAP_SUBJECT_RE.test(assetText(...parts));
}

/** True when path/name/tags look like maps, bark, trees, flowers, leaves, or graphics. */
export function looksLikeNonFruitAsset(...parts: Array<string | null | undefined>) {
  return looksLikeMapAsset(...parts) || NON_FRUIT_SUBJECT_RE.test(assetText(...parts));
}

/** True when the asset clearly signals a fruit photograph. */
export function looksLikeFruitPhoto(...parts: Array<string | null | undefined>) {
  const text = assetText(...parts);
  if (!text || looksLikeNonFruitAsset(text)) return false;
  if (isBlockedCommonsBasename(...parts)) return false;
  if (FRUIT_SUBJECT_RE.test(text)) return true;
  return [...parts].some((part) => {
    if (!part) return false;
    const base = basenameOf(part).toLowerCase();
    if (BLOCKED_COMMONS_BASENAMES.has(base)) return false;
    return FRUIT_BASENAME_ALLOW.has(base);
  });
}

function isFruitPhotoAsset(...parts: Array<string | null | undefined>) {
  return looksLikeFruitPhoto(...parts);
}

/** Curated Commons entries are trusted fruit shots unless exclusion tokens appear. */
function isCuratedFruitFile(fileName: string) {
  return Boolean(fileName) && !looksLikeNonFruitAsset(fileName);
}

function blurbFor(taxon: TaxonRecord): LangText {
  const de =
    taxon.fruitNotes?.trim() ||
    taxon.summary?.trim() ||
    `${taxon.name} — tropische oder subtropische Frucht aus dem Kladogramm.`;
  return {
    de,
    en: textByLang("en", taxon.fruitNotesByLang, taxon.fruitNotes) || textByLang("en", taxon.descriptions, taxon.summary) || de,
    es: textByLang("es", taxon.fruitNotesByLang, taxon.fruitNotes) || textByLang("es", taxon.descriptions, taxon.summary) || de,
    fr: textByLang("fr", taxon.fruitNotesByLang, taxon.fruitNotes) || textByLang("fr", taxon.descriptions, taxon.summary) || de,
    it: textByLang("it", taxon.fruitNotesByLang, taxon.fruitNotes) || textByLang("it", taxon.descriptions, taxon.summary) || de,
    pt: textByLang("pt", taxon.fruitNotesByLang, taxon.fruitNotes) || textByLang("pt", taxon.descriptions, taxon.summary) || de,
  };
}

function isFruitCandidate(taxon: TaxonRecord) {
  if (taxon.rank !== "species" || taxon.remainder || taxon.shelf) return false;
  if (EXCLUDED_COMMON_SPECIES.has(taxon.name.toLowerCase())) return false;
  const genus = genusToken(taxon.name);
  if (NON_FLESHY_FRUIT_GENERA.has(genus)) return false;
  if (FRUIT_GENERA.has(genus)) return true;
  const notes = `${taxon.fruitNotes ?? ""} ${taxon.summary ?? ""}`.toLowerCase();
  if (/kapsel|capsule|holzige kapseln|trockene kapseln|kein beerenobst/.test(notes) && !/beere|berry|fleischig|essbare frucht|edible fruit/.test(notes)) {
    return false;
  }
  return /beere|frucht|obst|berry|fruit|edible|essbar|fleisch/.test(notes);
}

/** Prefer curated Commons fruit photos — never maps, trees, bark, flowers, or graphics. */
export function resolveMemoryImageUrl(
  scientificName: string,
  _taxonImage?: string | null,
  meta?: { alt?: string | null; tags?: string | null },
) {
  if (EXCLUDED_COMMON_SPECIES.has(scientificName.toLowerCase())) return "";
  const commons = COMMONS_FILES[scientificName];
  if (commons && isCuratedFruitFile(commons) && !looksLikeNonFruitAsset(meta?.alt, meta?.tags)) {
    return commonsUrl(commons);
  }
  // Local taxon assets are not used for Memory unless they are curated above —
  // prevents placeholder / bark / habit shots from entering the deal.
  return "";
}

/** True when a Memory card has a real fruit photo URL (not empty / placeholder). */
export function hasVerifiedFruitImage(fruit: Pick<MemoryFruit, "imageUrl">) {
  const url = fruit.imageUrl?.trim() ?? "";
  if (!url) return false;
  if (looksLikeNonFruitAsset(url)) return false;
  if (/placeholder|card-back|memory-back|exoteninsel-mark/i.test(url)) return false;
  return url.startsWith("https://") || url.startsWith("/");
}

/**
 * Same verified fruit photo used by Memory cards and Share / OG previews.
 * Prefers curated Commons fruit shots; never returns bark/trunk/wood/map/graphic assets.
 */
export function shareFruitImageUrl(
  scientificName: string,
  candidates: Array<string | null | undefined> = [],
  meta?: { alt?: string | null; tags?: string | null; title?: string | null; description?: string | null },
) {
  const curated = resolveMemoryImageUrl(scientificName, null, meta);
  if (curated) return curated;
  const metaParts = [meta?.alt, meta?.tags, meta?.title, meta?.description] as const;
  for (const candidate of candidates) {
    const url = candidate?.trim();
    if (!url) continue;
    if (looksLikeNonFruitAsset(url, ...metaParts)) continue;
    if (isFruitPhotoAsset(url, ...metaParts, scientificName)) return url;
  }
  for (const candidate of candidates) {
    const url = candidate?.trim();
    if (!url) continue;
    if (looksLikeNonFruitAsset(url, ...metaParts)) continue;
    return url;
  }
  return "";
}

function toCard(taxon: TaxonRecord, imageUrl: string): MemoryFruit {
  return {
    id: taxon.id,
    scientificName: taxon.name,
    commonNames: taxon.commonNames ?? { de: taxon.name, en: taxon.name },
    family: familyOf(taxon)?.name ?? "",
    origin: originOf(taxon) ?? "",
    blurb: blurbFor(taxon),
    imageUrl,
  };
}

function taxonByScientificName(name: string) {
  const needle = name.toLowerCase();
  return TAXA.find(
    (taxon) =>
      taxon.rank === "species" &&
      !taxon.remainder &&
      !taxon.shelf &&
      taxon.name.toLowerCase() === needle,
  );
}

let cachedPool: MemoryFruit[] | null = null;

/** Exotic fruit species with curated photographic fruit images only. */
export function fruitMemoryPool(): MemoryFruit[] {
  if (cachedPool) return cachedPool;
  const cards: MemoryFruit[] = [];
  const seen = new Set<string>();

  // Only curated Commons fruit photos ∩ cladogram fruit candidates (image required).
  for (const [scientificName, fileName] of Object.entries(COMMONS_FILES)) {
    if (!isCuratedFruitFile(fileName)) continue;
    const taxon = taxonByScientificName(scientificName);
    if (!taxon || !isFruitCandidate(taxon)) continue;
    const key = taxon.name.toLowerCase();
    if (seen.has(key)) continue;
    const imageUrl = resolveMemoryImageUrl(taxon.name, taxon.image);
    if (!imageUrl || !hasVerifiedFruitImage({ imageUrl })) continue;
    seen.add(key);
    cards.push(toCard(taxon, imageUrl));
  }

  const priority = Object.keys(COMMONS_FILES);
  cards.sort((a, b) => {
    const ai = priority.indexOf(a.scientificName);
    const bi = priority.indexOf(b.scientificName);
    if (ai === -1 && bi === -1) return a.scientificName.localeCompare(b.scientificName);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
  cachedPool = cards;
  return cards;
}

export function fruitMemoryPoolSize() {
  return fruitMemoryPool().length;
}

export type MemoryDifficulty = "easy" | "medium" | "pro";
export type MemoryMode = "classic" | "explorer";

export const MEMORY_PAIR_COUNTS: Record<MemoryDifficulty, number> = {
  easy: 6,
  medium: 8,
  pro: 12,
};

/** Desired pair count clamped to the available fruit-photo pool (game never blocks). */
export function memoryPairCount(difficulty: MemoryDifficulty) {
  const desired = MEMORY_PAIR_COUNTS[difficulty];
  const available = fruitMemoryPoolSize();
  if (available <= 0) return 0;
  return Math.min(desired, available);
}

function shuffle<T>(items: T[]) {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function pickMemoryRound(pairCount: number) {
  const pool = fruitMemoryPool().filter((fruit) => hasVerifiedFruitImage(fruit));
  if (pool.length === 0) return [] as MemoryFruit[];
  const take = Math.min(Math.max(0, pairCount), pool.length);
  return shuffle(pool).slice(0, take);
}

/** Warm image cache so flips feel instant after deal. */
export function preloadMemoryImages(fruits: MemoryFruit[]) {
  if (typeof window === "undefined") return;
  for (const fruit of fruits) {
    if (!fruit.imageUrl) continue;
    const img = new window.Image();
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    img.src = fruit.imageUrl;
  }
}

export function memoryCommonName(fruit: MemoryFruit, locale: UiLang) {
  return commonName({ name: fruit.scientificName, commonNames: fruit.commonNames }, locale);
}

export function memoryBlurb(fruit: MemoryFruit, locale: UiLang) {
  return textByLang(locale, fruit.blurb) || fruit.blurb.de || fruit.scientificName;
}

export function floraSpotterFruitUrl(scientificName: string) {
  const bare = scientificName.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
  return `https://www.floraspotter.com/app?view=map&search=${encodeURIComponent(bare)}`;
}

export function cladogramFruitUrl(scientificName: string, locale: UiLang) {
  return `/kladogramm?taxon=${encodeURIComponent(scientificName)}&lang=${locale}`;
}

export const EXOTENINSEL_URL = "https://www.exoteninsel.com";
