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

const FILL: Record<Locale, { meaning: string; context: string; example: string }> = {
  de: {
    meaning: "Für „{term}“ liegt keine gesicherte botanische Deutung vor. Eine Herkunft des Wortes wird nicht erfunden.",
    context: "Der Begriff gilt hier nur dann als Pflanzenname, wenn eine taxonomische Quelle ihn als Gattung, Art oder Epitheton führt.",
    example: "Ein belegtes Artenbeispiel zu „{term}“ ist in dieser Antwort nicht enthalten.",
  },
  en: {
    meaning: "No reliable botanical meaning is on record for “{term}”. An etymology is not invented here.",
    context: "The word is treated as a plant name only when a taxonomic source lists it as a genus, a species or an epithet.",
    example: "This answer does not include a documented species example for “{term}”.",
  },
  pt: {
    meaning: "Não há um significado botânico seguro para “{term}”. A origem da palavra não é inventada.",
    context: "A palavra só conta aqui como nome de planta se uma fonte taxonómica a indicar como género, espécie ou epíteto.",
    example: "Esta resposta não inclui um exemplo de espécie documentado para “{term}”.",
  },
  es: {
    meaning: "No hay un significado botánico seguro para “{term}”. El origen de la palabra no se inventa.",
    context: "La palabra solo cuenta aquí como nombre de planta si una fuente taxonómica la recoge como género, especie o epíteto.",
    example: "Esta respuesta no incluye un ejemplo de especie documentado para “{term}”.",
  },
  fr: {
    meaning: "Aucun sens botanique sûr n’est attesté pour « {term} ». L’origine du mot n’est pas inventée.",
    context: "Le mot n’est traité comme nom de plante que si une source taxonomique le donne comme genre, espèce ou épithète.",
    example: "Cette réponse ne contient pas d’exemple d’espèce documenté pour « {term} ».",
  },
  it: {
    meaning: "Per «{term}» non risulta un significato botanico sicuro. L’origine della parola non viene inventata.",
    context: "La parola vale qui come nome di pianta solo se una fonte tassonomica la indica come genere, specie o epiteto.",
    example: "Questa risposta non contiene un esempio di specie documentato per «{term}».",
  },
};

const MEANING_KEYS = ["meaning", "definition", "bedeutung", "erklaerung", "erklärung", "explanation", "summary", "description", "sense", "etymology", "answer", "text"];
const CONTEXT_KEYS = ["botanicalcontext", "botanical_context", "context", "einordnung", "placement", "background", "notes", "note", "systematik"];
const EXAMPLE_KEYS = ["examples", "beispiele", "example", "beispiel"];
const FLAG_KEYS = ["istaxonorepithet", "is_taxon_or_epithet", "taxon", "istaxon", "epithet"];

function fillTerm(template: string, term: string) {
  return template.replaceAll("{term}", term);
}

function exampleLines(value: unknown): string[] {
  if (typeof value === "string") {
    return value
      .split(/\n+|;\s+/)
      .map((item) => clip(item.replace(/^\s*(?:[-*]|\d+[.)])\s*/, ""), 280))
      .filter((item) => item.length > 1)
      .slice(0, 3);
  }
  if (Array.isArray(value)) {
    return value
      .flatMap((item) => {
        if (typeof item === "string") return [clip(item, 280)];
        if (!item || typeof item !== "object") return [];
        const row = item as { name?: unknown; species?: unknown; why?: unknown; text?: unknown; meaning?: unknown };
        const name = text(row.name, 120) || text(row.species, 120) || text(row.text, 280) || text(row.meaning, 280);
        const why = text(row.why, 180);
        const line = clip([name, why].filter(Boolean).join(" — "), 280);
        return line ? [line] : [];
      })
      .filter(Boolean)
      .slice(0, 3);
  }
  if (value && typeof value === "object") return exampleLines(Object.values(value as Record<string, unknown>));
  return [];
}

function flag(value: unknown) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") {
    const clean = value.trim().toLowerCase();
    if (["true", "yes", "ja", "1"].includes(clean)) return true;
    if (["false", "no", "nein", "0"].includes(clean)) return false;
  }
  return null;
}

function bareTemplate(value: string) {
  return value.length < 220 && GENERIC.test(value);
}

