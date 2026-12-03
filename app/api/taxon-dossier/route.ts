export const maxDuration = 20;

const UA = "Exotimap/0.1 (cladogram plant dossier; https://www.exotimap.com)";
const NAME = /^[A-Z][A-Za-z.'’-]+(?: [a-zA-Z][A-Za-z.'’-]+){0,2}$/;
const LANGS = new Set(["de", "en", "pt", "es", "fr", "it"]);
const ANIMAL = /\b(bird|mammal|insect|fish|beetle|moth|spider|wasp|reptile|amphibian|vogel|säugetier|insekt)\b/i;
const PLANT = /plant|flower|tree|shrub|genus|species|family|myrtle|fruit|leaf|herb|pflanze|baum|strauch|gattung|art\b|famille|género|gênero|genere|flora/i;

type SectionId = "morphology" | "leaves" | "flowers" | "fruit" | "habitat" | "use" | "care";

type Dossier = { source: "Wikipedia"; sections: { id: SectionId; text: string }[] };

const cache = new Map<string, Dossier | null>();

const SECTION: Record<string, SectionId> = {
  beschreibung: "morphology",
  merkmale: "morphology",
  morphologie: "morphology",
  habitus: "morphology",
  wuchs: "morphology",
  description: "morphology",
  morphology: "morphology",
  characteristics: "morphology",
  appearance: "morphology",
  descricao: "morphology",
  caracteristicas: "morphology",
  descripcion: "morphology",
  morfologia: "morphology",
  descrizione: "morphology",
  portamento: "morphology",
  blatter: "leaves",
  laubblatter: "leaves",
  leaves: "leaves",
  foliage: "leaves",
  folhas: "leaves",
  hojas: "leaves",
  feuilles: "leaves",
  foglie: "leaves",
  bluten: "flowers",
  "bluten und blutenstande": "flowers",
  blutenstande: "flowers",
  flowers: "flowers",
  flower: "flowers",
  inflorescence: "flowers",
  flores: "flowers",
  fleurs: "flowers",
  fiori: "flowers",
  infiorescenza: "flowers",
  frucht: "fruit",
  fruchte: "fruit",
  "fruchte und samen": "fruit",
  samen: "fruit",
  fruit: "fruit",
  fruits: "fruit",
  "fruits and seeds": "fruit",
  "fruit and seed": "fruit",
  frutos: "fruit",
  "frutos e sementes": "fruit",
  "frutos y semillas": "fruit",
  frutti: "fruit",
  "fruits et graines": "fruit",
  verbreitung: "habitat",
  vorkommen: "habitat",
  standort: "habitat",
  habitat: "habitat",
  verbreitungsgebiet: "habitat",
  okologie: "habitat",
  klima: "habitat",
  distribution: "habitat",
  ecology: "habitat",
  range: "habitat",
  "habitat and ecology": "habitat",
  distribuicao: "habitat",
  "habitat e ecologia": "habitat",
  distribucion: "habitat",
  "habitat y ecologia": "habitat",
  repartition: "habitat",
  "habitat et ecologie": "habitat",
  distribuzione: "habitat",
  "habitat ed ecologia": "habitat",
  nutzung: "use",
  verwendung: "use",
  "medizinische verwendung": "use",
  use: "use",
  uses: "use",
  usage: "use",
  "medicinal use": "use",
  "medicinal uses": "use",
  utilizacao: "use",
  uso: "use",
  "uso medicinal": "use",
  utilisation: "use",
  "utilisation medicinale": "use",
  utilizzo: "use",
  "uso medico": "use",
  pflege: "care",
  kultur: "care",
  anbau: "care",
  kultivierung: "care",
  "anbau und pflege": "care",
  cultivation: "care",
  care: "care",
  "cultivation and care": "care",
  cultivo: "care",
  culture: "care",
  coltivazione: "care",
  licht: "care",
  light: "care",
  luz: "care",
  lumiere: "care",
  luce: "care",
  wasser: "care",
  water: "care",
  agua: "care",
  eau: "care",
  acqua: "care",
  boden: "care",
  soil: "care",
  suelo: "care",
  substrat: "care",
  terreno: "care",
  temperatur: "care",
  temperature: "care",
  temperatura: "care",
};

