import { botanicalImageQueries } from "@/lib/botanicalNames";
import { isLocale, type Locale } from "@/lib/i18n";
import {
  explainLocally,
  findEntry,
  type LexiconExplanation,
} from "@/lib/lexiconCatalog";

const LANGUAGE: Record<Locale, string> = {
  de: "German",
  en: "English",
  pt: "Portuguese",
  es: "Spanish",
  fr: "French",
  it: "Italian",
};

type ModelPayload = {
  term?: unknown;
  definition?: unknown;
  context?: unknown;
  examples?: unknown;
  related?: unknown;
};

function clip(value: string, max: number) {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trim()}…` : clean;
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? clip(value, max) : "";
}

function texts(value: unknown, max: number, limit: number) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => clip(item, max))
    .filter(Boolean)
    .slice(0, limit);
}

function parseModel(content: string, fallbackTerm: string): Pick<LexiconExplanation, "term" | "definition" | "context" | "examples" | "related"> | null {
  const json = content.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let data: ModelPayload;
  try {
    data = JSON.parse(json) as ModelPayload;
  } catch {
    return null;
  }
  const definition = text(data.definition, 900);
  const context = text(data.context, 900);
  if (!definition || !context) return null;
  return {
    term: text(data.term, 120) || fallbackTerm,
    definition,
    context,
    examples: texts(data.examples, 280, 4),
    related: texts(data.related, 80, 6),
  };
}

async function askModel(query: string, locale: Locale, base: LexiconExplanation) {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) return null;
  const model = process.env.DEEPSEEK_MODEL || "deepseek-chat";
  const nameNote =
    base.topic === "name"
      ? " The query is a botanical genus, species or epithet. definition must explain the linguistic meaning and the Latin or Greek root when the local note gives one; if the local note says the root is unknown, do not invent one. context must give the botanical placement and typical traits or habitat, and must treat the query as a plant name, not as an animal. examples must name real plants, preferably Myrtaceae or other tropical and subtropical plants already present in the local note. related stays with the local nomenclature terms. Never describe insects, animals or people."
      : " definition is the meaning. context covers origin, function and the link to descent, rank or plant structure. examples has 2 or 3 concrete botanical cases, preferably from the cladogram (land plants, angiosperms, eudicots, Myrtaceae, Eugenia, Plinia, Psidium, Syzygium, grafting) when that fits. related has 2 to 4 neighbouring botanical terms in the same language.";
  try {
    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              `You write short botanical teaching notes for exotimap, a didactic cladogram of land plants focused on Myrtaceae. Reply with JSON only, in the requested language: {"term":"","definition":"","context":"","examples":[""],"related":[""]}.${nameNote} Stay with the local note when it already gives the meaning. Be accurate and concise. Do not invent cultivation instructions, doses, species or legal claims. No markdown.`,
          },
          {
            role: "user",
            content: JSON.stringify({
              term: query,
              language: LANGUAGE[locale],
              local: { definition: base.definition, context: base.context, examples: base.examples, related: base.related },
            }),
          },
        ],
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) return null;
    return parseModel(content, query);
  } catch {
    return null;
  }
}

type WikiSummary = {
  type?: string;
  title?: string;
  description?: string;
  extract?: string;
  thumbnail?: { source?: string };
};

const ANIMAL =
  /\b(moth|butterfly|beetle|insect|spider|fish|bird|wasp|ant|bee|fly|frog|snake|lizard|mammal|crustacean|mollusc|worm|larva|animal|reptile|amphibian|käfer|motte|schmetterling|spinne|fisch|vogel|insekt|tier|inseto|mariposa|insecto|pez|ave|oiseau|poisson|insecte|uccello|pesce|insetto|ragno|scarab|lepidoptera|coleoptera)\b/i;

const PLANT =
  /\b(plant|flowering plant|tree|shrub|herb|myrtle|myrtaceae|angiosperm|herbarium|leaf|flower|fruit|pflanze|baum|strauch|blüte|frucht|blatt|planta|árvore|arbusto|flor|fruto|folha|plante|arbre|arbuste|fleur|feuille|pianta|albero|fiore|foglia)\b|\b(?:species|genus) of (?!moth\b|butterfly\b|beetle\b|insect\b|fish\b|bird\b|spider\b|wasp\b|ant\b|fly\b|bee\b|frog\b|snake\b|lizard\b|mammal\b|animal\b)\p{L}+/iu;

function acceptsImage(data: WikiSummary, url: string, mode: "plant" | "concept") {
  if (data.type === "disambiguation") return false;
  const description = data.description ?? "";
  const file = decodeURIComponent(url).toLowerCase();
  if (ANIMAL.test(description) || ANIMAL.test(file)) return false;
  if (mode === "concept") return true;
  const extract = (data.extract ?? "").slice(0, 320);
  if (ANIMAL.test(extract) && !PLANT.test(description)) return false;
  return PLANT.test(description) || PLANT.test(extract);
}

async function wikiSummary(title: string, language: string) {
  try {
    const response = await fetch(`https://${language}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "exotimap/0.1 (https://www.exotimap.com; botanical lexicon)",
        "Api-User-Agent": "exotimap/0.1 (https://www.exotimap.com; botanical lexicon)",
      },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;
    return (await response.json()) as WikiSummary;
  } catch {
    return null;
  }
}

async function verifiedThumb(title: string, locale: Locale, mode: "plant" | "concept") {
  const languages = mode === "plant" ? ["en", locale] : locale === "en" ? ["en"] : [locale, "en"];
  const seen = new Set<string>();
  for (const language of languages) {
    if (seen.has(language)) continue;
    seen.add(language);
    const data = await wikiSummary(title, language);
    const source = data?.thumbnail?.source;
    if (!data || typeof source !== "string" || !source.startsWith("https://")) continue;
    if (acceptsImage(data, source, mode)) return source;
  }
  return null;
}

async function firstPlantImage(titles: string[], locale: Locale, mode: "plant" | "concept") {
  const seen = new Set<string>();
  for (const title of titles) {
    const clean = title.trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    const image = await verifiedThumb(clean, locale, mode);
    if (image) return image;
  }
  return null;
}

export async function POST(request: Request) {
  let body: { query?: unknown; locale?: unknown; id?: unknown };
  try {
    body = (await request.json()) as { query?: unknown; locale?: unknown; id?: unknown };
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : null;
  const query = typeof body.query === "string" ? clip(body.query, 80) : "";
  const id = typeof body.id === "string" ? clip(body.id, 40) : undefined;
  if (!locale || !query) return Response.json({ error: "invalid" }, { status: 400 });

  const entry = findEntry(query, locale, id);
  const base = explainLocally(query, locale, id);
  const imageTitles = base.topic === "name" ? botanicalImageQueries(query, locale) : entry?.wiki ? [entry.wiki] : [];
  const imageMode = base.topic === "name" ? "plant" : "concept";
  const [model, imageUrl] = await Promise.all([
    askModel(entry ? entry.term.en : query, locale, base),
    firstPlantImage(imageTitles, locale, imageMode),
  ]);

  const explanation: LexiconExplanation = model
    ? {
        ...base,
        term: model.term || base.term,
        definition: model.definition,
        context: model.context,
        examples: model.examples.length ? model.examples : base.examples,
        related: model.related.length ? model.related : base.related,
        imageUrl,
        imageAlt: model.term || base.term,
        source: "model",
      }
    : { ...base, imageUrl, imageAlt: base.term };

  return Response.json(explanation);
}
