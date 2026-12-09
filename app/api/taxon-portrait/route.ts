export const maxDuration = 20;

const UA = "Exotimap/0.1 (cladogram plant portraits; https://www.exotimap.com)";
const NAME = /^[A-Z][A-Za-z.'’-]+(?: [a-zA-Z][A-Za-z.'’-]+){0,2}$/;
const PLANT = /plant|flower|tree|shrub|genus|species|family|myrtle|fruit|leaf|herb|pflanze|baum|strauch|gattung|art\b|famille|género|gênero|genere|flora/i;
const ANIMAL = /\b(bird|mammal|insect|fish|beetle|moth|spider|wasp|reptile|amphibian|vogel|säugetier|insekt)\b/i;
const SKIP =
  /map|locator|distribution|icon|logo|flag|skeleton|diagram|chart|graph|cladogram|red pencil|ambox|coat of arms|bark|trunk|stamm|rinde|holz|(?:^|[^a-z0-9])wood(?:[^a-z0-9]|$)|canopy|habit(?:us)?|(?:^|[^a-z0-9])(?:tree|trees|baum)(?:[^a-z0-9]|$)/i;

type Source = "Wikipedia" | "GBIF";

type Portrait = { url: string; source: Source; images: { url: string; source: Source }[] };
const cache = new Map<string, { at: number; value: Portrait | null }>();
const HIT_MS = 86_400_000;
const MISS_MS = 120_000;

function readCache(key: string) {
  const row = cache.get(key);
  if (!row) return undefined;
  if (Date.now() - row.at > (row.value ? HIT_MS : MISS_MS)) {
    cache.delete(key);
    return undefined;
  }
  return row.value;
}

function httpsUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const full = value.startsWith("//") ? `https:${value}` : value;
  if (!full.startsWith("https://")) return null;
  if (SKIP.test(decodeURIComponent(full))) return null;
  return full;
}

async function readJson(url: string, timeout = 4500) {
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": UA, "Api-User-Agent": UA },
      signal: AbortSignal.timeout(timeout),
    });
    if (!response.ok) return null;
    return (await response.json()) as unknown;
  } catch {
    return null;
  }
}

async function wikiThumb(name: string) {
  const title = encodeURIComponent(name.trim().replace(/ /g, "_"));
  const data = await readJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`);
  if (!data || typeof data !== "object") return null;
  const page = data as {
    type?: string;
    title?: string;
    description?: string;
    extract?: string;
    thumbnail?: { source?: string };
    originalimage?: { source?: string };
  };
  if (page.type === "disambiguation") return null;
  const text = `${page.description ?? ""} ${page.extract ?? ""}`.slice(0, 480);
  if (ANIMAL.test(text) && !PLANT.test(text)) return null;
  const titleMatches = (page.title ?? "").toLowerCase() === name.toLowerCase();
  if (!titleMatches && !PLANT.test(text)) return null;
  return httpsUrl(page.thumbnail?.source) ?? httpsUrl(page.originalimage?.source);
}

function stillImages(rows: { type?: string; identifier?: string }[] | undefined) {
  const urls: string[] = [];
  for (const item of rows ?? []) {
    if (item.type && item.type !== "StillImage") continue;
    const url = httpsUrl(item.identifier);
    if (!url || urls.includes(url)) continue;
    urls.push(url);
    if (urls.length >= 4) break;
  }
  return urls;
}

async function gbifImages(name: string) {
  const matched = await readJson(
    `https://api.gbif.org/v1/species/match?name=${encodeURIComponent(name)}&kingdom=Plantae&kingdomKey=6&verbose=false`,
  );
  if (!matched || typeof matched !== "object") return [];
  const hit = matched as { usageKey?: number; matchType?: string; kingdom?: string };
  if (hit.matchType !== "EXACT" || hit.kingdom !== "Plantae" || !hit.usageKey) return [];
  const media = await readJson(`https://api.gbif.org/v1/species/${hit.usageKey}/media?limit=12`);
  const fromSpecies = stillImages(
    media && typeof media === "object" ? (media as { results?: { type?: string; identifier?: string }[] }).results : undefined,
  );
  if (fromSpecies.length > 0) return fromSpecies;
  const occurrences = await readJson(
    `https://api.gbif.org/v1/occurrence/search?taxonKey=${hit.usageKey}&mediaType=StillImage&limit=5`,
    7000,
  );
  const rows =
    occurrences && typeof occurrences === "object"
      ? (occurrences as { results?: { media?: { type?: string; identifier?: string }[] }[] }).results
      : undefined;
  return stillImages(rows?.flatMap((row) => row.media ?? []));
}

export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get("name")?.replace(/\s+/g, " ").trim() ?? "";
  if (!NAME.test(name) || name.length > 80) {
    return Response.json({ url: null, source: null });
  }
  const key = name.toLowerCase();
  const cached = readCache(key);
  if (cached !== undefined) {
    return Response.json(cached ?? { url: null, source: null }, {
      headers: { "Cache-Control": cached ? "public, max-age=86400" : "public, max-age=120" },
    });
  }
  const [wiki, extras] = await Promise.all([wikiThumb(name), gbifImages(name)]);
  const images: { url: string; source: Source }[] = [];
  if (wiki) images.push({ url: wiki, source: "Wikipedia" });
  for (const url of extras) {
    if (images.some((image) => image.url === url)) continue;
    images.push({ url, source: "GBIF" });
    if (images.length >= 4) break;
  }
  const portrait = images[0] ? { url: images[0].url, source: images[0].source, images } : null;
  cache.set(key, { at: Date.now(), value: portrait });
  return Response.json(portrait ?? { url: null, source: null }, {
    headers: { "Cache-Control": portrait ? "public, max-age=86400" : "public, max-age=120" },
  });
}