function readObject(content: string) {
  const fenced = content.trim().replace(/```(?:json)?/gi, "");
  const start = fenced.indexOf("{");
  const end = fenced.lastIndexOf("}");
  const json = start >= 0 && end > start ? fenced.slice(start, end + 1) : fenced;
  const candidates = [json, json.replace(/,\s*([}\]])/g, "$1")];
  for (const candidate of candidates) {
    try {
      const data = JSON.parse(candidate) as unknown;
      if (data && typeof data === "object" && !Array.isArray(data)) return data as Record<string, unknown>;
    } catch {
      // Try the repaired candidate next.
    }
  }
  return null;
}

function field(data: Record<string, unknown>, keys: string[]) {
  const lowered = new Map(Object.entries(data).map(([key, value]) => [key.toLowerCase().replace(/[\s_-]/g, ""), value]));
  for (const key of keys) {
    const value = lowered.get(key.toLowerCase().replace(/[\s_-]/g, ""));
    const line = text(value, 900);
    if (line) return line;
  }
  return "";
}

function longestString(data: Record<string, unknown>) {
  return Object.values(data)
    .filter((value): value is string => typeof value === "string")
    .map((value) => clip(value, 900))
    .sort((a, b) => b.length - a.length)[0] ?? "";
}

function inGerman(note: AiNote) {
  const sample = `${note.meaning} ${note.botanicalContext} ${note.examples.join(" ")}`;
  const german = sample.match(/\b(der|die|das|den|dem|des|und|ist|sind|eine|ein|einer|nicht|für|von|mit|oder|auf|sich|wird|werden|keine|kein|dass|als|bei|aus|nach|auch|nur|wenn|diese|dieser|keine)\b/gi)?.length ?? 0;
  const english = sample.match(/\b(the|and|of|is|are|a|an|with|this|that|not|for|from|species|genus|unknown|which|word|name|plant|published)\b/gi)?.length ?? 0;
  return english <= german || english < 2;
}

function unwrap(data: Record<string, unknown>) {
  if (field(data, MEANING_KEYS) || field(data, CONTEXT_KEYS)) return data;
  const nested = Object.values(data).find((value) => value && typeof value === "object" && !Array.isArray(value));
  return nested ? { ...data, ...(nested as Record<string, unknown>) } : data;
}

function parseNote(content: string, locale: Locale, term: string): AiNote | null {
  const raw = readObject(content);
  const data = raw ? unwrap(raw) : null;
  const copy = FILL[locale];
  const prose = clip(content.replace(/```(?:json)?/gi, " "), 900);
  let meaning = data ? field(data, MEANING_KEYS) || longestString(data) : prose.length > 40 ? prose : "";
  let botanicalContext = data ? field(data, CONTEXT_KEYS) : "";
  let examples = data ? EXAMPLE_KEYS.flatMap((key) => exampleLines(data[Object.keys(data).find((item) => item.toLowerCase().replace(/[\s_-]/g, "") === key) ?? ""] ?? data[key])) : [];
  examples = [...new Set(examples)].slice(0, 3);
  const flagged = data ? FLAG_KEYS.map((key) => flag(data[Object.keys(data).find((item) => item.toLowerCase().replace(/[\s_-]/g, "") === key) ?? ""] ?? data[key])).find((value) => value !== null) : null;
  if (!meaning && !botanicalContext && !examples.length) return null;
  if (!meaning || bareTemplate(meaning)) meaning = fillTerm(copy.meaning, term);
  if (!botanicalContext || bareTemplate(botanicalContext)) botanicalContext = fillTerm(copy.context, term);
  if (!examples.length) examples = [fillTerm(copy.example, term)];
  return { meaning, botanicalContext, examples, isTaxonOrEpithet: flagged ?? false };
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

