import { explainBotanicalName } from "@/lib/botanicalNames";
import type { Locale } from "@/lib/i18n";
import type { LexiconEntry, LexiconExplanation, LexiconImage, LexiconPlacement, LexiconProfile, LexiconRecord } from "@/lib/lexiconCatalog";
import { matchesLocale } from "@/lib/proseLanguage";

const UA = "exotimap/0.1 (https://www.exotimap.com; botanical lexicon)";
const GBIF_BACKBONE = "d7dddbf4-2cf0-4f39-9b2a-bb099caae36c";
const SUCCESS_MS = 1000 * 60 * 60 * 12;
const MISS_MS = 1000 * 60 * 15;

type CacheHit<T> = { at: number; ttl: number; value: T };
const memory = new Map<string, CacheHit<unknown>>();

type Rank = "GENUS" | "SPECIES" | "FAMILY";

type TaxonFacts = {
  name: string;
  rank: Rank;
  family?: string;
  genus?: string;
  order?: string;
  genusKey?: number;
  usageKey?: number;
  species: string[];
  source: "POWO" | "GBIF";
};

type WikiPage = {
  language: string;
  title: string;
  description: string;
  extract: string;
  thumbnail: string | null;
  kind: "plant" | "concept";
};

const ANIMAL =
  /\b(moth|butterfly|beetle|insect|spider|fish|bird|wasp|ant|bee|fly|frog|snake|lizard|mammal|crustacean|mollusc|worm|larva|animal|reptile|amphibian|käfer|motte|schmetterling|spinne|fisch|vogel|insekt|tier|inseto|mariposa|insecto|pez|ave|oiseau|poisson|insecte|uccello|pesce|insetto|ragno|scarab|lepidoptera|coleoptera)\b/i;

const PLANT =
  /\b(plant|flowering plant|tree|shrub|herb|myrtle|myrtaceae|angiosperm|herbarium|leaf|flower|fruit|pflanze|baum|strauch|blüte|frucht|blatt|planta|árvore|arbusto|flor|fruto|folha|plante|arbre|arbuste|fleur|feuille|pianta|albero|fiore|foglia|gattung|genus of|species of|family of|famille|género|gênero|genere)\b/i;

const SKIP_IMAGE =
  /map|locator|distribution|range map|icon|logo|flag|acid|formula|molecule|chemical|skeleton|wikipedia-logo|commons-logo|red pencil|ambox|coat of arms|locator/i;

type Copy = {
  genus: string;
  species: string;
  family: string;
  named: string;
  area: string;
  growth: string;
  vary: string;
  list: string;
  example: string;
  epithetUse: string;
  epithetFound: string;
  epithetPlace: string;
  epithetContext: string;
  basionym: string;
  vernacular: string;
  inFamily: string;
  inGenus: string;
  inOrder: string;
};

