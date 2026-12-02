import { isLocale, type Locale } from "@/lib/i18n";
import { enrichLexicon } from "@/lib/lexiconEnrich";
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

const NOTE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    meaning: { type: "string" },
    botanicalContext: { type: "string" },
    examples: { type: "array", items: { type: "string" } },
    isTaxonOrEpithet: { type: "boolean" },
  },
  required: ["meaning", "botanicalContext", "examples", "isTaxonOrEpithet"],
} as const;

type ModelPayload = {
  meaning?: unknown;
  botanicalContext?: unknown;
  examples?: unknown;
  isTaxonOrEpithet?: unknown;
};

type AiNote = {
  meaning: string;
  botanicalContext: string;
  examples: string[];
  isTaxonOrEpithet: boolean;
};

type Provider = {
  key: string;
  url: string;
  model: string;
};

const answers = new Map<string, LexiconExplanation>();

const GENERIC =
  /zweite wort eines wissenschaftlichen|specific epithet, the second word|segunda palavra de um nome cient[ií]fico|segunda palabra de un nombre cient[ií]fico|second mot d[’']un nom scientifique|seconda parola di un nome scientifico|kann ein merkmal, einen ort oder eine person|may name a feature, a place or a person|pode nomear um tra[cç]o, um lugar ou uma pessoa|puede nombrar un rasgo, un lugar o una persona|peut nommer un trait, un lieu ou une personne|pu[oò] nominare un tratto, un luogo o una persona|erstes wort eines binomens|first word of a binomial|primeira palavra de um bin[oó]mio|primera palabra de un binomio|premier mot d[’']un bin[oô]me|prima parola di un binomio/i;

function clip(value: string, max: number) {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trim()}…` : clean;
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? clip(value, max) : "";
}

function cacheKey(locale: Locale, query: string) {
  return `${locale}:${query.trim().toLowerCase()}`;
}

function provider(): Provider | null {
  const deepseek = process.env.DEEPSEEK_API_KEY?.trim();
  if (deepseek) {
    return {
      key: deepseek,
      url: "https://api.deepseek.com/chat/completions",
      model: process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat",
    };
  }
  const openai = process.env.OPENAI_API_KEY?.trim();
  if (openai) {
    return {
      key: openai,
      url: "https://api.openai.com/v1/chat/completions",
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
    };
  }
  return null;
}

function parseNote(content: string): AiNote | null {
  const json = content.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let data: ModelPayload;
  try {
    data = JSON.parse(json) as ModelPayload;
  } catch {
    return null;
  }
  const meaning = text(data.meaning, 900);
  const botanicalContext = text(data.botanicalContext, 900);
  const examples = Array.isArray(data.examples)
    ? data.examples.filter((item): item is string => typeof item === "string").map((item) => clip(item, 280)).filter(Boolean).slice(0, 3)
    : [];
  if (!meaning || !botanicalContext || examples.length < 3 || typeof data.isTaxonOrEpithet !== "boolean") return null;
  if (GENERIC.test(meaning) || GENERIC.test(botanicalContext)) return null;
  return { meaning, botanicalContext, examples, isTaxonOrEpithet: data.isTaxonOrEpithet };
}

function detectedTaxonOrEpithet(data: LexiconExplanation) {
  if (data.species?.length || data.profile?.family || typeof data.profile?.acceptedSpecies === "number") return true;
  return data.topic === "name" && Boolean(data.italic);
}

async function complete(target: Provider, messages: { role: string; content: string }[], withSchema: boolean): Promise<string | null> {
  try {
    const response = await fetch(target.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${target.key}`,
      },
      body: JSON.stringify({
        model: target.model,
        temperature: 0.2,
        response_format: withSchema
          ? { type: "json_schema", json_schema: { name: "botanical_note", strict: true, schema: NOTE_SCHEMA } }
          : { type: "json_object" },
        messages,
      }),
      signal: AbortSignal.timeout(22000),
    });
    if (withSchema && response.status === 400) return complete(target, messages, false);
    if (!response.ok) return null;
    const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    return payload.choices?.[0]?.message?.content ?? null;
  } catch {
    return null;
  }
}

async function askModel(query: string, locale: Locale, base: LexiconExplanation, target: Provider) {
  const system = `You are the botanical editor of exotimap. Reply with JSON only, in the requested language, matching this schema: {"meaning":"","botanicalContext":"","examples":["","",""],"isTaxonOrEpithet":false}. meaning states the precise botanical sense and the real etymology. For a Latin epithet, name the stem and the ending when they are standard, as in spinescens from Latin spina (thorn or spine) plus -escens (becoming or forming spines). Never answer with only a generic line such as "this is a specific epithet, the second word of a scientific name, written in lower case" or "it may mean a feature, a place or a person", and never with "this is a genus name, the first word of a binomial". botanicalContext places the term in morphology, systematics or ecology. When taxonomy facts are supplied, keep that family, accepted-species count and distribution, and do not invent species. examples contains exactly 3 items. Each item names one real plant species or one real technical case and says in the same sentence why the feature fits there. If an accepted species list is supplied, choose the species names only from that list. isTaxonOrEpithet is true only for a scientific plant name, genus, species, family or specific epithet, and false for a morphological term, a clade, grafting or another catalogue concept. If a curated note states a real etymology, keep that etymology. Do not invent measurements, cultivation recipes or legal claims. No markdown.`;
  const user = JSON.stringify({
    term: query,
    language: LANGUAGE[locale],
    curated: base.sparse
      ? null
      : { meaning: base.definition, botanicalContext: base.context, examples: base.examples },
    taxonomy: {
      family: base.profile?.family ?? "",
      acceptedSpecies: base.profile?.acceptedSpecies ?? null,
      distribution: base.profile?.distribution ?? "",
      acceptedNames: (base.species ?? []).slice(0, 24),
    },
  });
  const messages = [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
  const first = await complete(target, messages, true);
  const parsed = first ? parseNote(first) : null;
  if (parsed) return parsed;
  const second = await complete(
    target,
    [
      ...messages,
      {
        role: "user",
        content:
          "Rewrite the JSON. meaning must give the real stem and ending, or the real botanical sense of this exact query. Do not use a generic epithet or genus template. examples must contain exactly 3 concrete items.",
      },
    ],
    true,
  );
  return second ? parseNote(second) : null;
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

  const key = cacheKey(locale, query);
  const cached = answers.get(key);
  if (cached) return Response.json(cached);

  const target = provider();
  if (!target) return Response.json({ error: "no-key" }, { status: 503 });

  const entry = findEntry(query, locale, id);
  const base = explainLocally(query, locale, id);
  const enriched = await enrichLexicon(query, locale, base, entry);
  const note = await askModel(entry ? entry.term.en : query, locale, enriched, target);
  if (!note) return Response.json({ error: "model" }, { status: 502 });

  const catalogTerm = Boolean(entry) && enriched.topic === "term" && !detectedTaxonOrEpithet(enriched);
  const isTaxonOrEpithet = catalogTerm ? false : detectedTaxonOrEpithet(enriched) || note.isTaxonOrEpithet;
  const explanation: LexiconExplanation = {
    ...enriched,
    term: enriched.term || query,
    definition: note.meaning,
    context: note.botanicalContext,
    examples: note.examples,
    related: isTaxonOrEpithet ? [] : enriched.related,
    isTaxonOrEpithet,
    source: "model",
    sparse: false,
  };
  answers.set(key, explanation);
  return Response.json(explanation);
}
