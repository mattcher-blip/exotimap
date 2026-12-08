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

/** Stable Wikimedia Commons file names (resolved via Special:FilePath). */
const COMMONS_FILES: Record<string, string> = {
  "Plinia cauliflora": "Jabuticabas.jpg",
  "Plinia edulis": "Cambuca_fruta.jpg",
  "Plinia trunciflora": "Jabuticaba_de_cabinho.jpg",
  "Eugenia uniflora": "Eugenia_uniflora_fruit.jpg",
  "Eugenia brasiliensis": "Eugenia_brasiliensis_fruit.jpg",
  "Eugenia involucrata": "Eugenia_involucrata_fruit.jpg",
  "Eugenia pyriformis": "Eugenia_pyriformis.jpg",
  "Myrciaria dubia": "Myrciaria_dubia_fruit.jpg",
  "Myrciaria floribunda": "Myrciaria_floribunda_fruits.jpg",
  "Psidium guajava": "Psidium_guajava_fruit.jpg",
  "Psidium cattleyanum": "Psidium_cattleianum_fruits.jpg",
  "Acca sellowiana": "Acca_sellowiana_fruit.jpg",
  "Campomanesia xanthocarpa": "Campomanesia_xanthocarpa_fruit.jpg",
  "Syzygium jambos": "Syzygium_jambos_fruit.jpg",
  "Syzygium cumini": "Syzygium_cumini_fruits.jpg",
  "Syzygium malaccense": "Syzygium_malaccense_fruit.jpg",
  "Syzygium samarangense": "Syzygium_samarangense_fruit.jpg",
  "Syzygium aqueum": "Syzygium_aqueum_fruit.jpg",
  "Ugni molinae": "Ugni_molinae_fruit.jpg",
  "Luma apiculata": "Luma_apiculata_fruit.jpg",
  "Malus domestica": "Red_Apple.jpg",
  "Fragaria ananassa": "Strawberries.jpg",
  "Prunus domestica": "Plums.jpg",
  "Prunus avium": "Cherry_Stella444.jpg",
  "Artocarpus heterophyllus": "Jackfruit_hanging.JPG",
  "Annona cherimola": "Annona_cherimola_fruit.jpg",
  "Annona squamosa": "Annona_squamosa_fruit.jpg",
  "Annona muricata": "Annona_muricata_fruit.jpg",
  "Chrysophyllum cainito": "Chrysophyllum_cainito_fruit.jpg",
  "Ananas comosus": "Pineapple_and_cross_section.jpg",
  "Persea americana": "Avocado_with_cross_section.jpg",
  "Mangifera indica": "Mangoes_01.jpg",
  "Carica papaya": "Papaya_cross_section_BNC.jpg",
  "Punica granatum": "Pomegranate_fruit.jpg",
  "Passiflora edulis": "Passion_fruit_-_whole_and_halved.jpg",
  "Musa acuminata": "Bananas.jpg",
  "Citrus limon": "Lemon.jpg",
  "Citrus reticulata": "Mandarin_Oranges.jpg",
  "Litchi chinensis": "Litchi_chinensis_fruits.jpg",
  "Dimocarpus longan": "Longan_fruit.jpg",
  "Durio zibethinus": "Durian_in_black.jpg",
  "Garcinia mangostana": "Purplemangosteen.jpg",
  "Theobroma cacao": "Cacao_pods_in_various_stages.JPG",
  "Ficus carica": "Common_fig_fruit.jpg",
  "Olea europaea": "Olivesfromjordan.jpg",
  "Vitis vinifera": "Table_grapes_on_display.jpg",
  "Actinidia deliciosa": "Kiwi_(Actinidia_chinensis)_1_Luc_Viatour.jpg",
  "Averrhoa carambola": "Starfruit.jpg",
  "Nephelium lappaceum": "Rambutan_white_background.jpg",
  "Pouteria sapota": "Mamey_sapote.jpg",
  "Manilkara zapota": "Chikoo_fruit.jpg",
  "Hylocereus undatus": "Pitaya_cross_section_ed2.jpg",
  "Opuntia ficus-indica": "Opuntia_ficus-indica_fruit.jpg",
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
    const local = taxon.image?.trim();
    const commons = COMMONS_FILES[taxon.name];
    const imageUrl = local || (commons ? commonsUrl(commons) : "");
    if (!imageUrl) continue;
    seen.add(key);
    cards.push(toCard(taxon, imageUrl));
  }
  // Priority order: featured fruits first for nicer default draws.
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