const COPY: Record<Locale, Copy> = {
  de: {
    genus: "{name} ist eine akzeptierte Pflanzengattung{family}.",
    species: "{name} ist ein akzeptierter Artname{genus}{family}.",
    family: "{name} ist eine akzeptierte Pflanzenfamilie{order}.",
    named: "Benannt ist der Name nach {person}.",
    area: "Das Areal umfasst {area}.",
    growth: "Zum Wuchs nennen die Quellen: {size}.",
    vary: "Wuchs, Blätter, Blüten und Früchte unterscheiden sich zwischen den Arten.",
    list: "Die Artenliste nennt die akzeptierten Artnamen aus der taxonomischen Quelle.",
    example: "{name} ist ein akzeptierter Artname.",
    epithetUse: "{name} ist ein akzeptierter Artname mit diesem Epitheton.",
    epithetFound: "In akzeptierten Pflanzennamen kommt es vor bei: {names}.",
    epithetPlace: "{name} ist eine akzeptierte Art{genus}{family}.",
    epithetContext: "Das Suchwort ist das Artepitheton dieser akzeptierten Artnamen. Die Einordnung folgt diesen Arten, nicht einer allgemeinen Beschreibung der Gattung.",
    basionym: "Das Basionym ist {name}.",
    vernacular: "Belegte Trivialnamen sind {names}.",
    inFamily: " in der Familie {family}",
    inGenus: " in der Gattung {genus}",
    inOrder: " in der Ordnung {order}",
  },
  en: {
    genus: "{name} is an accepted genus of plants{family}.",
    species: "{name} is an accepted species name{genus}{family}.",
    family: "{name} is an accepted plant family{order}.",
    named: "The name commemorates {person}.",
    area: "The range includes {area}.",
    growth: "The sources describe the growth as: {size}.",
    vary: "Habit, leaves, flowers and fruits differ among the species.",
    list: "The species list gives the accepted names from the taxonomic source.",
    example: "{name} is an accepted species name.",
    epithetUse: "{name} is an accepted species name that carries this epithet.",
    epithetFound: "Among accepted plant names it occurs in: {names}.",
    epithetPlace: "{name} is an accepted species{genus}{family}.",
    epithetContext: "The query is the specific epithet of these accepted species names. The note follows those species, not a general account of the genus.",
    basionym: "The basionym is {name}.",
    vernacular: "Recorded vernacular names include {names}.",
    inFamily: " in the family {family}",
    inGenus: " in the genus {genus}",
    inOrder: " in the order {order}",
  },
  pt: {
    genus: "{name} é um género de plantas aceite{family}.",
    species: "{name} é um nome de espécie aceite{genus}{family}.",
    family: "{name} é uma família de plantas aceite{order}.",
    named: "O nome recorda {person}.",
    area: "A área inclui {area}.",
    growth: "As fontes descrevem o porte assim: {size}.",
    vary: "Porte, folhas, flores e frutos diferem entre as espécies.",
    list: "A lista de espécies traz os nomes aceites da fonte taxonómica.",
    example: "{name} é um nome de espécie aceite.",
    epithetUse: "{name} é um nome de espécie aceite com este epíteto.",
    epithetFound: "Em nomes de plantas aceites ocorre em: {names}.",
    epithetPlace: "{name} é uma espécie aceite{genus}{family}.",
    epithetContext: "A busca é o epíteto específico destes nomes de espécie aceites. A nota segue essas espécies, não uma descrição geral do género.",
    basionym: "O basiônimo é {name}.",
    vernacular: "Nomes vernáculos registados: {names}.",
    inFamily: " na família {family}",
    inGenus: " no género {genus}",
    inOrder: " na ordem {order}",
  },
  es: {
    genus: "{name} es un género de plantas aceptado{family}.",
    species: "{name} es un nombre de especie aceptado{genus}{family}.",
    family: "{name} es una familia de plantas aceptada{order}.",
    named: "El nombre recuerda a {person}.",
    area: "El área incluye {area}.",
    growth: "Las fuentes describen el porte así: {size}.",
    vary: "Porte, hojas, flores y frutos difieren entre las especies.",
    list: "La lista de especies reúne los nombres aceptados de la fuente taxonómica.",
    example: "{name} es un nombre de especie aceptado.",
    epithetUse: "{name} es un nombre de especie aceptado con este epíteto.",
    epithetFound: "En nombres de plantas aceptados aparece en: {names}.",
    epithetPlace: "{name} es una especie aceptada{genus}{family}.",
    epithetContext: "La búsqueda es el epíteto específico de estos nombres de especie aceptados. La nota sigue esas especies, no una descripción general del género.",
    basionym: "El basiónimo es {name}.",
    vernacular: "Nombres vernáculos registrados: {names}.",
    inFamily: " en la familia {family}",
    inGenus: " en el género {genus}",
    inOrder: " en el orden {order}",
  },
  fr: {
    genus: "{name} est un genre de plantes accepté{family}.",
    species: "{name} est un nom d’espèce accepté{genus}{family}.",
    family: "{name} est une famille de plantes acceptée{order}.",
    named: "Le nom rappelle {person}.",
    area: "L’aire comprend {area}.",
    growth: "Les sources décrivent le port ainsi : {size}.",
    vary: "Le port, les feuilles, les fleurs et les fruits diffèrent selon les espèces.",
    list: "La liste d’espèces donne les noms acceptés de la source taxonomique.",
    example: "{name} est un nom d’espèce accepté.",
    epithetUse: "{name} est un nom d’espèce accepté qui porte cette épithète.",
    epithetFound: "Parmi les noms de plantes acceptés, il figure dans : {names}.",
    epithetPlace: "{name} est une espèce acceptée{genus}{family}.",
    epithetContext: "La recherche est l’épithète spécifique de ces noms d’espèce acceptés. La note suit ces espèces, pas un portrait général du genre.",
    basionym: "Le basionyme est {name}.",
    vernacular: "Noms vernaculaires attestés : {names}.",
    inFamily: " dans la famille des {family}",
    inGenus: " dans le genre {genus}",
    inOrder: " dans l’ordre des {order}",
  },
  it: {
    genus: "{name} è un genere di piante accettato{family}.",
    species: "{name} è un nome di specie accettato{genus}{family}.",
    family: "{name} è una famiglia di piante accettata{order}.",
    named: "Il nome ricorda {person}.",
    area: "L’areale comprende {area}.",
    growth: "Le fonti descrivono il portamento così: {size}.",
    vary: "Portamento, foglie, fiori e frutti differiscono tra le specie.",
    list: "L’elenco delle specie riporta i nomi accettati della fonte tassonomica.",
    example: "{name} è un nome di specie accettato.",
    epithetUse: "{name} è un nome di specie accettato che porta questo epiteto.",
    epithetFound: "Nei nomi di piante accettati compare in: {names}.",
    epithetPlace: "{name} è una specie accettata{genus}{family}.",
    epithetContext: "La ricerca è l’epiteto specifico di questi nomi di specie accettati. La nota segue queste specie, non un ritratto generale del genere.",
    basionym: "Il basionimo è {name}.",
    vernacular: "Nomi vernacolari attestati: {names}.",
    inFamily: " nella famiglia {family}",
    inGenus: " nel genere {genus}",
    inOrder: " nell’ordine {order}",
  },
};

