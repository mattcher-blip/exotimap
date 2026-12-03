import { isLocale, type Locale } from "@/lib/i18n";
import { enrichLexicon } from "@/lib/lexiconEnrich";
import {
  explainLocally,
  findEntry,
  type LexiconExplanation,
} from "@/lib/lexiconCatalog";

export const maxDuration = 60;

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

function providers(): Provider[] {
  const targets: Provider[] = [];
  const deepseek = process.env.DEEPSEEK_API_KEY?.trim();
  if (deepseek) {
    targets.push({
      key: deepseek,
      url: "https://api.deepseek.com/chat/completions",
      model: process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat",
    });
  }
  const openai = process.env.OPENAI_API_KEY?.trim();
  if (openai) {
    targets.push({
      key: openai,
      url: "https://api.openai.com/v1/chat/completions",
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
    });
  }
  return targets;
}

function publicReason(value: string) {
  return clip(value.replace(/sk-[A-Za-z0-9_-]+/g, "sk-…"), 280);
}

function providerMessage(raw: string) {
  try {
    const data = JSON.parse(raw) as { error?: { message?: string; code?: string; type?: string } };
    const message = typeof data.error?.message === "string" ? data.error.message.replace(/\s+/g, " ").trim() : "";
    const code = typeof data.error?.code === "string" && data.error.code ? data.error.code : data.error?.type;
    if (message) return publicReason(code ? `${code}: ${message}` : message);
  } catch {
    // The body is not JSON; the clipped text is still a useful cause.
  }
  return publicReason(raw.replace(/\s+/g, " "));
}

function exampleLines(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") return clip(item, 280);
      if (!item || typeof item !== "object") return "";
      const row = item as { name?: unknown; species?: unknown; why?: unknown; text?: unknown };
      const name = text(row.name, 120) || text(row.species, 120) || text(row.text, 280);
      const why = text(row.why, 180);
      return clip([name, why].filter(Boolean).join(" — "), 280);
    })
    .filter(Boolean)
    .slice(0, 3);
}

function flag(value: unknown) {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return null;
}

function bareTemplate(value: string) {
  return value.length < 220 && GENERIC.test(value);
}

function parseNote(content: string): AiNote | null {
  const fenced = content.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = fenced.indexOf("{");
  const end = fenced.lastIndexOf("}");
  const json = start >= 0 && end > start ? fenced.slice(start, end + 1) : fenced;
  let data: ModelPayload & { definition?: unknown; context?: unknown };
  try {
    data = JSON.parse(json) as ModelPayload & { definition?: unknown; context?: unknown };
  } catch {
    return null;
  }
  const meaning = text(data.meaning, 900) || text(data.definition, 900);
  const botanicalContext = text(data.botanicalContext, 900) || text(data.context, 900);
  const examples = exampleLines(data.examples);
  const isTaxonOrEpithet = flag(data.isTaxonOrEpithet);
  if (!meaning || !botanicalContext || examples.length < 1 || isTaxonOrEpithet === null) return null;
  if (bareTemplate(meaning) || bareTemplate(botanicalContext)) return null;
  return { meaning, botanicalContext, examples, isTaxonOrEpithet };
}

function detectedTaxonOrEpithet(data: LexiconExplanation) {
  if (data.species?.length || data.profile?.family || typeof data.profile?.acceptedSpecies === "number") return true;
  return data.topic === "name" && Boolean(data.italic);
}

type CallResult = { content: string } | { reason: string };

function messageText(message: { content?: unknown; refusal?: unknown } | undefined): CallResult {
  if (!message) return { reason: "Leere Modellantwort." };
  if (typeof message.refusal === "string" && message.refusal.trim()) return { reason: publicReason(message.refusal) };
  if (typeof message.content === "string" && message.content.trim()) return { content: message.content };
  if (Array.isArray(message.content)) {
    const content = message.content
      .map((part) => (part && typeof part === "object" && "text" in part && typeof part.text === "string" ? part.text : ""))
      .join("")
      .trim();
    if (content) return { content };
  }
  return { reason: "Leere Modellantwort." };
}

