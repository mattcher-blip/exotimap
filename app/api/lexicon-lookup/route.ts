import { isLocale, type Locale } from "@/lib/i18n";
import { matchesLocale } from "@/lib/proseLanguage";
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
  return `ai4:${locale}:${query.trim().toLowerCase()}`;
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

function inLocale(note: AiNote, locale: Locale) {
  return [note.meaning, note.botanicalContext, ...note.examples].every((part) => !part.trim() || matchesLocale(part, locale));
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

type Focus = "species" | "epithet" | "genus" | "term";

const TASK: Record<Locale, Record<Focus, string>> = {
  de: {
    species: "Beschreibe nur diese Art. meaning nennt den vollen Artnamen, die Gattung, die Familie und den akzeptierten Status. Ergänze Verbreitung, Trivialnamen und Basionym aus record. Wuchs, Blätter, Blüten und Früchte nur, wenn speciesExtract sie für diese Art nennt. Fehlt das, erfinde keine Merkmale und ersetze die Art nicht durch ein Gattungsporträt. examples nennt bis zu drei Angaben zu dieser Art, keine anderen Arten der Gattung.",
    epithet: "Das Suchwort ist ein Artepitheton. Wenn placements Namen enthält, ist das die Hauptantwort: nenne jede Art mit Gattung und Familie. Stehen zu dieser Art Verbreitung, Trivialnamen, Basionym oder speciesExtract im record, übernimm diese Angaben und übersetze sie. Schreibe nicht, der Name sei unbelegt oder es gebe kein Beispiel. Ein Gattungsporträt ist nicht die Antwort.",
    genus: "Beschreibe diese Gattung. Familie, Artenzahl und Verbreitung nur aus den mitgelieferten Daten. Erfinde keine Arten.",
    term: "Erkläre genau dieses Suchwort. Erfinde keine Wortherkunft, wenn sie nicht belegt ist.",
  },
  en: {
    species: "Describe only this species. meaning names the full species, its genus, family and accepted status. Add range, vernacular names and the basionym from record. Habit, leaves, flowers and fruits only when speciesExtract states them for this species. Do not invent those traits and do not replace the species with a genus portrait. examples gives up to three facts about this species, not other species of the genus.",
    epithet: "The query is a specific epithet. When placements lists names, that is the answer: name each species with its genus and family. If record also has range, vernacular names, a basionym or speciesExtract, include those facts for that species and translate them. Do not say the name is undocumented or that there is no example. A genus portrait is not the answer.",
    genus: "Describe this genus. Use family, species count and distribution only from the supplied data. Do not invent species.",
    term: "Explain this exact query. Do not invent an etymology when none is on record.",
  },
  pt: {
    species: "Descreva só esta espécie. meaning traz o nome completo, o género, a família e o estatuto aceite. Junte distribuição, nomes vernáculos e o basiônimo de record. Porte, folhas, flores e frutos só se speciesExtract os indicar para esta espécie. Não invente esses traços nem substitua a espécie por um retrato do género. examples traz até três dados desta espécie.",
    epithet: "A busca é um epíteto específico. Se placements tiver nomes, essa é a resposta: cite cada espécie com género e família. Se record também tiver distribuição, nomes vernáculos, basiônimo ou speciesExtract, inclua esses dados dessa espécie e traduza-os. Não diga que o nome não está documentado nem que falta um exemplo. Um retrato do género não é a resposta.",
    genus: "Descreva este género. Família, número de espécies e distribuição só a partir dos dados fornecidos. Não invente espécies.",
    term: "Explique exatamente esta busca. Não invente uma etimologia sem registo.",
  },
  es: {
    species: "Describe solo esta especie. meaning nombra la especie completa, el género, la familia y el estatus aceptado. Añade distribución, nombres vernáculos y el basiónimo de record. Porte, hojas, flores y frutos solo si speciesExtract los indica para esta especie. No inventes esos rasgos ni sustituyas la especie por un retrato del género. examples da hasta tres datos de esta especie.",
    epithet: "La búsqueda es un epíteto específico. Si placements trae nombres, esa es la respuesta: cita cada especie con género y familia. Si record también trae distribución, nombres vernáculos, basiónimo o speciesExtract, incluye esos datos de esa especie y tradúcelos. No digas que el nombre no está documentado ni que falta un ejemplo. Un retrato del género no es la respuesta.",
    genus: "Describe este género. Familia, número de especies y distribución solo con los datos suministrados. No inventes especies.",
    term: "Explica exactamente esta búsqueda. No inventes una etimología sin registro.",
  },
  fr: {
    species: "Décris seulement cette espèce. meaning donne le nom complet, le genre, la famille et le statut accepté. Ajoute l’aire, les noms vernaculaires et le basionyme de record. Port, feuilles, fleurs et fruits seulement si speciesExtract les indique pour cette espèce. N’invente pas ces traits et ne remplace pas l’espèce par un portrait du genre. examples donne jusqu’à trois faits sur cette espèce.",
    epithet: "La recherche est une épithète spécifique. Si placements contient des noms, c’est la réponse : cite chaque espèce avec son genre et sa famille. Si record contient aussi l’aire, des noms vernaculaires, un basionyme ou speciesExtract, ajoute ces données de cette espèce et traduis-les. N’écris pas que le nom n’est pas attesté ni qu’il n’y a pas d’exemple. Un portrait du genre n’est pas la réponse.",
    genus: "Décris ce genre. Famille, nombre d’espèces et répartition uniquement d’après les données fournies. N’invente pas d’espèces.",
    term: "Explique exactement cette recherche. N’invente pas d’étymologie sans attestation.",
  },
  it: {
    species: "Descrivi solo questa specie. meaning indica il nome completo, il genere, la famiglia e lo status accettato. Aggiungi areale, nomi vernacolari e il basionimo da record. Portamento, foglie, fiori e frutti solo se speciesExtract li indica per questa specie. Non inventare questi tratti e non sostituire la specie con un ritratto del genere. examples dà fino a tre dati su questa specie.",
    epithet: "La ricerca è un epiteto specifico. Se placements contiene nomi, quella è la risposta: cita ogni specie con genere e famiglia. Se record contiene anche areale, nomi vernacolari, basionimo o speciesExtract, aggiungi questi dati di quella specie e traducili. Non scrivere che il nome non è documentato o che manca un esempio. Un ritratto del genere non è la risposta.",
    genus: "Descrivi questo genere. Famiglia, numero di specie e distribuzione solo dai dati forniti. Non inventare specie.",
    term: "Spiega esattamente questa ricerca. Non inventare un’etimologia senza attestazione.",
  },
};

const MISSING: Record<Locale, string> = {
  de: "Zu diesem Artnamen liegt in den mitgelieferten Quellen kein Art-Datensatz. Sage das in einem Satz. Beschreibe nicht die Gattung als Ersatz und erfinde keine Merkmale.",
  en: "The supplied sources have no species record for this name. Say so in one sentence. Do not substitute a genus account and do not invent traits.",
  pt: "As fontes fornecidas não trazem um registo desta espécie. Diga-o numa frase. Não substitua por uma descrição do género nem invente traços.",
  es: "Las fuentes suministradas no traen un registro de esta especie. Dilo en una frase. No lo sustituyas por una descripción del género ni inventes rasgos.",
  fr: "Les sources fournies n’ont pas de fiche pour cette espèce. Dis-le en une phrase. Ne la remplace pas par un portrait du genre et n’invente pas de caractères.",
  it: "Le fonti fornite non hanno una scheda per questa specie. Dillo in una frase. Non sostituirla con un ritratto del genere e non inventare caratteri.",
};

const UNDONE =
  /nicht belegt|keine gesicherte|kein beispiel|nicht enthalten|no reliable botanical|not documented|does not include a documented|não há um significado|no hay un significado|aucun sens botanique|non risulta un significato/i;

function focusOf(query: string, base: LexiconExplanation): Focus {
  if (base.record?.focus) return base.record.focus;
  const parts = query.trim().split(/\s+/);
  if (parts.length >= 2 && /^[A-Za-z]/.test(parts[0] ?? "") && /^[a-z]/.test(parts[1] ?? "")) return "species";
  if (base.italic && !base.term.includes(" ") && base.term[0] === base.term[0]?.toLowerCase()) return "epithet";
  if (base.italic && !base.term.includes(" ") && /^[A-Z]/.test(base.term)) return "genus";
  return "term";
}

function grounded(base: LexiconExplanation): AiNote | null {
  if (!base.record || !base.definition.trim()) return null;
  return {
    meaning: base.definition,
    botanicalContext: base.context,
    examples: base.examples.length ? base.examples : [base.definition],
    isTaxonOrEpithet: true,
  };
}

function onSubject(note: AiNote, focus: Focus, base: LexiconExplanation, query: string) {
  const meaning = note.meaning.toLowerCase();
  const blob = `${note.meaning} ${note.botanicalContext} ${note.examples.join(" ")}`.toLowerCase();
  if (focus === "species") {
    const parts = (base.record?.name || query).trim().toLowerCase().split(/\s+/);
    const genus = parts[0] ?? "";
    const epithet = parts[1] ?? "";
    if (!epithet || !meaning.includes(epithet) || (genus && !meaning.includes(genus))) return false;
    const record = base.record;
    if (!record) return true;
    const specific = [
      ...(record.basionym ? record.basionym.split(/\s+/).slice(0, 2) : []),
      ...(record.vernacular ?? []),
      ...(record.distribution?.split(/[;,()]/) ?? []),
    ]
      .map((item) => item.trim().toLowerCase())
      .filter((item) => item.length > 3 && item !== genus && item !== record.family?.toLowerCase());
    return specific.length === 0 || specific.some((item) => blob.includes(item));
  }
  if (focus === "epithet") {
    const placements = base.record?.placements ?? [];
    if (!placements.length) return !UNDONE.test(note.meaning);
    if (UNDONE.test(note.meaning)) return false;
    if (!placements.some((item) => meaning.includes(item.name.toLowerCase()))) return false;
    const record = base.record;
    const specific = [
      ...(record?.basionym ? record.basionym.split(/\s+/).slice(0, 2) : []),
      ...(record?.vernacular ?? []),
      ...(record?.distribution?.split(/[;,()]/) ?? []),
    ]
      .map((item) => item.trim().toLowerCase())
      .filter((item) => item.length > 3);
    return specific.length === 0 || specific.some((item) => blob.includes(item));
  }
  return true;
}

function systemPrompt(locale: Locale) {
  if (locale === "de") {
    return "Du bist die botanische Redaktion von exotimap. Antworte nur mit einem JSON-Objekt. Die Schlüssel heißen meaning, botanicalContext, examples und isTaxonOrEpithet. meaning, botanicalContext und examples sind auf Deutsch, auch bei lateinischen Suchwörtern. Wissenschaftliche Namen bleiben lateinisch. Befolge das Feld task. Wenn focus species ist, beschreibe diese Art und nicht die Gattung. Wenn focus epithet ist und placements Namen enthält, ordne diese Arten ein und schreibe nicht, der Name sei unbelegt. Erfinde keine Wortherkunft, keine Merkmale und keine Arten. examples ist ein Array mit bis zu drei Sätzen. isTaxonOrEpithet ist true bei einer Gattung, einer Art, einer Familie oder einem Artepitheton. Kein Markdown.";
  }
  return `You are the botanical editor of exotimap. Reply with one JSON object only. The keys are meaning, botanicalContext, examples and isTaxonOrEpithet. Write meaning, botanicalContext and examples in ${LANGUAGE[locale]}. Keep scientific names in Latin. Follow the task field. When focus is species, describe that species rather than its genus. When focus is epithet and placements lists names, place those species and do not say the name is undocumented. Do not invent an etymology, traits or species. examples is an array of up to 3 sentences. isTaxonOrEpithet is true for a genus, species, family or specific epithet. No markdown.`;
}

function localize(note: AiNote, locale: Locale, term: string, base: LexiconExplanation) {
  if (inLocale(note, locale)) return note;
  const local = grounded(base);
  if (local && inLocale(local, locale)) return local;
  const copy = FILL[locale];
  if (base.definition.trim() && matchesLocale(base.definition, locale)) {
    const examples = base.examples.filter((item) => matchesLocale(item, locale));
    return {
      meaning: base.definition,
      botanicalContext: base.context.trim() && matchesLocale(base.context, locale) ? base.context : fillTerm(copy.context, term),
      examples: examples.length ? examples : [fillTerm(copy.example, term)],
      isTaxonOrEpithet: note.isTaxonOrEpithet,
    };
  }
  return {
    meaning: fillTerm(copy.meaning, term),
    botanicalContext: fillTerm(copy.context, term),
    examples: [fillTerm(copy.example, term)],
    isTaxonOrEpithet: note.isTaxonOrEpithet,
  };
}

function retryPrompt(locale: Locale, focus: Focus) {
  if (locale === "de" && focus === "species") {
    return "Schreibe das JSON neu. meaning nennt den vollen Artnamen und mindestens Verbreitung, Trivialnamen oder Basionym aus record. Beschreibe nicht die Gattung allgemein. Alles auf Deutsch. Nur das JSON-Objekt.";
  }
  if (locale === "de" && focus === "epithet") {
    return "Schreibe das JSON neu. meaning nennt die akzeptierten Arten aus placements mit Gattung und Familie. Schreibe nicht, der Name sei unbelegt. Alles auf Deutsch. Nur das JSON-Objekt.";
  }
  if (locale === "de") {
    return "Schreibe das JSON neu. meaning, botanicalContext und jedes Element von examples sind vollständig deutsch. Lateinische Namen bleiben lateinisch. Erfinde keine Wortherkunft. Nur das JSON-Objekt.";
  }
  if (focus === "species") {
    return `Rewrite the JSON in ${LANGUAGE[locale]}. meaning must name the full species and at least the range, a vernacular name or the basionym from record. Do not describe the genus instead. Return only the JSON object.`;
  }
  if (focus === "epithet") {
    return `Rewrite the JSON in ${LANGUAGE[locale]}. meaning must name the accepted species from placements, with genus and family. Do not say the name is undocumented. Return only the JSON object.`;
  }
  return `Rewrite the JSON. meaning, botanicalContext and every examples item must be in ${LANGUAGE[locale]}. Do not invent an etymology. Return only the JSON object.`;
}

function acceptNote(note: AiNote | null, locale: Locale, focus: Focus, base: LexiconExplanation, query: string) {
  if (!note) return null;
  const spoken = localize(note, locale, query, base);
  if (inLocale(spoken, locale) && onSubject(spoken, focus, base, query)) return spoken;
  return null;
}

async function askModel(query: string, locale: Locale, base: LexiconExplanation, target: Provider): Promise<{ note: AiNote } | { reason: string }> {
  const focus = focusOf(query, base);
  const pinned = focus === "species" || focus === "epithet";
  const user = JSON.stringify({
    term: base.record?.name || query,
    focus,
    language: locale === "de" ? "Deutsch" : LANGUAGE[locale],
    languageCode: locale,
    instruction: locale === "de" ? "Formuliere meaning, botanicalContext und examples ausschließlich auf Deutsch." : `Write meaning, botanicalContext and examples in ${LANGUAGE[locale]}.`,
    task: focus === "species" && !base.record ? MISSING[locale] : TASK[locale][focus],
    curated: pinned || base.sparse ? null : { meaning: base.definition, botanicalContext: base.context, examples: base.examples },
    record: base.record
      ? {
          name: base.record.name,
          genus: base.record.genus ?? "",
          family: base.record.family ?? "",
          basionym: base.record.basionym ?? "",
          vernacular: base.record.vernacular ?? [],
          distribution: base.record.distribution ?? "",
          threat: base.record.threat ?? "",
          speciesExtract: base.record.extract ?? "",
          placements: base.record.placements ?? [],
        }
      : null,
    taxonomy: pinned
      ? null
      : {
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
  const parsed = acceptNote(parseNote(first.content, locale, query), locale, focus, base, query);
  if (parsed) return { note: parsed };
  const second = await complete(target, [...messages, { role: "user", content: retryPrompt(locale, focus) }]);
  if ("reason" in second) {
    const local = grounded(base);
    if (local && onSubject(local, focus, base, query)) return { note: local };
    const fallback = parseNote(first.content, locale, query);
    if (fallback) return { note: localize(fallback, locale, query, base) };
    return { reason: publicReason(`Die Antwort ließ sich nicht lesen. ${second.reason}`) };
  }
  const again = acceptNote(parseNote(second.content, locale, query), locale, focus, base, query);
  if (again) return { note: again };
  const local = grounded(base);
  if (local && onSubject(local, focus, base, query)) return { note: local };
  const loose = parseNote(second.content, locale, query) ?? parseNote(first.content, locale, query);
  if (loose) return { note: localize(loose, locale, query, base) };
  return { reason: "Die Modellantwort enthielt keinen verwertbaren Text." };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale");
  const query = clip(url.searchParams.get("q") ?? "", 80);
  if (!locale || !isLocale(locale) || !query) return Response.json({ error: "invalid" }, { status: 400 });
  const entry = findEntry(query, locale);
  const base = explainLocally(query, locale);
  try {
    const enriched = await enrichLexicon(query, locale, base, entry);
    return Response.json(enriched, { headers: { "Cache-Control": "public, max-age=3600" } });
  } catch {
    return Response.json({ error: "lookup" }, { status: 502 });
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