const REGIONS: { test: RegExp; label: Record<Locale, string> }[] = [
  { test: /tropics|tropen|trópicos|tropiques|tropici/i, label: { de: "Tropen", en: "tropics", pt: "trópicos", es: "trópicos", fr: "tropiques", it: "tropici" } },
  { test: /subtropics|subtropen|subtrópicos|subtropicales|subtropicales|subtropicaux|subtropicali/i, label: { de: "Subtropen", en: "subtropics", pt: "subtrópicos", es: "subtrópicos", fr: "subtropiques", it: "subtropicali" } },
  { test: /\basia\b|asien|ásia|asie/i, label: { de: "Asien", en: "Asia", pt: "Ásia", es: "Asia", fr: "Asie", it: "Asia" } },
  { test: /africa|afrika|áfrica|afrique/i, label: { de: "Afrika", en: "Africa", pt: "África", es: "África", fr: "Afrique", it: "Africa" } },
  { test: /\bbrazil\b|brasil/i, label: { de: "Brasilien", en: "Brazil", pt: "Brasil", es: "Brasil", fr: "Brésil", it: "Brasile" } },
  { test: /america|amerika|américa|amérique/i, label: { de: "Amerika", en: "America", pt: "América", es: "América", fr: "Amérique", it: "America" } },
  { test: /australia|australien|austrália|australie/i, label: { de: "Australien", en: "Australia", pt: "Austrália", es: "Australia", fr: "Australie", it: "Australia" } },
  { test: /europe|europa|europe/i, label: { de: "Europa", en: "Europe", pt: "Europa", es: "Europa", fr: "Europe", it: "Europa" } },
  { test: /polynesia|polynesien|polinésia|polinesia|polynésie/i, label: { de: "Polynesien", en: "Polynesia", pt: "Polinésia", es: "Polinesia", fr: "Polynésie", it: "Polinesia" } },
];

const LIFE: { test: RegExp; label: Record<Locale, string> }[] = [
  { test: /\b(trees?|bäume|baum|árvores|árboles|arbres|alberi)\b/i, label: { de: "Bäume", en: "trees", pt: "árvores", es: "árboles", fr: "arbres", it: "alberi" } },
  { test: /\b(shrubs?|sträucher|strauch|arbustos|arbustes|arbusti)\b/i, label: { de: "Sträucher", en: "shrubs", pt: "arbustos", es: "arbustos", fr: "arbustes", it: "arbusti" } },
  { test: /\b(lianas?|lianen|liane|trepadeiras|lianes)\b/i, label: { de: "Lianen", en: "lianas", pt: "lianas", es: "lianas", fr: "lianes", it: "liane" } },
];

function fill(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

function clip(value: string, max: number) {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trim()}…` : clean;
}

function remember<T>(key: string, value: T, ttl: number) {
  memory.set(key, { at: Date.now(), ttl, value });
  return value;
}

async function cached<T>(key: string, load: () => Promise<T | null>): Promise<T | null> {
  const hit = memory.get(key);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.value as T | null;
  const value = await load();
  return remember(key, value, value == null ? MISS_MS : SUCCESS_MS);
}

async function getJson<T>(url: string, timeout: number): Promise<T | null> {
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": UA, "Api-User-Agent": UA },
      signal: AbortSignal.timeout(timeout),
      cache: "no-store",
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function wikiTitle(value: string) {
  return encodeURIComponent(value.trim().replace(/ /g, "_"));
}

function absolute(url: string | undefined) {
  if (!url) return null;
  const full = url.startsWith("//") ? `https:${url}` : url;
  return full.startsWith("https://") ? full : null;
}

async function wikiSummary(title: string, language: string): Promise<WikiPage | null> {
  const key = `wiki:${language}:${title.toLowerCase()}`;
  return cached(key, async () => {
    const data = await getJson<{
      type?: string;
      title?: string;
      description?: string;
      extract?: string;
      thumbnail?: { source?: string };
    }>(`https://${language}.wikipedia.org/api/rest_v1/page/summary/${wikiTitle(title)}`, 4500);
    if (!data || data.type === "disambiguation" || !data.extract) return null;
    const description = data.description ?? "";
    const extract = data.extract ?? "";
    const blob = `${data.title ?? ""} ${description} ${extract.slice(0, 320)}`;
    if (ANIMAL.test(description) || (ANIMAL.test(blob) && !PLANT.test(description))) return null;
    const thumbnail = absolute(data.thumbnail?.source);
    const plant = PLANT.test(description) || PLANT.test(extract.slice(0, 280));
    if (thumbnail && ANIMAL.test(decodeURIComponent(thumbnail))) return { language, title: data.title || title, description, extract, thumbnail: null, kind: plant ? "plant" : "concept" };
    return { language, title: data.title || title, description, extract, thumbnail, kind: plant ? "plant" : "concept" };
  });
}

async function wikiMedia(title: string, language: string, mode: "plant" | "concept"): Promise<LexiconImage[]> {
  const key = `media:${language}:${mode}:${title.toLowerCase()}`;
  return (
    (await cached(key, async () => {
      const data = await getJson<{
        items?: { title?: string; caption?: { text?: string }; srcset?: { src?: string }[] }[];
      }>(`https://${language}.wikipedia.org/api/rest_v1/page/media-list/${wikiTitle(title)}`, 4500);
      const images: LexiconImage[] = [];
      for (const item of data?.items ?? []) {
        const label = `${item.title ?? ""} ${item.caption?.text ?? ""}`;
        if (ANIMAL.test(label) || SKIP_IMAGE.test(label)) continue;
        if (mode === "plant" && /\b(diagram|chart|graph|cladogram|map)\b/i.test(label)) continue;
        const url = absolute(item.srcset?.[0]?.src);
        if (!url || ANIMAL.test(decodeURIComponent(url))) continue;
        images.push({ url, alt: item.caption?.text || title });
        if (images.length >= 6) break;
      }
      return images;
    })) ?? []
  );
}