async function complete(target: Provider, messages: { role: string; content: string }[]): Promise<CallResult> {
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
        response_format: { type: "json_object" },
        messages,
      }),
      signal: AbortSignal.timeout(25000),
    });
    const raw = await response.text();
    if (!response.ok) {
      const reason = publicReason(`HTTP ${response.status}: ${providerMessage(raw) || response.statusText}`);
      if (response.status === 400 && /model_not_found|model[^.]{0,40}does not exist/i.test(reason) && target.model !== "gpt-4o-mini" && target.url.includes("api.openai.com")) {
        return complete({ ...target, model: "gpt-4o-mini" }, messages);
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

function systemPrompt(locale: Locale) {
  if (locale === "de") {
    return "Du bist die botanische Redaktion von exotimap. Antworte nur mit einem JSON-Objekt. Die Schlüssel heißen meaning, botanicalContext, examples und isTaxonOrEpithet. Die Werte von meaning, botanicalContext und examples sind zwingend auf Deutsch, auch wenn der Suchbegriff lateinisch oder selten ist, etwa guaquiea oder melissarum. Wissenschaftliche Namen bleiben lateinisch, jeder erklärende Satz ist deutsch. Kein englischer Satz. meaning nennt die botanische Bedeutung genau dieses Suchworts. Ist die lateinische oder griechische Herkunft sicher, nenne Stamm und Endung. Ist der Name nicht belegt, sage das auf Deutsch und erfinde keine Herkunft. botanicalContext ordnet den Begriff in Morphologie, Systematik oder Ökologie ein. Übernimm Familie, Artenzahl und Verbreitung aus den Daten und erfinde keine Arten. examples ist ein Array mit bis zu drei deutschen Sätzen. isTaxonOrEpithet ist true nur bei einem wissenschaftlichen Pflanzennamen, einer Gattung, einer Art, einer Familie oder einem Artepitheton. Kein Markdown.";
  }
  return `You are the botanical editor of exotimap. Reply with one JSON object only. The keys are meaning, botanicalContext, examples and isTaxonOrEpithet. Every value of meaning, botanicalContext and examples must be written in ${LANGUAGE[locale]}. Keep Latin scientific names in Latin, but every explanatory sentence is in ${LANGUAGE[locale]}. meaning states the botanical sense of this exact query. If a Latin or Greek stem is known, name the stem and the ending. If the word is not a published botanical name, say so and do not invent an etymology. botanicalContext places the term in morphology, systematics or ecology. Keep supplied family, species count and distribution, and do not invent species. examples is an array of up to 3 sentences. isTaxonOrEpithet is true only for a scientific plant name, genus, species, family or specific epithet. No markdown.`;
}

function localize(note: AiNote, locale: Locale, term: string) {
  if (locale !== "de" || inGerman(note)) return note;
  const copy = FILL.de;
  return {
    meaning: fillTerm(copy.meaning, term),
    botanicalContext: fillTerm(copy.context, term),
    examples: [fillTerm(copy.example, term)],
    isTaxonOrEpithet: note.isTaxonOrEpithet,
  };
}

async function askModel(query: string, locale: Locale, base: LexiconExplanation, target: Provider): Promise<{ note: AiNote } | { reason: string }> {
  const user = JSON.stringify({
    term: query,
    language: locale === "de" ? "Deutsch" : LANGUAGE[locale],
    languageCode: locale,
    instruction: locale === "de" ? "Formuliere meaning, botanicalContext und examples ausschließlich auf Deutsch." : `Write meaning, botanicalContext and examples in ${LANGUAGE[locale]}.`,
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
    { role: "system", content: systemPrompt(locale) },
    { role: "user", content: user },
  ];
  const first = await complete(target, messages);
  if ("reason" in first) return first;
  const parsed = parseNote(first.content, locale, query);
  if (parsed && (locale !== "de" || inGerman(parsed))) return { note: parsed };
  const second = await complete(target, [
    ...messages,
    {
      role: "user",
      content:
        locale === "de"
          ? "Schreibe das JSON neu. meaning, botanicalContext und jedes Element von examples sind vollständig deutsch. Lateinische Namen bleiben lateinisch. Erfinde keine Wortherkunft. Nur das JSON-Objekt."
          : `Rewrite the JSON. meaning, botanicalContext and every examples item must be in ${LANGUAGE[locale]}. Do not invent an etymology. Return only the JSON object.`,
    },
  ]);
  if ("reason" in second) {
    if (parsed) return { note: localize(parsed, locale, query) };
    return { reason: publicReason(`Die Antwort ließ sich nicht lesen. ${second.reason}`) };
  }
  const again = parseNote(second.content, locale, query);
  if (again) return { note: localize(again, locale, query) };
  if (parsed) return { note: localize(parsed, locale, query) };
  return { reason: "Die Modellantwort enthielt keinen verwertbaren Text." };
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
    const result = await askModel(query, locale, enriched, target);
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
