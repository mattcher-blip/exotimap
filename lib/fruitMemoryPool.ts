/**
 * Fruit Memory card pool — species from the cladogram that have curated fruit images.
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

/**
 * Curated Wikimedia Commons file names (verified Special:FilePath → 200).
 * Broken legacy names (e.g. Cambuca_fruta.jpg, Annona_muricata_fruit.jpg) are replaced here.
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
  "Malus domestica": "Red_Apple.jpg",
  "Fragaria ananassa": "Strawberries.jpg",
  "Prunus domestica": "Plums.jpg",
  "Prunus avium": "Cherry_Stella444.jpg",
  "Artocarpus heterophyllus": "Jackfruit_hanging.JPG",
  "Annona cherimola": "Annona_cherimola.jpg",
  "Annona squamosa": "Annona_squamosa_fruit.jpg",
  "Annona muricata": "Annona_muricata.jpg",
  "Chrysophyllum cainito": "Caimito.jpg",
  "Ananas comosus": "Pineapple_and_cross_section.jpg",
  "Persea americana": "Avocado_with_cross_section.jpg",
  "Mangifera indica": "Mangoes_01.jpg",
  "Carica papaya": "Papaya_cross_section_BNC.jpg",
  "Punica granatum": "Pomegranate_fruit.jpg",
  "Passiflora edulis": "Passion_fruit.jpg",
  "Musa acuminata": "Bananas.jpg",
  "Citrus limon": "Lemon.jpg",
  "Citrus reticulata": "Mandarin_oranges.jpg",
  "Litchi chinensis": "Lychee.jpg",
  "Dimocarpus longan": "Longan_fruits.jpg",
  "Durio zibethinus": "Durian_in_black.jpg",
  "Garcinia mangostana": "Mangosteens.jpg",
  "Theobroma cacao": "Cacao_tree.jpg",
  "Ficus carica": "Figs.jpg",
  "Olea europaea": "Olives.jpg",
  "Vitis vinifera": "Grapes.jpg",
  "Actinidia deliciosa": "Kiwifruit.jpg",
  "Nephelium lappaceum": "Rambutan.jpg",
  "Pouteria sapota": "Mamey.jpg",
  "Manilkara zapota": "Sapodilla.jpg",
  "Hylocereus undatus": "Pitaya.jpg",
};

/** Local, always-available overrides (preferred over Commons). */
const LOCAL_FILES: Record<string, string> = {
  "Malus domestica": "/grafting/apple.jpg",
  "Mangifera indica": "/grafting/mango.jpg",
  "Actinidia deliciosa": "/grafting/kiwi-2.jpg",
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
    "malus",
    "fragaria",
    "prunus",
    "artocarpus",
    "annona",
    "chrysophyllum",
    "ananas",
    "persea",
    "mangifera",
    "carica",
    "punica",
    "passiflora",
    "musa",
    "citrus",
    "litchi",
    "dimocarpus",
    "durio",
    "garcinia",
    "theobroma",
    "ficus",
    "olea",
    "vitis",
    "actinidia",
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
  if (FRUIT_GENERA.has(genusToken(taxon.name))) return true;
  const notes = `${taxon.fruitNotes ?? ""} ${taxon.summary ?? ""}`.toLowerCase();
  return /beere|frucht|obst|berry|fruit|edible|essbar|fleisch/.test(notes);
}

/** Prefer local overrides, then curated Commons — never unverified remote paths. */
export function resolveMemoryImageUrl(scientificName: string, taxonImage?: string | null) {
  const localOverride = LOCAL_FILES[scientificName];
  if (localOverride) return localOverride;
  const commons = COMMONS_FILES[scientificName];
  if (commons) return commonsUrl(commons);
  const local = taxonImage?.trim();
  if (local && local.startsWith("/") && !local.includes("://")) return local;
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

/** All cladogram fruit species with a curated (or local) image. */
export function fruitMemoryPool(): MemoryFruit[] {
  if (cachedPool) return cachedPool;
  const cards: MemoryFruit[] = [];
  const seen = new Set<string>();
  for (const taxon of TAXA) {
    if (!isFruitCandidate(taxon)) continue;
    const key = taxon.name.toLowerCase();
    if (seen.has(key)) continue;
    const imageUrl = resolveMemoryImageUrl(taxon.name, taxon.image);
    if (!imageUrl) continue;
    seen.add(key);
    cards.push(toCard(taxon, imageUrl));
  }
  const priority = [...Object.keys(LOCAL_FILES), ...Object.keys(COMMONS_FILES)];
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