function regionsOf(text: string, locale: Locale) {
  const found: string[] = [];
  for (const region of REGIONS) {
    if (region.test.test(text) && !found.includes(region.label[locale])) found.push(region.label[locale]);
  }
  return found.join(", ");
}

function sizeOf(text: string, locale: Locale) {
  const height = text.match(/[^.]{0,48}(\d+(?:[.,]\d+)?(?:\s*(?:–|-|to|bis|a)\s*\d+(?:[.,]\d+)?)?)\s*m\b[^.]{0,48}/i);
  if (height && /tall|high|height|hoch|höhe|wuchsh|metre|meter|metro|mètre|metri|tree|baum|arbre|árvore|árbol|albero/i.test(height[0])) {
    return `${height[1].replace(/\s+/g, " ")} m`;
  }
  const forms = LIFE.filter((item) => item.test.test(text)).map((item) => item.label[locale]);
  return forms.length ? forms.join(", ") : "";
}

function personOf(extract: string) {
  const match = extract.match(/named after (?:the )?(?:French |German |Swiss |Swedish |Dutch )?botanist ([^.]+)/i) ?? extract.match(/benannt nach ([^.]+)/i);
  return match ? clip(match[1], 90) : "";
}

type GbifTaxon = {
  usageKey?: number;
  key?: number;
  canonicalName?: string;
  rank?: string;
  status?: string;
  taxonomicStatus?: string;
  matchType?: string;
  kingdom?: string;
  kingdomKey?: number;
  family?: string;
  genus?: string;
  order?: string;
  genusKey?: number;
  confidence?: number;
};

function plantKingdom(row: GbifTaxon) {
  if (row.kingdomKey != null && row.kingdomKey !== 6) return false;
  if (row.kingdom && row.kingdom !== "Plantae") return false;
  return row.kingdom === "Plantae" || row.kingdomKey === 6;
}

function asPlantTaxon(data: GbifTaxon, expected: string): TaxonFacts | null {
  const status = data.taxonomicStatus ?? data.status;
  if (!plantKingdom(data) || status !== "ACCEPTED" || !data.canonicalName) return null;
  if (data.canonicalName.toLowerCase() !== expected.toLowerCase()) return null;
  const rank = data.rank === "GENUS" || data.rank === "SPECIES" || data.rank === "FAMILY" ? data.rank : null;
  if (!rank) return null;
  const usage = data.usageKey ?? data.key;
  return {
    name: data.canonicalName,
    rank,
    family: data.family,
    genus: data.genus || (rank === "GENUS" ? data.canonicalName : undefined),
    order: data.order,
    genusKey: rank === "GENUS" ? usage : data.genusKey,
    usageKey: usage,
    species: [],
    source: "GBIF",
  };
}

async function gbifSearch(name: string, rank: Rank): Promise<TaxonFacts | null> {
  const data = await getJson<{ results?: GbifTaxon[] }>(
    `https://api.gbif.org/v1/species/search?datasetKey=${GBIF_BACKBONE}&q=${encodeURIComponent(name)}&rank=${rank}&status=ACCEPTED&kingdomKey=6&limit=20`,
    5000,
  );
  for (const row of data?.results ?? []) {
    const hit = asPlantTaxon(row, name);
    if (hit?.rank === rank) return hit;
  }
  return null;
}

async function gbifEpithetUses(epithet: string): Promise<LexiconPlacement[]> {
  const key = `gbif-epithet2:${epithet.toLowerCase()}`;
  return (
    (await cached(key, async () => {
      const data = await getJson<{ results?: GbifTaxon[] }>(
        `https://api.gbif.org/v1/species/search?datasetKey=${GBIF_BACKBONE}&q=${encodeURIComponent(epithet)}&rank=SPECIES&status=ACCEPTED&kingdomKey=6&limit=20`,
        5000,
      );
      const byName = new Map<string, LexiconPlacement>();
      for (const row of data?.results ?? []) {
        const scientific = row.canonicalName ?? "";
        const status = row.taxonomicStatus ?? row.status;
        if (!plantKingdom(row) || status !== "ACCEPTED" || byName.has(scientific)) continue;
        if (scientific.toLowerCase().endsWith(` ${epithet.toLowerCase()}`)) {
          byName.set(scientific, { name: scientific, genus: row.genus, family: row.family });
        }
      }
      return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name, "en")).slice(0, 4);
    })) ?? []
  );
}

async function wikiSearchTitle(name: string, language: string, hint: string): Promise<string | null> {
  const key = `wikisearch:${language}:${hint}:${name.toLowerCase()}`;
  return cached(key, async () => {
    const data = await getJson<{ query?: { search?: { title?: string }[] } }>(
      `https://${language}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(`${name} ${hint}`)}&srlimit=5&format=json`,
      4500,
    );
    const needle = name.toLowerCase();
    const hit = data?.query?.search?.find((item) => {
      const title = item.title?.toLowerCase() ?? "";
      return title === needle || title.startsWith(`${needle} (`);
    });
    return hit?.title ?? null;
  });
}

