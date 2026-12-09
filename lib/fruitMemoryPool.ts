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
 * Reject maps, bark/trunk, whole trees/crowns, flowers/leaves, and graphics.
 * Patterns stay specific enough to avoid wiping legitimate fruit filenames.
 */
const NON_FRUIT_SUBJECT_RE =
  /(?:^|[^a-z0-9])(?:map|maps|distribution|range|karte|areal|locator)(?:[^a-z0-9]|$)|map[_-]|[_-]map|area[_-]?map|map[_-]?area|(?:^|[^a-z0-9])(?:bark|trunk|stamm|staemme|stämme|rinde|holz|wood|woody|timber|canopy|habit(?:us)?|crown|wald)(?:[^a-z0-9]|$)|(?:^|[^a-z0-9])(?:tree|trees|baum|baeume|bäume|krone)(?:[^a-z0-9]|$)|flower|flowers|blossom|blossoms|inflorescence|bluete|blüte|bluet|blatt|blaetter|blätter|(?:^|[^a-z0-9])(?:leaf|leaves)(?:[^a-z0-9]|$)|diagram|schema|schematic|infographic|illustration|drawing|sketch|clipart|vector|\.svg(?:$|\?)|[_-]svg|logo|icon|emoji|formula|molecule|skeleton|cladogram|phylogen|chart|graph|table|spreadsheet|flag|coat.of.arms|wikipedia-logo|commons-logo|ambox|pencil|symbol|silhouette/i;

/** Positive fruit-photo signals in filenames / paths / tags / alt text. */
const FRUIT_SUBJECT_RE =
  /fruit|fruits|frucht|früchte|fruechte|berry|berries|beere|beeren|drupe|pod|pods|aril|arils|jabuticaba|jaboticaba|cambuca|cambuci|camu[_-]?camu|jambu|caimito|mango|mangoes|papaya|pomegranate|passion|lychee|litchi|longan|durian|mangosteen|rambutan|mamey|sapodilla|pitaya|pitahaya|jackfruit|cherimoya|soursop|guava|feijoa|grumichama|uvaia|cagaita|araza|ara[cç][aá]-?boi|gabiroba|carambola|starfruit|pitanga|acerola|cabeludinha|rumberry|ugni|chirimoya|atemoya|biriba|umbu|caj[aá]|mombin|salak|ackee|miracle[_-]?fruit/i;

/**
 * Curated Wikimedia Commons fruit photographs (fruit-in-frame filenames).
 * Entries here are trusted unless NON_FRUIT_SUBJECT_RE matches.
 * Staples, bark/tree/habit shots and graphics are not listed.
 */
