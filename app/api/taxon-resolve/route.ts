import { binomialPrefix } from "@/lib/taxonResolve";

export const maxDuration = 20;

const BACKBONE = "d7dddbf4-2cf0-4f39-9b2a-bb099caae36c";
const UA = "Exotimap/0.1 (cladogram taxon resolve; https://www.exotimap.com)";

type GbifTaxon = {
  key?: number;
  usageKey?: number;
  canonicalName?: string;
  scientificName?: string;
  rank?: string;
  status?: string;
  taxonomicStatus?: string;
  kingdom?: string;
  kingdomKey?: number;
  family?: string;
  genus?: string;
  matchType?: string;
};

export type ResolvedHit = {
  name: string;
  authorship?: string;
  family: string;
  genus: string;
  usageKey: number;
  parents?: { name: string; rank: string }[];
  vernaculars?: { lang: string; name: string }[];
};

const cache = new Map<string, ResolvedHit[]>();

async function readJson<T>(url: string, timeout = 5000): Promise<T | null> {
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": UA },
      signal: AbortSignal.timeout(timeout),
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function plantSpecies(row: GbifTaxon, genus: string) {
  const status = row.taxonomicStatus ?? row.status;
  const name = row.canonicalName?.trim() ?? "";
  const key = row.key ?? row.usageKey;
  if (!name || !row.family || !row.genus || !key) return null;
  if (row.rank !== "SPECIES" || status !== "ACCEPTED") return null;
  if (row.kingdom && row.kingdom !== "Plantae") return null;
  if (row.kingdomKey != null && row.kingdomKey !== 6) return null;
  if (row.genus.toLowerCase() !== genus.toLowerCase()) return null;
  const authorship = authorshipOf(row.scientificName, name);
  return { name, authorship, family: row.family, genus: row.genus, usageKey: key };
}

function authorshipOf(scientific: string | undefined, canonical: string) {
  if (!scientific?.toLowerCase().startsWith(canonical.toLowerCase())) return undefined;
  const rest = scientific.slice(canonical.length).trim();
  return rest || undefined;
}

async function parentsOf(usageKey: number) {
  const data = await readJson<GbifTaxon[]>(`https://api.gbif.org/v1/species/${usageKey}/parents`);
  return (data ?? [])
    .map((row) => ({
      name: row.canonicalName?.trim() || row.scientificName?.trim() || "",
      rank: row.rank ?? "",
    }))
    .filter((row) => row.name);
}

async function vernacularsOf(usageKey: number) {
  const data = await readJson<{ results?: { vernacularName?: string; language?: string }[] }>(
    `https://api.gbif.org/v1/species/${usageKey}/vernacularNames?limit=30`,
  );
  const rows: { lang: string; name: string }[] = [];
  for (const row of data?.results ?? []) {
    const name = row.vernacularName?.trim() ?? "";
    const lang = row.language?.trim() ?? "";
    if (!name || !lang) continue;
    rows.push({ lang, name });
  }
  return rows;
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.replace(/\s+/g, " ").trim() ?? "";
  const parsed = query.length > 80 ? null : binomialPrefix(query);
  if (!parsed) return Response.json({ hits: [] });
  const detail = new URL(request.url).searchParams.get("detail") === "1";
  const key = `${detail ? "d" : "s"}:${parsed.prefix.toLowerCase()}`;
  const cached = cache.get(key);
  if (cached) {
    return Response.json(
      { hits: cached },
      { headers: { "Cache-Control": cached.length ? "public, max-age=86400" : "private, max-age=60" } },
    );
  }
  const data = await readJson<{ results?: GbifTaxon[] }>(
    `https://api.gbif.org/v1/species/search?datasetKey=${BACKBONE}&q=${encodeURIComponent(parsed.prefix)}&rank=SPECIES&status=ACCEPTED&kingdomKey=6&limit=20`,
  );
  const needle = parsed.prefix.toLowerCase();
  const hits: ResolvedHit[] = [];
  const seen = new Set<string>();
  for (const row of data?.results ?? []) {
    const species = plantSpecies(row, parsed.genus);
    if (!species || seen.has(species.name.toLowerCase())) continue;
    if (!species.name.toLowerCase().startsWith(needle)) continue;
    seen.add(species.name.toLowerCase());
    hits.push(species);
    if (hits.length >= 6) break;
  }
  const exact = hits.find((hit) => hit.name.toLowerCase() === needle);
  if (detail && exact) {
    const [parents, vernaculars] = await Promise.all([parentsOf(exact.usageKey), vernacularsOf(exact.usageKey)]);
    exact.parents = parents;
    exact.vernaculars = vernaculars;
  }
  cache.set(key, hits);
  return Response.json(
    { hits },
    { headers: { "Cache-Control": hits.length ? "public, max-age=86400" : "private, max-age=60" } },
  );
}
