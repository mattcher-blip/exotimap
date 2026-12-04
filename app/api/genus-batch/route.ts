export const maxDuration = 20;

const BACKBONE = "d7dddbf4-2cf0-4f39-9b2a-bb099caae36c";
const UA = "Exotimap/0.1 (cladogram genus batch; https://www.exotimap.com)";

type GbifTaxon = {
  key?: number;
  usageKey?: number;
  canonicalName?: string;
  rank?: string;
  taxonomicStatus?: string;
  status?: string;
  kingdom?: string;
  kingdomKey?: number;
  matchType?: string;
};

type CountRow = { name: string; usageKey: number; total: number };
type PageRow = {
  name: string;
  usageKey: number;
  total: number;
  nextOffset: number;
  end: boolean;
  species: { name: string; usageKey: number }[];
};

const counts = new Map<string, CountRow | null>();
const pages = new Map<string, PageRow>();

async function readJson<T>(url: string, timeout = 8000): Promise<T | null> {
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

function accepted(row: GbifTaxon) {
  const status = row.taxonomicStatus ?? row.status;
  return !status || status === "ACCEPTED";
}

function genusNames(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter((item) => /^[A-Z][a-z-]{1,40}$/.test(item))
    .slice(0, 48);
}

function speciesName(row: GbifTaxon, genus: string) {
  const name = row.canonicalName?.trim() ?? "";
  if (row.rank && row.rank !== "SPECIES") return "";
  const match = name.match(/^([A-Z][a-z-]+) ([a-z][a-z-]{2,})$/);
  if (!match || match[1]?.toLowerCase() !== genus.toLowerCase()) return "";
  return name;
}

async function matchGenus(name: string) {
  const data = await readJson<{ usageKey?: number; rank?: string; status?: string; matchType?: string; kingdom?: string; kingdomKey?: number }>(
    `https://api.gbif.org/v1/species/match?datasetKey=${BACKBONE}&kingdom=Plantae&rank=GENUS&strict=true&name=${encodeURIComponent(name)}`,
  );
  const usageKey = data?.usageKey;
  const plant = data?.kingdom === "Plantae" || data?.kingdomKey === 6;
  if (!usageKey || data.rank !== "GENUS" || data.status !== "ACCEPTED" || !plant) return null;
  if (data.matchType && data.matchType !== "EXACT") return null;
  return usageKey;
}

async function speciesTotal(usageKey: number) {
  const data = await readJson<{ count?: number }>(
    `https://api.gbif.org/v1/species/search?datasetKey=${BACKBONE}&highertaxonKey=${usageKey}&rank=SPECIES&status=ACCEPTED&kingdomKey=6&limit=0`,
  );
  return typeof data?.count === "number" ? data.count : 0;
}

async function countGenus(name: string): Promise<CountRow | null> {
  const key = name.toLowerCase();
  const cached = counts.get(key);
  if (cached !== undefined) return cached;
  const usageKey = await matchGenus(name);
  if (!usageKey) {
    counts.set(key, null);
    return null;
  }
  const total = await speciesTotal(usageKey);
  const row = total > 0 ? { name, usageKey, total } : null;
  counts.set(key, row);
  return row;
}

async function pageGenus(name: string, offset: number, limit: number): Promise<PageRow | null> {
  const safeOffset = Math.max(0, Math.min(20000, offset));
  const safeLimit = Math.max(1, Math.min(50, limit));
  const cacheKey = `${name.toLowerCase()}:${safeOffset}:${safeLimit}`;
  const cached = pages.get(cacheKey);
  if (cached) return cached;
  const counted = await countGenus(name);
  if (!counted) return null;
  const data = await readJson<{ endOfRecords?: boolean; results?: GbifTaxon[]; offset?: number }>(
    `https://api.gbif.org/v1/species/${counted.usageKey}/children?rank=SPECIES&status=ACCEPTED&limit=${safeLimit}&offset=${safeOffset}`,
  );
  const raw = data?.results ?? [];
  const species = raw.filter(accepted).flatMap((row) => {
    const scientific = speciesName(row, name);
    const usageKey = row.usageKey ?? row.key;
    return scientific && usageKey ? [{ name: scientific, usageKey }] : [];
  });
  const row: PageRow = {
    name,
    usageKey: counted.usageKey,
    total: counted.total,
    nextOffset: safeOffset + raw.length,
    end: Boolean(data?.endOfRecords) || raw.length === 0,
    species,
  };
  pages.set(cacheKey, row);
  return row;
}

async function pool<T, R>(items: T[], size: number, task: (item: T) => Promise<R>) {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await task(items[index] as T);
    }
  }
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, () => worker()));
  return results;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const genus = url.searchParams.get("genus")?.trim() ?? "";
  if (/^[A-Z][a-z-]{1,40}$/.test(genus)) {
    const offset = Number(url.searchParams.get("offset") ?? "0");
    const limit = Number(url.searchParams.get("limit") ?? "50");
    const page = await pageGenus(genus, Number.isFinite(offset) ? offset : 0, Number.isFinite(limit) ? limit : 50);
    return Response.json(page ?? { name: genus, total: 0, nextOffset: 0, end: true, species: [] }, {
      headers: { "Cache-Control": page ? "public, max-age=86400" : "private, max-age=60" },
    });
  }
  const names = genusNames(url.searchParams.get("names") ?? "");
  const genera = (await pool(names, 6, countGenus)).filter((row): row is CountRow => Boolean(row));
  return Response.json(
    { genera },
    { headers: { "Cache-Control": genera.length ? "public, max-age=86400" : "private, max-age=60" } },
  );
}
