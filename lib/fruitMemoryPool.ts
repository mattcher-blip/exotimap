/**
 * Fruit Memory card pool — curated exotic / botanically interesting fruit photos only.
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
  ].map((name) => name.toLowerCase()),
);

/** File-/path tokens that usually mean diagrams, maps, icons — not fruit photographs. */
const GRAPHIC_PATH_RE =
  /diagram|schema|schematic|infographic|illustration|drawing|sketch|clipart|vector|logo|icon|emoji|formula|molecule|skeleton|cladogram|phylogen|chart|table|spreadsheet|map[_-]|[_-]map|locator|flag|coat.of.arms|wikipedia-logo|commons-logo|ambox|pencil|symbol|silhouette(?!.*fruit)/i;

/**
 * Curated Wikimedia Commons fruit photographs (verified Special:FilePath → 200).
 * Common staples and non-photo graphics are not listed here.
 */
const COMMONS_FILES: Record<string, string> = {
  "Plinia cauliflora": "Jabuticabas.jpg",
  "Plinia edulis": "Cambuca.jpg",
  "Plinia trunciflora": "Jabuticaba.jpg",
  "Eugenia uniflora": "Eugenia_uniflora.jpg",
  "Myrciaria dubia": "Camu_camu.jpg",
  "Psidium guajava": "Psidium_guajava_fruit.jpg",
  "Psidium cattleyanum": "Psidium_cattleianum.jpg",
  "Acca sellowiana": "Acca_sellowiana.jpg",
  "Syzygium jambos": "Syzygium_jambos_fruit.jpg",
  "Syzygium cumini": "Syzygium_cumini_fruit.jpg",
  "Syzygium samarangense": "Syzygium_samarangense_fruit.jpg",
  "Syzygium aqueum": "Jambu_air.jpg",
  "Luma apiculata": "Arrayán.jpg",
  "Artocarpus heterophyllus": "Jackfruit_hanging.JPG",
  "Annona cherimola": "Annona_cherimola.jpg",
  "Annona squamosa": "Annona_squamosa_fruit.jpg",
  "Annona muricata": "Annona_muricata.jpg",
  "Chrysophyllum cainito": "Caimito.jpg",
  "Mangifera indica": "Mangoes_01.jpg",
  "Carica papaya": "Papaya_cross_section_BNC.jpg",
  "Punica granatum": "Pomegranate_fruit.jpg",
  "Passiflora edulis": "Passion_fruit.jpg",
  "Litchi chinensis": "Lychee.jpg",
  "Dimocarpus longan": "Longan_fruits.jpg",
  "Durio zibethinus": "Durian_in_black.jpg",
  "Garcinia mangostana": "Mangosteens.jpg",
  "Theobroma cacao": "Cacao_tree.jpg",
  "Nephelium lappaceum": "Rambutan.jpg",
  "Pouteria sapota": "Mamey.jpg",
  "Manilkara zapota": "Sapodilla.jpg",
  "Hylocereus undatus": "Pitaya.jpg",
};

/** Genera that count as fruit cards even without fruitNotes. */
const FRUIT_GENERA = new Set(
  [
    "plinia",
    "eugenia",
    "myrciaria",
    "psidium",
    "acca",
    "campomanesia",
    "syzygium",
    "ugni",
    "luma",
    "artocarpus",
    "annona",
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
    "opuntia",
    "rhodomyrtus",
    "amomyrtus",
    "feijoa",
  ].map((g) => g.toLowerCase()),
);

function commonsUrl(fileName: string) {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=800`;
}

function genusToken(name: string) {
  return name.trim().split(/\s+/)[0]?.toLowerCase() ?? "";
}

function looksLikeGraphicAsset(pathOrFile: string) {
  return GRAPHIC_PATH_RE.test(pathOrFile);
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
  if (FRUIT_GENERA.has(genusToken(taxon.name))) return true;
  const notes = `${taxon.fruitNotes ?? ""} ${taxon.summary ?? ""}`.toLowerCase();
  return /beere|frucht|obst|berry|fruit|edible|essbar|fleisch/.test(notes);
}

/** Prefer curated Commons fruit photos — never unverified or graphic-looking assets. */
export function resolveMemoryImageUrl(scientificName: string, taxonImage?: string | null) {
  if (EXCLUDED_COMMON_SPECIES.has(scientificName.toLowerCase())) return "";
  const commons = COMMONS_FILES[scientificName];
  if (commons && !looksLikeGraphicAsset(commons)) return commonsUrl(commons);
  const local = taxonImage?.trim();
  if (local && local.startsWith("/") && !local.includes("://") && !looksLikeGraphicAsset(local)) {
    return local;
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

let cachedPool: MemoryFruit[] | null = null;

/** Exotic / Myrtaceae-focused fruit species with curated photographic images. */
export function fruitMemoryPool(): MemoryFruit[] {
  if (cachedPool) return cachedPool;
  const cards: MemoryFruit[] = [];
  const seen = new Set<string>();
  for (const taxon of TAXA) {
    if (!isFruitCandidate(taxon)) continue;
    const key = taxon.name.toLowerCase();
    if (seen.has(key)) continue;
    if (!(taxon.name in COMMONS_FILES)) continue;
    const imageUrl = resolveMemoryImageUrl(taxon.name, taxon.image);
    if (!imageUrl || looksLikeGraphicAsset(imageUrl)) continue;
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

function shuffle<T>(items: T[]) {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function pickMemoryRound(pairCount: number) {
  const pool = fruitMemoryPool();
  if (pool.length === 0) return [] as MemoryFruit[];
  const take = Math.min(pairCount, pool.length);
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