const SKIP = new Set([
  "literatur",
  "literature",
  "references",
  "einzelnachweise",
  "weblinks",
  "external links",
  "see also",
  "siehe auch",
  "gallery",
  "galerie",
  "galeria",
  "bibliographie",
  "bibliografia",
  "liens externes",
  "notes et references",
  "referencias",
  "enlaces externos",
  "collegamenti esterni",
  "altri progetti",
  "voci correlate",
  "ver tambem",
  "ligacoes externas",
  "referencias",
  "notas",
  "systematik",
  "taxonomie",
  "taxonomy",
  "classification",
  "taxonomia",
  "taxonomia",
  "classificazione",
  "etymologie",
  "etymology",
  "etimologia",
  "inhaltsstoffe",
  "chromosomenzahl",
]);

function headingKey(line: string) {
  return line
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss");
}

function isHeadingLine(line: string) {
  if (line.length < 2 || line.length > 64) return false;
  if (/[.!?;:,]$/.test(line)) return false;
  if (/\d/.test(line)) return false;
  return line.split(/\s+/).length <= 7;
}

function clip(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= 1100) return clean;
  const slice = clean.slice(0, 1100);
  const end = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
  return (end > 360 ? slice.slice(0, end + 1) : slice).trim();
}

function sectionsFromExtract(extract: string): Dossier["sections"] {
  const buckets = new Map<SectionId, string[]>();
  let mode: SectionId | "lead" | "skip" = "lead";
  const lead: string[] = [];
  for (const raw of extract.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (isHeadingLine(line)) {
      const key = headingKey(line);
      if (SKIP.has(key)) {
        mode = "skip";
        continue;
      }
      const next = SECTION[key];
      if (next) {
        mode = next;
        if (next === "care" && /^(licht|light|luz|lumiere|luce|wasser|water|agua|eau|acqua|boden|soil|suelo|substrat|terreno|temperatur|temperature|temperatura)$/.test(key)) {
          const list = buckets.get(next) ?? [];
          list.push(line);
          buckets.set(next, list);
        }
        continue;
      }
      mode = "skip";
      continue;
    }
    if (mode === "lead") lead.push(line);
    else if (mode !== "skip") {
      const list = buckets.get(mode) ?? [];
      list.push(line);
      buckets.set(mode, list);
    }
  }
  if (!buckets.has("morphology") && lead.length > 0) buckets.set("morphology", lead);
  const order: SectionId[] = ["morphology", "leaves", "flowers", "fruit", "habitat", "use", "care"];
  return order.flatMap((id) => {
    const text = clip((buckets.get(id) ?? []).join(" "));
    return text.length >= 40 ? [{ id, text }] : [];
  });
}

async function wikiExtract(lang: string, name: string) {
  const url = `https://${lang}.wikipedia.org/w/api.php?${new URLSearchParams({
    action: "query",
    prop: "extracts|pageprops",
    explaintext: "1",
    exsectionformat: "plain",
    redirects: "1",
    titles: name,
    format: "json",
  })}`;
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": UA, "Api-User-Agent": UA },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      query?: { pages?: Record<string, { missing?: string; title?: string; extract?: string; pageprops?: { disambiguation?: string } }> };
    };
    const page = Object.values(data.query?.pages ?? {})[0];
    if (!page || page.missing !== undefined || page.pageprops?.disambiguation !== undefined) return null;
    const extract = page.extract?.trim() ?? "";
    if (extract.length < 40) return null;
    const lead = extract.slice(0, 480);
    if (ANIMAL.test(lead) && !PLANT.test(lead)) return null;
    return extract;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const name = params.get("name")?.replace(/\s+/g, " ").trim() ?? "";
  const requested = params.get("lang") ?? "de";
  const lang = LANGS.has(requested) ? requested : "de";
  if (!NAME.test(name) || name.length > 80) {
    return Response.json({ source: null, sections: [] });
  }
  const key = `${lang}:${name.toLowerCase()}`;
  if (cache.has(key)) {
    const cached = cache.get(key);
    return Response.json(cached ?? { source: null, sections: [] }, {
      headers: { "Cache-Control": "public, max-age=86400" },
    });
  }
  const extract = (await wikiExtract(lang, name)) ?? (lang === "en" ? null : await wikiExtract("en", name));
  const dossier: Dossier | null = extract
    ? { source: "Wikipedia", sections: sectionsFromExtract(extract) }
    : null;
  const stored = dossier && dossier.sections.length > 0 ? dossier : null;
  cache.set(key, stored);
  return Response.json(stored ?? { source: null, sections: [] }, {
    headers: { "Cache-Control": "public, max-age=86400" },
  });
}
