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

async function askModel(query: string, locale: Locale) {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) return null;
  const model = process.env.DEEPSEEK_MODEL || "deepseek-chat";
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
              "You write short botanical teaching notes for exotimap, a didactic cladogram of land plants focused on Myrtaceae. Reply with JSON only, in the requested language: {\"term\":\"\",\"definition\":\"\",\"context\":\"\",\"examples\":[\"\"],\"related\":[\"\"]}. definition is the meaning. context covers origin, function and the link to descent, rank or plant structure. examples has 2 or 3 concrete botanical cases, preferably from the cladogram (land plants, angiosperms, eudicots, Myrtaceae, Eugenia, Plinia, Psidium, Syzygium, grafting) when that fits. related has 2 to 4 neighbouring botanical terms in the same language. Be accurate and concise. Do not invent cultivation instructions, doses or legal claims. No markdown.",
          },
          {
            role: "user",
            content: JSON.stringify({ term: query, language: LANGUAGE[locale] }),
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

async function wikiThumb(title: string, locale: Locale) {
  const languages = locale === "en" ? ["en"] : [locale, "en"];
  for (const language of languages) {
    try {
      const response = await fetch(`https://${language}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`, {
        headers: {
          Accept: "application/json",
          "User-Agent": "exotimap/0.1 (https://www.exotimap.com; botanical lexicon)",
          "Api-User-Agent": "exotimap/0.1 (https://www.exotimap.com; botanical lexicon)",
        },
        signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) continue;
      const data = (await response.json()) as { type?: string; thumbnail?: { source?: string } };
      if (data.type === "disambiguation") continue;
      const source = data.thumbnail?.source;
      if (typeof source === "string" && source.startsWith("https://")) return source;
    } catch {
      continue;
    }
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
  const wikiTitle = entry?.wiki || base.term;
  const [model, imageUrl] = await Promise.all([askModel(entry ? entry.term.en : query, locale), wikiThumb(wikiTitle, locale)]);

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