async function gbifMatch(name: string): Promise<TaxonFacts | null> {
  const key = `gbif4:${name.toLowerCase()}`;
  return cached(key, async () => {
    const matched = await getJson<GbifTaxon>(
      `https://api.gbif.org/v1/species/match?name=${encodeURIComponent(name)}&kingdom=Plantae&kingdomKey=6&verbose=false`,
      5000,
    );
    const exact = matched && (!matched.matchType || matched.matchType === "EXACT") ? asPlantTaxon(matched, name) : null;
    if (exact) return exact;
    const rank: Rank = name.includes(" ") ? "SPECIES" : /aceae$/i.test(name) ? "FAMILY" : "GENUS";
    const searched = await gbifSearch(name, rank);
    if (searched) return searched;
    if (rank === "GENUS") return gbifSearch(name, "FAMILY");
    return null;
  });
}

function acceptedChild(row: GbifTaxon, genus: string) {
  const status = row.taxonomicStatus ?? row.status;
  const scientific = row.canonicalName ?? "";
  if (row.rank !== "SPECIES" || status !== "ACCEPTED") return false;
  if (row.kingdom && row.kingdom !== "Plantae") return false;
  if (row.kingdomKey != null && row.kingdomKey !== 6) return false;
  return scientific.toLowerCase().startsWith(`${genus.toLowerCase()} `);
}

async function gbifSpecies(genusKey: number, genus: string): Promise<string[] | null> {
  const key = `gbif-species3:${genusKey}`;
  return cached(key, async () => {
    const names = new Set<string>();
    let offset = 0;
    for (let page = 0; page < 12; page += 1) {
      const data = await getJson<{ endOfRecords?: boolean; results?: GbifTaxon[] }>(
        `https://api.gbif.org/v1/species/${genusKey}/children?rank=SPECIES&status=ACCEPTED&limit=300&offset=${offset}`,
        8000,
      );
      const rows = data?.results ?? [];
      if (!rows.length) break;
      for (const row of rows) {
        if (acceptedChild(row, genus) && row.canonicalName) names.add(row.canonicalName);
      }
      offset += rows.length;
      if (data?.endOfRecords) break;
    }
    return [...names].sort((a, b) => a.localeCompare(b, "en"));
  });
}

type SpeciesPayload = GbifTaxon & {
  basionym?: string;
  vernacularNames?: { vernacularName?: string }[];
  threatStatuses?: string[];
};

type VernacularRow = { vernacularName?: string; language?: string };

const NAME_LANG: Record<Locale, Set<string>> = {
  de: new Set(["de", "deu", "ger", "german"]),
  en: new Set(["en", "eng", "english"]),
  pt: new Set(["pt", "por", "portuguese"]),
  es: new Set(["es", "spa", "spanish", "español", "espanol"]),
  fr: new Set(["fr", "fra", "fre", "french"]),
  it: new Set(["it", "ita", "italian"]),
};

type DistributionRow = { locality?: string; remarks?: string };

type SpeciesBrief = {
  basionym: string;
  vernacular: string[];
  distribution: string;
  threat: string;
  endemic: boolean;
};

function distributionLine(rows: DistributionRow[]) {
  const detailed: string[] = [];
  const broad: string[] = [];
  const domains: string[] = [];
  let endemic = false;
  for (const row of rows) {
    const locality = row.locality?.trim();
    if (locality && !/^global$/i.test(locality)) {
      (locality.includes("(") ? detailed : broad).push(locality);
    }
    if (!row.remarks) continue;
    try {
      const remarks = JSON.parse(row.remarks) as { phytogeographicDomain?: unknown; endemism?: unknown };
      if (Array.isArray(remarks.phytogeographicDomain)) {
        for (const item of remarks.phytogeographicDomain) {
          if (typeof item === "string" && item.trim()) domains.push(item.trim());
        }
      }
      if (typeof remarks.endemism === "string" && /endem/i.test(remarks.endemism)) endemic = true;
    } catch {
      // Some sources store remarks as free text.
    }
  }
  const places = detailed.length ? detailed : broad;
  return { distribution: [...new Set([...places, ...domains])].slice(0, 4).join("; "), endemic };
}

async function speciesBrief(usageKey: number, locale: Locale): Promise<SpeciesBrief | null> {
  return cached(`gbif-brief3:${locale}:${usageKey}`, async () => {
    const [species, distributions, names] = await Promise.all([
      getJson<SpeciesPayload>(`https://api.gbif.org/v1/species/${usageKey}`, 5000),
      getJson<{ results?: DistributionRow[] }>(`https://api.gbif.org/v1/species/${usageKey}/distributions?limit=30`, 5000),
      getJson<{ results?: VernacularRow[] }>(`https://api.gbif.org/v1/species/${usageKey}/vernacularNames?limit=20`, 5000),
    ]);
    if (!species && !distributions && !names) return null;
    const range = distributionLine(distributions?.results ?? []);
    const seen = new Set<string>();
    const vernacular: string[] = [];
    const allowed = NAME_LANG[locale];
    for (const item of names?.results ?? []) {
      const name = item.vernacularName?.replace(/\s+/g, " ").trim();
      const key = name?.toLowerCase();
      const language = item.language?.trim().toLowerCase() ?? "";
      if (!name || !key || seen.has(key) || !allowed.has(language)) continue;
      seen.add(key);
      vernacular.push(name);
      if (vernacular.length >= 4) break;
    }
    return {
      basionym: species?.basionym ? clip(species.basionym.replace(/\.+$/, ""), 140) : "",
      vernacular,
      distribution: range.distribution,
      threat: species?.threatStatuses?.[0] ?? "",
      endemic: range.endemic,
    };
  });
}