const COMMONS_FILES: Record<string, string> = {
  // Plinia / jaboticabas
  "Plinia cauliflora": "Jabuticabas.jpg",
  "Plinia edulis": "Cambuca.jpg",
  "Plinia trunciflora": "Jabuticaba.jpg",
  "Plinia coronata": "Jabuticaba_coroada_fruits.jpg",
  "Plinia phitrantha": "Plinia_phitrantha_fruit.jpg",
  // Eugenia
  "Eugenia uniflora": "Eugenia_uniflora.jpg",
  "Eugenia brasiliensis": "Grumichama_fruit.jpg",
  "Eugenia stipitata": "Eugenia_stipitata_fruit.jpg",
  "Eugenia pyriformis": "Uvaia_fruit.jpg",
  "Eugenia involucrata": "Eugenia_involucrata_fruits.jpg",
  "Eugenia dysenterica": "Cagaita_fruit.jpg",
  "Eugenia selloi": "Eugenia_selloi_fruit.jpg",
  "Eugenia luschnathiana": "Eugenia_luschnathiana_fruit.jpg",
  "Eugenia aggregata": "Eugenia_aggregata_fruit.jpg",
  "Eugenia victoriana": "Eugenia_victoriana_fruit.jpg",
  "Eugenia reinwardtiana": "Eugenia_reinwardtiana_fruit.jpg",
  // Myrciaria / allies
  "Myrciaria dubia": "Camu_camu.jpg",
  "Myrciaria floribunda": "Myrciaria_floribunda_fruit.jpg",
  "Myrciaria glazioviana": "Cabeludinha_fruit.jpg",
  "Myrciaria vexator": "Myrciaria_vexator_fruit.jpg",
  "Myrciaria jaboticaba": "Myrciaria_jaboticaba_fruit.jpg",
  // Psidium / Acca / Campomanesia
  "Psidium guajava": "Psidium_guajava_fruit.jpg",
  "Psidium cattleyanum": "Psidium_cattleianum_fruits.jpg",
  "Psidium friedrichsthalianum": "Psidium_friedrichsthalianum_fruit.jpg",
  "Psidium guineense": "Psidium_guineense_fruit.jpg",
  "Psidium cattleianum": "Psidium_cattleianum_fruits.jpg",
  "Acca sellowiana": "Feijoa_fruit.jpg",
  "Campomanesia phaea": "Cambuci_fruit.jpg",
  "Campomanesia xanthocarpa": "Gabiroba_fruit.jpg",
  "Campomanesia lineatifolia": "Campomanesia_lineatifolia_fruit.jpg",
  "Campomanesia adamantium": "Campomanesia_adamantium_fruit.jpg",
  "Campomanesia guazumifolia": "Campomanesia_guazumifolia_fruit.jpg",
  // Syzygium
  "Syzygium jambos": "Syzygium_jambos_fruit.jpg",
  "Syzygium cumini": "Syzygium_cumini_fruit.jpg",
  "Syzygium samarangense": "Syzygium_samarangense_fruit.jpg",
  "Syzygium aqueum": "Jambu_air.jpg",
  "Syzygium malaccense": "Syzygium_malaccense_fruit.jpg",
  "Syzygium paniculatum": "Syzygium_paniculatum_fruit.jpg",
  "Syzygium australe": "Syzygium_australe_fruit.jpg",
  // Other Myrtaceae berries
  "Ugni molinae": "Ugni_molinae_fruit.jpg",
  "Rhodomyrtus tomentosa": "Rhodomyrtus_tomentosa_fruit.jpg",
  "Pimenta dioica": "Pimenta_dioica_fruits.jpg",
  // Tropical extras present in cladogram / EXTRA nodes
  "Artocarpus heterophyllus": "Jackfruit_hanging.JPG",
  "Annona cherimola": "Annona_cherimola.jpg",
  "Annona squamosa": "Annona_squamosa_fruit.jpg",
  "Annona muricata": "Annona_muricata.jpg",
  "Annona reticulata": "Annona_reticulata_fruit.jpg",
  "Rollinia deliciosa": "Rollinia_deliciosa_fruit.jpg",
  "Chrysophyllum cainito": "Caimito.jpg",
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
  "Pouteria caimito": "Pouteria_caimito_fruit.jpg",
  "Manilkara zapota": "Sapodilla.jpg",
  "Hylocereus undatus": "Pitaya.jpg",
  "Selenicereus undatus": "Pitaya.jpg",
  "Averrhoa carambola": "Carambola_fruit.jpg",
  "Averrhoa bilimbi": "Averrhoa_bilimbi_fruit.jpg",
  "Spondias purpurea": "Spondias_purpurea_fruit.jpg",
  "Spondias mombin": "Spondias_mombin_fruit.jpg",
  "Spondias dulcis": "Spondias_dulcis_fruit.jpg",
  "Theobroma cacao": "Cacao_pods.jpg",
  "Blighia sapida": "Ackee_fruit.jpg",
  "Synsepalum dulcificum": "Miracle_fruit.jpg",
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
    "Caimito.jpg",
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

/** True when path/name/tags look like maps, bark, trees, flowers, leaves, or graphics. */
export function looksLikeNonFruitAsset(...parts: Array<string | null | undefined>) {
  return NON_FRUIT_SUBJECT_RE.test(assetText(...parts));
}

/** True when the asset clearly signals a fruit photograph. */
export function looksLikeFruitPhoto(...parts: Array<string | null | undefined>) {
  const text = assetText(...parts);
  if (!text || looksLikeNonFruitAsset(text)) return false;
  if (FRUIT_SUBJECT_RE.test(text)) return true;
  return [...parts].some((part) => {
    if (!part) return false;
    return FRUIT_BASENAME_ALLOW.has(basenameOf(part).toLowerCase());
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
  taxonImage?: string | null,
  meta?: { alt?: string | null; tags?: string | null },
) {
  if (EXCLUDED_COMMON_SPECIES.has(scientificName.toLowerCase())) return "";
  const commons = COMMONS_FILES[scientificName];
  if (commons && isCuratedFruitFile(commons) && !looksLikeNonFruitAsset(meta?.alt, meta?.tags)) {
    return commonsUrl(commons);
  }
  const local = taxonImage?.trim();
  if (
    local &&
    local.startsWith("/") &&
    !local.includes("://") &&
    isFruitPhotoAsset(local, meta?.alt, meta?.tags)
  ) {
    return local;
  }
  return "";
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

  // 1) Primary: curated Commons map ∩ cladogram fruit candidates
  for (const [scientificName, fileName] of Object.entries(COMMONS_FILES)) {
    if (!isCuratedFruitFile(fileName)) continue;
    const taxon = taxonByScientificName(scientificName);
    if (!taxon || !isFruitCandidate(taxon)) continue;
    const key = taxon.name.toLowerCase();
    if (seen.has(key)) continue;
    const imageUrl = resolveMemoryImageUrl(taxon.name, taxon.image);
    if (!imageUrl) continue;
    seen.add(key);
    cards.push(toCard(taxon, imageUrl));
  }

  // 2) Secondary: local fruit photos on other fruit candidates
  for (const taxon of TAXA) {
    if (!isFruitCandidate(taxon)) continue;
    const key = taxon.name.toLowerCase();
    if (seen.has(key)) continue;
    const local = taxon.image?.trim();
    if (!local) continue;
    const imageUrl = resolveMemoryImageUrl(taxon.name, local);
    if (!imageUrl || imageUrl.startsWith("http")) continue;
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
  const pool = fruitMemoryPool();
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
