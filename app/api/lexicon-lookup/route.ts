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

async function askModel(query: string, locale: Locale, base: LexiconExplanation) {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) return null;
  const model = process.env.DEEPSEEK_MODEL || "deepseek-chat";
  const placeholder = base.sparse && base.topic === "term";
  const nameNote = placeholder
    ? " The local note is only a placeholder. Define this queried term itself in precise botanical language. Do not substitute a generic note about clades or grafting unless the query actually is a clade or a graft. If the meaning is uncertain, say so. Do not invent species, measurements or legal claims."
    : base.topic === "name"
      ? " The query is a botanical genus, species, family or epithet. definition must explain the linguistic meaning and the Latin or Greek root when the local note gives one; if the local note says the root is unknown, do not invent one. context must give the botanical placement and typical traits or habitat, and must treat the query as a plant name, not as an animal. examples must name real plants, preferably Myrtaceae or other tropical and subtropical plants already present in the local note. When the local related list is empty, related must be an empty array. Never describe insects, animals or people."
      : " definition is the meaning of the queried term. context covers origin, function and the link to descent, rank or plant structure for that term. examples has 2 or 3 concrete botanical cases that fit this term. related has 2 to 4 neighbouring botanical terms in the same language. Do not replace the term with a generic note about clades or grafting.";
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
              `You write short botanical teaching notes for exotimap, a didactic cladogram of land plants focused on Myrtaceae. Reply with JSON only, in the requested language: {"term":"","definition":"","context":"","examples":[""],"related":[""]}.${nameNote} ${placeholder ? "Answer the queried word." : "Stay with the local note when it already gives the meaning."} Be accurate and concise. Do not invent cultivation instructions, doses, species or legal claims. No markdown.`,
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

  const explanation: LexiconExplanation = model
    ? {
        ...enriched,
        term: model.term || enriched.term,
        definition: model.definition,
        context: model.context,
        examples: model.examples.length ? model.examples : enriched.examples,
        related: hidesRelatedTerms(enriched) ? [] : model.related.length ? model.related : enriched.related,
        source: "model",
      }
    : enriched;

  return Response.json(explanation);
}