async function complete(target: Provider, messages: { role: string; content: string }[], withSchema: boolean): Promise<CallResult> {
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
        max_tokens: 900,
        response_format: withSchema
          ? { type: "json_schema", json_schema: { name: "botanical_note", strict: true, schema: NOTE_SCHEMA } }
          : { type: "json_object" },
        messages,
      }),
      signal: AbortSignal.timeout(25000),
    });
    const raw = await response.text();
    if (!response.ok) {
      const reason = publicReason(`HTTP ${response.status}: ${providerMessage(raw) || response.statusText}`);
      if (response.status === 400 && /model_not_found|model[^.]{0,40}does not exist/i.test(reason) && target.model !== "gpt-4o-mini" && target.url.includes("api.openai.com")) {
        return complete({ ...target, model: "gpt-4o-mini" }, messages, withSchema);
      }
      if (withSchema && response.status === 400) {
        const fallback = await complete(target, messages, false);
        if ("content" in fallback) return fallback;
        return { reason: publicReason(`${reason} ${fallback.reason}`) };
      }
      return { reason };
    }
    let payload: { choices?: { message?: { content?: unknown; refusal?: unknown } }[] };
    try {
      payload = JSON.parse(raw) as { choices?: { message?: { content?: unknown; refusal?: unknown } }[] };
    } catch {
      return { reason: "Die Modellantwort war kein JSON." };
    }
    return messageText(payload.choices?.[0]?.message);
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "TimeoutError" || name === "AbortError") return { reason: "Zeitüberschreitung beim Modellaufruf." };
    return { reason: "Der Modellaufruf ist fehlgeschlagen." };
  }
}

async function askModel(query: string, locale: Locale, base: LexiconExplanation, target: Provider): Promise<{ note: AiNote } | { reason: string }> {
  const system = `You are the botanical editor of exotimap. Reply with JSON only, in the requested language: {"meaning":"","botanicalContext":"","examples":["","",""],"isTaxonOrEpithet":false}. meaning states the precise botanical sense of this exact query and, when it is a Latin or Greek word, the real stem and ending (example: spinescens = Latin spina, thorn, plus -escens, forming spines). If the word is not a published botanical name, say so and do not invent an etymology. botanicalContext places the term in morphology, systematics or ecology. When taxonomy facts are supplied, keep that family, accepted-species count and distribution, and do not invent species. examples contains 3 items when you know them. Each item names one real plant species or one real technical case and says why the feature fits there. If an accepted species list is supplied, choose species names only from that list. isTaxonOrEpithet is true only for a scientific plant name, genus, species, family or specific epithet. If a curated note states a real etymology, keep it. Do not invent measurements, cultivation recipes or legal claims. No markdown.`;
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
  if ("reason" in first) return first;
  const parsed = parseNote(first.content);
  if (parsed) return { note: parsed };
  const second = await complete(
    target,
    [
      ...messages,
      {
        role: "user",
        content:
          "Rewrite the JSON for this exact query. meaning and botanicalContext must describe this word. examples must be a JSON array of 1 to 3 strings. isTaxonOrEpithet must be a boolean. If the etymology is unknown, say so instead of inventing one.",
      },
    ],
    true,
  );
  if ("reason" in second) return { reason: publicReason(`Die Antwort ließ sich nicht lesen. ${second.reason}`) };
  const again = parseNote(second.content);
  if (again) return { note: again };
  return { reason: "Die Modellantwort entsprach nicht dem JSON-Schema (meaning, botanicalContext, examples)." };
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

  const targets = providers();
  if (!targets.length) return Response.json({ error: "no-key" }, { status: 503 });

  const entry = findEntry(query, locale, id);
  const base = explainLocally(query, locale, id);
  let enriched: LexiconExplanation;
  try {
    enriched = await enrichLexicon(query, locale, base, entry);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Quellenabfrage fehlgeschlagen.";
    return Response.json({ error: "model", detail: publicReason(message) }, { status: 502 });
  }
  let note: AiNote | null = null;
  let reason = "Der Modellaufruf ist fehlgeschlagen.";
  for (const target of targets) {
    const result = await askModel(entry ? entry.term.en : query, locale, enriched, target);
    if ("note" in result) {
      note = result.note;
      break;
    }
    reason = result.reason;
    if (!/HTTP 401|HTTP 403|model_not_found/i.test(reason)) break;
  }
  if (!note) return Response.json({ error: "model", detail: publicReason(reason) }, { status: 502 });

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
