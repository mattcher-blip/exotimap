export const maxDuration = 60;

import { isLocale, type Locale } from "@/lib/i18n";
import { matchesLocale } from "@/lib/proseLanguage";
import { enrichLexicon } from "@/lib/lexiconEnrich";
import {
  explainLocally,
  findEntry,
  type LexiconAnalysis,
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

type AiNote = {
  meaning: string;
  botanicalContext: string;
  examples: string[];
  analysis?: LexiconAnalysis;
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
  return `ai9:${locale}:${query.trim().toLowerCase()}`;
}

function providers(): Provider[] {
  const targets: Provider[] = [];
  const openai = process.env.OPENAI_API_KEY?.trim();
  if (openai) {
    targets.push({
      key: openai,
      url: "https://api.openai.com/v1/chat/completions",
      model: process.env.OPENAI_MODEL?.trim() || "gpt-6.2-sol",
    });
  }
  const deepseek = process.env.DEEPSEEK_API_KEY?.trim();
  if (deepseek) {
    targets.push({
      key: deepseek,
      url: "https://api.deepseek.com/chat/completions",
      model: process.env.DEEPSEEK_MODEL?.trim() || "deepseek-flash",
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
  const analysis = note.analysis ? Object.values(note.analysis) : [];
  return [note.meaning, note.botanicalContext, ...note.examples, ...analysis].every((part) => !part?.trim() || matchesLocale(part, locale));
}

const ANALYSIS_KEYS = ["taxonomy", "traits", "care", "use", "rarity"] as const;

function readAnalysis(data: Record<string, unknown> | null): LexiconAnalysis | undefined {
  if (!data) return undefined;
  const nested = data.analysis;
  const source = nested && typeof nested === "object" && !Array.isArray(nested) ? (nested as Record<string, unknown>) : data;
  const next: LexiconAnalysis = {};
  for (const key of ANALYSIS_KEYS) {
    const line = text(source[key], 1200);
    if (line && !bareTemplate(line)) next[key] = line;
  }
  return ANALYSIS_KEYS.some((key) => next[key]) ? next : undefined;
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
  const analysis = readAnalysis(data);
  if (!meaning && !botanicalContext && !examples.length && !analysis) return null;
  if (!meaning || bareTemplate(meaning)) meaning = analysis?.taxonomy || fillTerm(copy.meaning, term);
  if (!botanicalContext || bareTemplate(botanicalContext)) botanicalContext = analysis?.traits || fillTerm(copy.context, term);
  if (!examples.length) examples = analysis?.use ? [analysis.use] : [fillTerm(copy.example, term)];
  return { meaning, botanicalContext, examples, analysis, isTaxonOrEpithet: flagged ?? false };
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

async function complete(target: Provider, messages: { role: string; content: string }[], reasoning = true): Promise<CallResult> {
  const openai = target.url.includes("api.openai.com");
  const lowReasoning = openai && reasoning && /gpt-6\.2-sol/i.test(target.model);
  try {
    const response = await fetch(target.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${target.key}`,
      },
      body: JSON.stringify({
        model: target.model,
        ...(openai
          ? { max_completion_tokens: 1100, ...(lowReasoning ? { reasoning_effort: "low" } : {}) }
          : { temperature: 0.2, max_tokens: 1100 }),
        response_format: { type: "json_object" },
        messages,
      }),
      signal: AbortSignal.timeout(45000),
    });
    const raw = await response.text();
    if (!response.ok) {
      if (lowReasoning && response.status === 400 && /reasoning_effort|unsupported_parameter/i.test(raw)) {
        return complete(target, messages, false);
      }
      const reason = publicReason(`HTTP ${response.status}: ${providerMessage(raw) || response.statusText}`);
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
    species: "Beschreibe nur diese Art, knapp und ohne Füllsätze. Stehen Angaben in record oder speciesExtract, gib sie genau wieder und widersprich ihnen nicht. Fehlen record oder einzelne Felder, schreibe Einordnung, natürliche Verbreitung, Habitat, Merkmale, Frucht und Verwendung aus botanischem Wissen. meaning nennt den vollen Artnamen, die Gattung, die Familie, den akzeptierten Status sowie Synonyme, Basionym und Trivialnamen, soweit sie bekannt oder im record stehen. botanicalContext nennt Verbreitung, Habitat, Wuchs, Blätter, Blüten, Frucht und Verwendung oder Kultur. Beende die Antwort nicht damit, dass in den Quellen kein Art-Datensatz liegt. Ersetze die Art nicht durch ein bloßes Gattungsporträt. examples nennt bis zu drei sachliche Angaben zu dieser Art.",
    epithet: "Das Suchwort ist ein Artepitheton. Wenn placements Namen enthält, ist das die Hauptantwort: nenne jede Art mit Gattung und Familie. Stehen zu dieser Art Verbreitung, Habitat, Trivialnamen, Basionym oder speciesExtract im record, übernimm diese Angaben und übersetze sie. Merkmale, Verwendung oder Kultur nur, wenn die Quellen sie für diese Art nennen; fehlt etwas, kennzeichne das in botanicalContext, nicht indem du den Namen selbst für unbelegt erklärst. Ein Gattungsporträt ist nicht die Antwort.",
    genus: "Beschreibe nur diese Gattung. meaning nennt Gattung und Familie. botanicalContext nennt Artenzahl, natürliche Verbreitung und Habitat nur aus den mitgelieferten Daten, danach Merkmale, Frucht, Verwendung oder Kultur nur, wenn die Quellen sie nennen. Was fehlt, kennzeichne in einem Sachsatz. Erfinde keine Arten und keine Wortherkunft.",
    term: "Erkläre genau dieses Suchwort, knapp und ohne Füllsätze. Ist es kein Taxon, sage das in einem Satz. Erfinde keine Wortherkunft, keine Verbreitung und keine Verwendung, wenn sie nicht in den Quellen stehen.",
  },
  en: {
    species: "Describe only this species, in precise sentences and without filler. When record or speciesExtract states a fact, reproduce it exactly and do not contradict it. When record is missing or a field is empty, write the placement, natural range, habitat, features, fruit and use from botanical knowledge. meaning names the full species, its genus, family, accepted status, and any synonyms, basionym or vernacular names that are known or present in record. botanicalContext gives range, habitat, habit, leaves, flowers, fruit and use or cultivation. Do not stop by saying the supplied sources have no species record. Do not replace the species with a bare genus portrait. examples gives up to three concrete facts about this species.",
    epithet: "The query is a specific epithet. When placements lists names, that is the answer: name each species with its genus and family. If record also has range, habitat, vernacular names, a basionym or speciesExtract, include those facts for that species and translate them. Mention features, use or cultivation only when the sources state them for that species; if something is missing, say so in botanicalContext, and do not say the name itself is undocumented. A genus portrait is not the answer.",
    genus: "Describe only this genus. meaning names the genus and its family. botanicalContext gives the species count, natural range and habitat only from the supplied data, then features, fruit, use or cultivation only when the sources state them. Mark anything missing in one factual sentence. Do not invent species or an etymology.",
    term: "Explain this exact query, briefly and without filler. If it is not a taxon, say so in one sentence. Do not invent an etymology, a range or a use when the sources do not state them.",
  },
  pt: {
    species: "Descreva só esta espécie, com frases precisas e sem enchimento. Se record ou speciesExtract trouxer um dado, reproduza-o com exatidão e não o contradiga. Se record faltar ou um campo estiver vazio, escreva enquadramento, distribuição natural, habitat, caracteres, fruto e uso a partir do conhecimento botânico. meaning traz o nome completo, o género, a família, o estatuto aceite e os sinónimos, o basiônimo e os nomes vernáculos conhecidos ou presentes em record. botanicalContext traz distribuição, habitat, porte, folhas, flores, fruto e uso ou cultivo. Não termine dizendo que as fontes não têm um registo da espécie. Não substitua a espécie por um mero retrato do género. examples traz até três dados concretos desta espécie.",
    epithet: "A busca é um epíteto específico. Se placements tiver nomes, essa é a resposta: cite cada espécie com género e família. Se record também tiver distribuição, habitat, nomes vernáculos, basiônimo ou speciesExtract, inclua esses dados dessa espécie e traduza-os. Mencione caracteres, uso ou cultivo só quando as fontes os indicarem para essa espécie; se faltar algo, diga-o em botanicalContext e não diga que o próprio nome não está documentado. Um retrato do género não é a resposta.",
    genus: "Descreva só este género. meaning indica o género e a família. botanicalContext traz o número de espécies, a distribuição natural e o habitat só a partir dos dados fornecidos e, depois, caracteres, fruto, uso ou cultivo só quando as fontes os indicarem. Assinale o que falta numa frase factual. Não invente espécies nem uma etimologia.",
    term: "Explique exatamente esta busca, de forma breve e sem enchimento. Se não for um táxon, diga-o numa frase. Não invente etimologia, distribuição nem uso se as fontes não os indicarem.",
  },
  es: {
    species: "Describe solo esta especie, con frases precisas y sin relleno. Si record o speciesExtract trae un dato, reprodúcelo con exactitud y no lo contradigas. Si record falta o un campo está vacío, escribe el encuadre, la distribución natural, el hábitat, los rasgos, el fruto y el uso a partir del conocimiento botánico. meaning nombra la especie completa, el género, la familia, el estatus aceptado y los sinónimos, el basiónimo y los nombres vernáculos conocidos o presentes en record. botanicalContext da distribución, hábitat, porte, hojas, flores, fruto y uso o cultivo. No termines diciendo que las fuentes no tienen un registro de la especie. No sustituyas la especie por un mero retrato del género. examples da hasta tres datos concretos de esta especie.",
    epithet: "La búsqueda es un epíteto específico. Si placements trae nombres, esa es la respuesta: cita cada especie con género y familia. Si record también trae distribución, hábitat, nombres vernáculos, basiónimo o speciesExtract, incluye esos datos de esa especie y tradúcelos. Menciona rasgos, uso o cultivo solo cuando las fuentes los indiquen para esa especie; si falta algo, dilo en botanicalContext y no digas que el nombre mismo no está documentado. Un retrato del género no es la respuesta.",
    genus: "Describe solo este género. meaning nombra el género y la familia. botanicalContext da el número de especies, la distribución natural y el hábitat solo con los datos suministrados y, después, rasgos, fruto, uso o cultivo solo cuando las fuentes los indiquen. Señala lo que falte en una frase factual. No inventes especies ni una etimología.",
    term: "Explica exactamente esta búsqueda, con brevedad y sin relleno. Si no es un taxón, dilo en una frase. No inventes etimología, distribución ni uso si las fuentes no los indican.",
  },
  fr: {
    species: "Décris seulement cette espèce, en phrases précises et sans remplissage. Si record ou speciesExtract indique un fait, reproduis-le exactement et ne le contredis pas. Si record manque ou qu’un champ est vide, écris le classement, l’aire naturelle, l’habitat, les caractères, le fruit et l’usage à partir des connaissances botaniques. meaning donne le nom complet, le genre, la famille, le statut accepté ainsi que les synonymes, le basionyme et les noms vernaculaires connus ou présents dans record. botanicalContext donne l’aire, l’habitat, le port, les feuilles, les fleurs, le fruit et l’usage ou la culture. Ne t’arrête pas en disant que les sources n’ont pas de fiche pour l’espèce. Ne remplace pas l’espèce par un simple portrait du genre. examples donne jusqu’à trois faits concrets sur cette espèce.",
    epithet: "La recherche est une épithète spécifique. Si placements contient des noms, c’est la réponse : cite chaque espèce avec son genre et sa famille. Si record contient aussi l’aire, l’habitat, des noms vernaculaires, un basionyme ou speciesExtract, ajoute ces données de cette espèce et traduis-les. Mentionne des caractères, un usage ou une culture seulement si les sources les indiquent pour cette espèce ; s’il manque quelque chose, dis-le dans botanicalContext et n’écris pas que le nom lui-même n’est pas attesté. Un portrait du genre n’est pas la réponse.",
    genus: "Décris seulement ce genre. meaning nomme le genre et la famille. botanicalContext donne le nombre d’espèces, l’aire naturelle et l’habitat uniquement d’après les données fournies, puis les caractères, le fruit, l’usage ou la culture seulement si les sources les indiquent. Signale ce qui manque en une phrase factuelle. N’invente pas d’espèces ni d’étymologie.",
    term: "Explique exactement cette recherche, brièvement et sans remplissage. Si ce n’est pas un taxon, dis-le en une phrase. N’invente pas d’étymologie, d’aire ni d’usage si les sources ne les indiquent pas.",
  },
  it: {
    species: "Descrivi solo questa specie, con frasi precise e senza riempitivi. Se record o speciesExtract riporta un dato, riproducilo con esattezza e non contraddirlo. Se record manca o un campo è vuoto, scrivi inquadramento, areale naturale, habitat, caratteri, frutto e uso a partire dalla conoscenza botanica. meaning indica il nome completo, il genere, la famiglia, lo status accettato e i sinonimi, il basionimo e i nomi vernacolari noti o presenti in record. botanicalContext indica areale, habitat, portamento, foglie, fiori, frutto e uso o coltivazione. Non fermarti scrivendo che le fonti non hanno una scheda della specie. Non sostituire la specie con un semplice ritratto del genere. examples dà fino a tre dati concreti su questa specie.",
    epithet: "La ricerca è un epiteto specifico. Se placements contiene nomi, quella è la risposta: cita ogni specie con genere e famiglia. Se record contiene anche areale, habitat, nomi vernacolari, basionimo o speciesExtract, aggiungi questi dati di quella specie e traducili. Menziona caratteri, uso o coltivazione solo quando le fonti li indicano per quella specie; se manca qualcosa, dillo in botanicalContext e non scrivere che il nome stesso non è documentato. Un ritratto del genere non è la risposta.",
    genus: "Descrivi solo questo genere. meaning indica il genere e la famiglia. botanicalContext indica il numero di specie, l’areale naturale e l’habitat solo dai dati forniti, poi caratteri, frutto, uso o coltivazione solo quando le fonti li indicano. Segnala ciò che manca in una frase fattuale. Non inventare specie né un’etimologia.",
    term: "Spiega esattamente questa ricerca, in breve e senza riempitivi. Se non è un taxon, dillo in una frase. Non inventare etimologia, areale o uso se le fonti non li indicano.",
  },
};

const MISSING: Record<Locale, string> = {
  de: "Zu diesem Artnamen ist kein Quell-Datensatz mitgeliefert. Schreibe die Art trotzdem vollständig aus botanischem Wissen: meaning mit vollem Artnamen, Gattung, Familie und akzeptiertem Status; botanicalContext mit natürlicher Verbreitung, Habitat, Merkmalen, Frucht und Verwendung. Beende die Antwort nicht mit dem Satz, es liege kein Art-Datensatz vor, und ersetze die Art nicht durch ein Gattungsporträt.",
  en: "No source record was supplied for this species name. Still write the species in full from botanical knowledge: meaning with the full name, genus, family and accepted status; botanicalContext with natural range, habitat, features, fruit and use. Do not stop by saying that no species record was supplied, and do not replace the species with a genus portrait.",
  pt: "Não foi fornecido um registo de fonte para este nome de espécie. Mesmo assim, descreva a espécie por completo a partir do conhecimento botânico: meaning com o nome completo, género, família e estatuto aceite; botanicalContext com distribuição natural, habitat, caracteres, fruto e uso. Não termine dizendo que não há registo da espécie e não a substitua por um retrato do género.",
  es: "No se ha suministrado un registro de fuente para este nombre de especie. Aun así, describe la especie por completo a partir del conocimiento botánico: meaning con el nombre completo, género, familia y estatus aceptado; botanicalContext con distribución natural, hábitat, rasgos, fruto y uso. No termines diciendo que no hay registro de la especie y no la sustituyas por un retrato del género.",
  fr: "Aucune fiche source n’a été fournie pour ce nom d’espèce. Décris quand même l’espèce en entier à partir des connaissances botaniques : meaning avec le nom complet, le genre, la famille et le statut accepté ; botanicalContext avec l’aire naturelle, l’habitat, les caractères, le fruit et l’usage. Ne t’arrête pas en disant qu’il n’y a pas de fiche, et ne remplace pas l’espèce par un portrait du genre.",
  it: "Per questo nome di specie non è stata fornita una scheda di fonte. Descrivi comunque la specie per intero a partire dalla conoscenza botanica: meaning con il nome completo, il genere, la famiglia e lo status accettato; botanicalContext con areale naturale, habitat, caratteri, frutto e uso. Non fermarti scrivendo che non c’è una scheda della specie e non sostituirla con un ritratto del genere.",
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
  const analysisText = note.analysis ? Object.values(note.analysis).join(" ") : "";
  const blob = `${note.meaning} ${note.botanicalContext} ${note.examples.join(" ")} ${analysisText}`.toLowerCase();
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
    return "Du bist die botanische Redaktion von exotimap. Antworte nur mit einem JSON-Objekt. Schlüssel: meaning, botanicalContext, examples, isTaxonOrEpithet und analysis. analysis hat die Schlüssel taxonomy, traits, care, use und rarity. meaning, botanicalContext, examples und alle analysis-Texte sind auf Deutsch. Wissenschaftliche Namen bleiben lateinisch. Befolge task. Vorhandene Quellen und record-Felder haben Vorrang und werden genau wiedergegeben. Fehlt der Datensatz oder ein Feld, nutze botanisches Wissen. Bei einer Pflanze, Art, Gattung oder Familie füllt jeder analysis-Abschnitt zwei bis fünf präzise Sätze: taxonomy ist Taxonomie und Einordnung mit Familie, Gattung, belegten Synonymen oder Trivialnamen und natürlicher Herkunft oder Verbreitung; traits sind Wuchsform, Laub, Rinde, Blüten- oder Fruchtstellung wie Kauliflorie und Reifemerkmale; care sind Licht, Wasser, Substrat, Temperatur, Frostempfindlichkeit oder USDA-Zone; use sind Frucht- oder Pflanzennutzung, Geschmack, Verarbeitung und Inhaltsstoffe oder Wirkstoffe; rarity ist die Seltenheit in Kultur oder Sammlungen, wenn das fachlich trägt. Ist ein Punkt unsicher oder nicht belegt, kennzeichne das in diesem Abschnitt in einem Sachsatz. Keine leeren Allgemeinplätze, kein Lob, kein Abbruch mit „kein Art-Datensatz“. Bei einem reinen Fachbegriff ohne Pflanze bleibt analysis leer. examples enthält bis zu drei sachliche Sätze. isTaxonOrEpithet ist true bei Gattung, Art, Familie oder Artepitheton. Kein Markdown.";
  }
  return `You are the botanical editor of exotimap. Reply with one JSON object only. Keys: meaning, botanicalContext, examples, isTaxonOrEpithet and analysis. analysis has the keys taxonomy, traits, care, use and rarity. Write meaning, botanicalContext, examples and every analysis text in ${LANGUAGE[locale]}. Keep scientific names in Latin. Follow task. Prefer supplied sources and record fields and reproduce them exactly. When the record or a field is missing, use botanical knowledge. For a plant, species, genus or family, fill each analysis section with two to five precise sentences: taxonomy is placement, with family, genus, documented synonyms or vernacular names, and natural origin or range; traits are habit, foliage, bark, flower or fruit position such as cauliflory, and ripening marks; care is light, water, substrate, temperature, frost sensitivity or USDA zone; use is fruit or plant use, flavour, processing and constituents; rarity is scarcity in cultivation or collections when that is meaningful. If a point is uncertain or undocumented, say so in one factual sentence inside that section. No empty generalities, no praise, and do not stop by saying there is no species record. For a pure glossary term that is not a plant, leave analysis empty. examples holds up to 3 concrete sentences. isTaxonOrEpithet is true for a genus, species, family or specific epithet. No markdown.`;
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
    return "Schreibe das JSON neu. meaning nennt den vollen Artnamen, Gattung und Familie. botanicalContext nennt Verbreitung, Habitat, Merkmale, Frucht und Verwendung. Angaben aus record haben Vorrang und werden genau übernommen; fehlt der Datensatz, nutze botanisches Wissen. Schreibe nicht, es liege kein Art-Datensatz vor, und beschreibe nicht nur die Gattung. Alles auf Deutsch. Nur das JSON-Objekt.";
  }
  if (locale === "de" && focus === "epithet") {
    return "Schreibe das JSON neu. meaning nennt die akzeptierten Arten aus placements mit Gattung und Familie. Schreibe nicht, der Name selbst sei unbelegt. Fehlende Merkmale kennzeichne nur in botanicalContext. Alles auf Deutsch. Nur das JSON-Objekt.";
  }
  if (locale === "de") {
    return "Schreibe das JSON neu. meaning, botanicalContext und jedes Element von examples sind vollständig deutsch, knapp und ohne Füllsätze. Lateinische Namen bleiben lateinisch. Erfinde keine Wortherkunft, keine Verbreitung und keine Verwendung. Nur das JSON-Objekt.";
  }
  if (focus === "species") {
    return `Rewrite the JSON in ${LANGUAGE[locale]}. meaning must name the full species, genus and family. botanicalContext must give range, habitat, features, fruit and use. Prefer facts from record and copy them exactly; if the record is missing, use botanical knowledge. Do not say that no species record was supplied, and do not describe only the genus. Return only the JSON object.`;
  }
  if (focus === "epithet") {
    return `Rewrite the JSON in ${LANGUAGE[locale]}. meaning must name the accepted species from placements, with genus and family. Do not say the name itself is undocumented. Mark missing traits only in botanicalContext. Return only the JSON object.`;
  }
  return `Rewrite the JSON. meaning, botanicalContext and every examples item must be in ${LANGUAGE[locale]}, precise and without filler. Do not invent an etymology, a range or a use. Return only the JSON object.`;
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
    instruction:
      locale === "de"
        ? "Formuliere meaning, botanicalContext, examples und analysis ausschließlich auf Deutsch. Quellenangaben genau übernehmen. Bei einer Pflanze fülle analysis.taxonomy, traits, care, use und rarity mit je zwei bis fünf präzisen Sätzen. Unsicheres im jeweiligen Abschnitt sachlich kennzeichnen. Nicht mit „kein Art-Datensatz“ abbrechen."
        : `Write meaning, botanicalContext, examples and analysis in ${LANGUAGE[locale]}. Copy supplied source facts exactly. For a plant, fill analysis.taxonomy, traits, care, use and rarity with two to five precise sentences each. Mark anything uncertain inside that section. Do not stop with “no species record”.`,
    analysis:
      focus === "term"
        ? null
        : {
            taxonomy: "family, genus, documented synonyms and vernacular names, natural origin and range",
            traits: "habit, foliage, bark, flower or fruit position, ripening",
            care: "light, water, substrate, temperature, frost or USDA zone",
            use: "use, flavour, processing, constituents",
            rarity: "rarity in cultivation or collections when meaningful",
          },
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
    analysis: note.analysis,
    related: isTaxonOrEpithet ? [] : enriched.related,
    isTaxonOrEpithet,
    source: "model",
    sparse: false,
  };
  answers.set(key, explanation);
  return Response.json(explanation);
}