const ENDEMIC: Record<Locale, string> = {
  de: "endemisch",
  en: "endemic",
  pt: "endêmica",
  es: "endémica",
  fr: "endémique",
  it: "endemica",
};

function speciesAccount(locale: Locale, record: LexiconRecord) {
  const copy = COPY[locale];
  const lead = fill(copy.species, {
    name: record.name,
    genus: record.genus ? fill(copy.inGenus, { genus: record.genus }) : "",
    family: record.family ? fill(copy.inFamily, { family: record.family }) : "",
  });
  const distribution = record.distribution && matchesLocale(record.distribution, locale) ? record.distribution : "";
  const area = distribution ? fill(copy.area, { area: distribution }) : "";
  const examples = [
    record.basionym ? fill(copy.basionym, { name: record.basionym }) : "",
    record.vernacular?.length ? fill(copy.vernacular, { names: record.vernacular.join(", ") }) : "",
  ].filter(Boolean);
  return {
    definition: lead,
    context: area,
    examples,
  };
}

function placeLine(locale: Locale, item: LexiconPlacement) {
  const copy = COPY[locale];
  return fill(copy.epithetPlace, {
    name: item.name,
    genus: item.genus ? fill(copy.inGenus, { genus: item.genus }) : "",
    family: item.family ? fill(copy.inFamily, { family: item.family }) : "",
  });
}

type PowoRow = { name?: string; family?: string; rank?: string; accepted?: boolean; snippet?: string };

async function powoFacts(name: string): Promise<TaxonFacts | null> {
  const key = `powo:${name.toLowerCase()}`;
  return cached(key, async () => {
    const data = await getJson<{ results?: PowoRow[] }>(
      `https://powo.science.kew.org/api/2/search?q=${encodeURIComponent(name)}&f=accepted,genera`,
      4000,
    );
    const row = data?.results?.find((item) => item.accepted !== false && item.rank?.toLowerCase() === "genus" && item.name?.toLowerCase() === name.toLowerCase());
    if (!row?.name) return null;
    return { name: row.name, rank: "GENUS", family: row.family, genus: row.name, species: [], source: "POWO" };
  });
}

function scientificName(query: string) {
  const tokens = query
    .replace(/[×*]/g, " ")
    .replace(/[(),:;]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length >= 2 && /^[A-Za-z][A-Za-z-]{2,}$/.test(tokens[0]) && /^[a-z][a-z-]{3,}$/i.test(tokens[1])) {
    const genus = tokens[0][0].toUpperCase() + tokens[0].slice(1).toLowerCase();
    return `${genus} ${tokens[1].toLowerCase()}`;
  }
  if (tokens.length === 1 && /^[A-Za-z][A-Za-z-]{3,}$/.test(tokens[0])) {
    return tokens[0][0].toUpperCase() + tokens[0].slice(1).toLowerCase();
  }
  return null;
}

function bareEpithet(query: string, locale: Locale) {
  const named = explainBotanicalName(query, locale);
  if (!named?.italic || named.term.includes(" ")) return false;
  return named.term[0] === named.term[0]?.toLowerCase();
}

function taxonQuery(query: string, locale: Locale, base: LexiconExplanation) {
  if (bareEpithet(query, locale)) return null;
  const named = explainBotanicalName(query, locale);
  if (!named?.italic || !/^[A-Z]/.test(named.term.trim())) return null;
  const scientific = scientificName(named.term);
  if (!scientific) return null;
  if (base.topic === "name" || named.term.includes(" ") || /aceae$/i.test(scientific)) return scientific;
  return null;
}

