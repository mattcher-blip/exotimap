import { isLocale, type Locale } from "@/lib/i18n";
import { enrichLexicon } from "@/lib/lexiconEnrich";
import {
  explainLocally,
  findEntry,
  hidesRelatedTerms,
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

function epithetQuery(data: LexiconExplanation) {
  return data.topic === "name" && Boolean(data.italic) && /^[a-z]/.test(data.term.trim()) && !data.profile?.family && !data.species?.length;
}

function taxonFacts(data: LexiconExplanation) {
  return Boolean(data.profile?.family || data.profile?.acceptedSpecies || data.species?.length);
}

function joinNote(parts: string[], max: number) {
  return clip(parts.filter(Boolean).join(" "), max);
}

async function askModel(query: string, locale: Locale, base: LexiconExplanation) {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) return null;
  const model = process.env.DEEPSEEK_MODEL || "deepseek-chat";
  const epithet = epithetQuery(base);
  const openEpithet = epithet && Boolean(base.sparse);
  const taxon = taxonFacts(base);
  const placeholder = base.sparse && base.topic === "term";
  const nameNote = openEpithet
    ? " The query is a specific epithet or a botanical Latin word. You are the source of the explanation. definition must give the standard Latin or Greek meaning, naming the stem and the ending when they are real (for example spina, thorn or spine, plus -escens, becoming or forming). context says how the word is used in a species name and what part of the plant it usually describes. examples name real species that carry this epithet when you know them. If you are unsure of the stem, say the meaning is uncertain. Do not guess a colour, a place or an organ, and do not mention a missing local stem list. related must be an empty array."
    : taxon
      ? " The local note already holds taxonomic facts from GBIF, Wikipedia or POWO: family, accepted-species count and distribution. Keep those facts. definition may add a short botanical portrait of the group. Do not change the family, the count or the range, and do not invent species. When the local related list is empty, related must be an empty array."
      : placeholder
        ? " The local note is only a neutral placeholder. Define this queried term itself in precise botanical language, including a standard etymology when you know it. Do not substitute a generic note about clades or grafting unless the query actually is a clade or a graft. If the meaning is uncertain, say so. Do not invent species, measurements or legal claims."
        : " The local note already defines this catalogue term. Keep that meaning. definition and context may clarify it, but must not replace it with a different topic. related has 2 to 4 neighbouring botanical terms in the same language.";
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
            content: `You write short botanical teaching notes for exotimap, a didactic cladogram of land plants focused on Myrtaceae. Reply with JSON only, in the requested language: {"term":"","definition":"","context":"","examples":[""],"related":[""]}.${nameNote} Be accurate and concise. Do not invent cultivation instructions, doses or legal claims. No markdown.`,
          },
          {
            role: "user",
            content: JSON.stringify({
              term: query,
              language: LANGUAGE[locale],
              local: taxon
                ? {
                    definition: base.definition,
                    context: base.context,
                    examples: base.examples,
                    family: base.profile?.family ?? "",
                    acceptedSpecies: base.profile?.acceptedSpecies ?? null,
                    distribution: base.profile?.distribution ?? "",
                  }
                : openEpithet || placeholder
                  ? { note: "neutral placeholder, replace with the botanical explanation" }
                  : { definition: base.definition, context: base.context, examples: base.examples, related: base.related },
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
  const enriched = await enrichLexicon(query, locale, base, entry);
  const model = await askModel(entry ? entry.term.en : query, locale, enriched);
  const epithet = epithetQuery(enriched);
  const taxon = taxonFacts(enriched);

  const explanation: LexiconExplanation = !model
    ? enriched
    : taxon
      ? {
          ...enriched,
          context: joinNote([enriched.context, model.definition, model.context], 1400),
          related: [],
        }
      : (epithet && enriched.sparse) || (enriched.sparse && enriched.topic === "term")
        ? {
            ...enriched,
            term: model.term || enriched.term,
            definition: model.definition,
            context: model.context,
            examples: epithet && enriched.examples.length ? enriched.examples : model.examples.length ? model.examples : enriched.examples,
            related: hidesRelatedTerms(enriched) ? [] : model.related.length ? model.related : enriched.related,
            source: "model",
          }
        : enriched;

  return Response.json(explanation);
}