function imageKey(url: string) {
  try {
    const path = decodeURIComponent(new URL(url).pathname);
    const thumb = path.match(/\/thumb\/[^/]+\/[^/]+\/([^/]+)\//);
    const file = thumb?.[1] ?? path.split("/").pop() ?? path;
    return file.replace(/^\d+px-/i, "").toLowerCase();
  } catch {
    return url.split("?")[0].toLowerCase();
  }
}

function exampleNames(species: string[]) {
  const preferred = species.filter((name) => / (mangostana|indica|edulis|officinalis|communis|uniflora|cauliflora)\b/i.test(name));
  const picked = [...preferred, ...species].filter((name, index, all) => all.indexOf(name) === index).slice(0, 3);
  return picked;
}

function prose(locale: Locale, taxon: TaxonFacts, extract: string) {
  const copy = COPY[locale];
  const family = taxon.family ? fill(copy.inFamily, { family: taxon.family }) : "";
  const genus = taxon.rank === "SPECIES" && taxon.genus ? fill(copy.inGenus, { genus: taxon.genus }) : "";
  const order = taxon.order ? fill(copy.inOrder, { order: taxon.order }) : "";
  const lead =
    taxon.rank === "GENUS"
      ? fill(copy.genus, { name: taxon.name, family })
      : taxon.rank === "SPECIES"
        ? fill(copy.species, { name: taxon.name, genus, family })
        : fill(copy.family, { name: taxon.name, order });
  const person = personOf(extract);
  const definition = clip(person ? `${lead} ${fill(copy.named, { person })}` : lead, 700);
  const area = regionsOf(extract, locale);
  const size = sizeOf(extract, locale);
  const context = clip(
    [area ? fill(copy.area, { area }) : "", size ? fill(copy.growth, { size }) : copy.vary, taxon.rank === "GENUS" ? copy.list : ""]
      .filter(Boolean)
      .join(" "),
    900,
  );
  return { definition, context, area, size };
}

export async function enrichLexicon(query: string, locale: Locale, base: LexiconExplanation, entry: LexiconEntry | null): Promise<LexiconExplanation> {
  const cacheKey = `dossier10:${locale}:${query.trim().toLowerCase()}`;
  const stored = memory.get(cacheKey);
  if (stored && Date.now() - stored.at < stored.ttl) return stored.value as LexiconExplanation;

  const epithet = bareEpithet(query, locale);
  const scientific = taxonQuery(query, locale, base);
  const titles = [
    ...(entry ? [entry.term[locale], entry.wiki ?? ""] : []),
    ...(explainBotanicalName(query, locale)?.imageQueries ?? []),
    scientific ?? "",
    entry || scientific || epithet ? "" : query,
  ].filter(Boolean);
  if (scientific || epithet) {
    const focus = scientific ?? query.trim();
    const speciesWord = { de: "Art", en: "species", es: "especie", fr: "espèce", it: "specie", pt: "espécie" }[locale];
    const genusWord = { de: "Gattung", en: "genus", es: "género", fr: "genre", it: "genere", pt: "género" }[locale];
    const plantWord = { de: "Pflanze", en: "plant", es: "planta", fr: "plante", it: "pianta", pt: "planta" }[locale];
    const speciesHint: [string, string][] = focus.includes(" ")
      ? locale === "en"
        ? [["en", "species"]]
        : [[locale, speciesWord], ["en", "species"]]
      : [];
    const jobs: [string, string][] = [
      ...speciesHint,
      ...(locale === "en"
        ? [
            ["en", "genus"] as [string, string],
            ["en", "plant"] as [string, string],
          ]
        : [
            [locale, genusWord] as [string, string],
            [locale, plantWord] as [string, string],
            ["en", "genus"] as [string, string],
            ["en", "plant"] as [string, string],
          ]),
    ];
    const found = await Promise.all(jobs.map(([language, hint]) => wikiSearchTitle(focus, language, hint)));
    titles.push(...found.filter((title): title is string => Boolean(title)));
  }

  let page: WikiPage | null = null;
  let english: WikiPage | null = null;
  for (const title of [...new Set(titles)]) {
    const local = locale === "en" ? null : await wikiSummary(title, locale);
    const en = await wikiSummary(title, "en");
    if (en) english = english ?? en;
    const candidate = local?.kind === "plant" ? local : local ?? (en?.kind === "plant" ? en : en);
    if (candidate && (!page || (candidate.language === locale && page.language !== locale))) page = candidate;
    if (page?.language === locale && page.kind === "plant") break;
  }

  const [powo, gbif] = scientific ? await Promise.all([powoFacts(scientific), gbifMatch(scientific)]) : [null, null];
  const taxon = gbif ? { ...gbif, family: powo?.family || gbif.family } : powo;
  let species: string[] = [];
  const genusName = taxon?.rank === "GENUS" ? taxon.name : taxon?.genus;
  if (taxon?.genusKey && genusName && taxon.rank === "GENUS") {
    species = (await gbifSpecies(taxon.genusKey, genusName)) ?? [];
  }

  const media = page ? await wikiMedia(page.title, page.language, page.kind) : [];
  const images: LexiconImage[] = [];
  const seen = new Set<string>();
  const push = (url: string | null, alt: string) => {
    if (!url) return;
    const key = imageKey(url);
    if (seen.has(key)) return;
    seen.add(key);
    images.push({ url, alt });
  };
  if (page?.thumbnail && !(page.kind === "plant" && ANIMAL.test(decodeURIComponent(page.thumbnail)))) push(page.thumbnail, page.title);
  for (const image of media) push(image.url, image.alt);

  const aligned = Boolean(
    page &&
      [query, entry?.term[locale] ?? "", entry?.wiki ?? "", scientific ?? ""]
        .filter(Boolean)
        .some((item) => page.title.toLowerCase() === item.toLowerCase() || page.title.toLowerCase().startsWith(item.toLowerCase())),
  );
  const localeExtract = aligned && page && page.language === locale ? page.extract : "";
  const anyExtract = [localeExtract, aligned && english ? english.extract : ""].filter(Boolean).join(" ");
  const profile: LexiconProfile = {};
  if (aligned && page?.description && page.language === locale) profile.summary = clip(page.description, 180);
  if (taxon?.family) profile.family = taxon.family;
  if (taxon?.rank === "GENUS" && species.length) profile.acceptedSpecies = species.length;
  const area = regionsOf(`${localeExtract} ${anyExtract}`, locale);
  const size = sizeOf(`${localeExtract} ${anyExtract}`, locale);
  if (area && matchesLocale(area, locale)) profile.distribution = area;
  if (size) profile.size = size;

  const sources = [...(page && (aligned || images.length) ? ["Wikipedia"] : []), ...(powo ? ["POWO"] : []), ...(gbif ? ["GBIF"] : [])];
  let next: LexiconExplanation = {
    ...base,
    images: images.slice(0, 6),
    imageUrl: images[0]?.url ?? null,
    imageAlt: images[0]?.alt || base.term,
    profile: Object.keys(profile).length ? profile : undefined,
    species: species.length ? species : undefined,
    sources: sources.length ? sources : undefined,
  };

  if (taxon?.rank === "SPECIES") {
    const brief = taxon.usageKey ? await speciesBrief(taxon.usageKey, locale) : null;
    const samePage = Boolean(page && page.title.toLowerCase() === taxon.name.toLowerCase());
    const englishPage = Boolean(english && english.title.toLowerCase() === taxon.name.toLowerCase());
    const extract = clip(samePage && page?.language === locale ? page.extract : "", 700);
    const distribution = [brief?.distribution ?? "", brief?.endemic ? ENDEMIC[locale] : "", !brief?.distribution && area ? area : ""].filter((part) => part && matchesLocale(part, locale)).join("; ");
    const record: LexiconRecord = {
      focus: "species",
      name: taxon.name,
      genus: taxon.genus,
      family: taxon.family,
      basionym: brief?.basionym || undefined,
      vernacular: brief?.vernacular?.length ? brief.vernacular : undefined,
      distribution: distribution || undefined,
      threat: brief?.threat || undefined,
      extract: extract || undefined,
    };
    const account = speciesAccount(locale, record);
    const speciesProfile: LexiconProfile = {};
    if (taxon.family) speciesProfile.family = taxon.family;
    if (distribution) speciesProfile.distribution = clip(distribution, 220);
    if (extract && size) speciesProfile.size = size;
    next = {
      ...next,
      term: taxon.name,
      definition: account.definition,
      context: account.context,
      examples: account.examples,
      profile: Object.keys(speciesProfile).length ? speciesProfile : undefined,
      species: undefined,
      record,
      topic: "name",
      italic: true,
      sparse: false,
      sources: [...new Set([...(next.sources ?? []), "GBIF"])],
    };
  } else if (taxon && base.sparse) {
    const spoken = prose(locale, taxon, localeExtract || anyExtract);
    const sourced = page?.language === locale ? clip(localeExtract.split(/(?<=[.!?])\s+/).slice(0, 2).join(" "), 500) : "";
    const samePage = Boolean(page && taxon && page.title.toLowerCase() === taxon.name.toLowerCase());
    const definition = sourced && page?.language === locale && samePage ? sourced : spoken.definition;
    const examples = exampleNames(species).map((name) => fill(COPY[locale].example, { name }));
    next = {
      ...next,
      term: taxon.name,
      definition: definition || spoken.definition,
      context: clip(`${spoken.context} ${page?.language === locale ? "" : sourced}`.trim(), 1200) || base.context,
      examples: examples.length ? examples : base.examples,
      topic: "name",
      italic: true,
      sparse: false,
    };
  } else if (localeExtract && !base.sparse) {
    const extra = clip(localeExtract, 700);
    if (!base.context.includes(extra.slice(0, 48))) next = { ...next, context: clip(`${base.context} ${extra}`, 1200) };
  }

  if (epithet) {
    const word = (explainBotanicalName(query, locale)?.term.split(" ")[0] || query).toLowerCase();
    const placements = await gbifEpithetUses(word);
    if (placements.length) {
      const families = [...new Set(placements.map((item) => item.family).filter((item): item is string => Boolean(item)))];
      const only = placements.length === 1 ? placements[0] : null;
      const hit = only ? await gbifMatch(only.name) : null;
      const brief = hit?.usageKey ? await speciesBrief(hit.usageKey, locale) : null;
      const localPage = only && locale !== "en" ? await wikiSummary(only.name, locale) : null;
      const englishPage = only ? await wikiSummary(only.name, "en") : null;
      const sameLocal = Boolean(only && localPage && localPage.title.toLowerCase() === only.name.toLowerCase());
      const sameEnglish = Boolean(only && englishPage && englishPage.title.toLowerCase() === only.name.toLowerCase());
      const extract = clip(sameLocal && localPage ? localPage.extract : "", 700);
      const distribution = [brief?.distribution ?? "", brief?.endemic ? ENDEMIC[locale] : ""].filter((part) => part && matchesLocale(part, locale)).join("; ");
      const record: LexiconRecord = {
        focus: "epithet",
        name: word,
        genus: only?.genus,
        family: families.length === 1 ? families[0] : undefined,
        basionym: brief?.basionym || undefined,
        vernacular: brief?.vernacular?.length ? brief.vernacular : undefined,
        distribution: distribution || undefined,
        threat: brief?.threat || undefined,
        extract: extract || undefined,
        placements,
      };
      const account = only ? speciesAccount(locale, { ...record, name: only.name }) : null;
      const profile: LexiconProfile = {};
      if (families.length === 1) profile.family = families[0];
      if (distribution) profile.distribution = clip(distribution, 220);
      next = {
        ...next,
        definition: account?.definition || fill(COPY[locale].epithetFound, { names: placements.map((item) => item.name).join(", ") }),
        context: clip(`${COPY[locale].epithetContext} ${account?.context ?? ""}`.trim(), 1200),
        examples: account?.examples.length ? account.examples : placements.slice(0, 3).map((item) => placeLine(locale, item)),
        record,
        species: undefined,
        profile: Object.keys(profile).length ? profile : undefined,
        sources: [...new Set([...(next.sources ?? []), "GBIF"])],
        topic: "name",
        italic: true,
        sparse: false,
      };
    }
  }

  if (scientific || taxon) next = { ...next, related: [] };

  return remember(cacheKey, next, sources.length ? SUCCESS_MS : MISS_MS);
}
