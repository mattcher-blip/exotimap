export const maxDuration = 40;

const BACKBONE = "d7dddbf4-2cf0-4f39-9b2a-bb099caae36c";
const UA = "Exotimap/0.1 (cladogram family crown; https://www.exotimap.com)";
const MAX_GENERA = 28;
const SPECIES_PER_GENUS = 6;

type GbifTaxon = {
  key?: number;
  usageKey?: number;
  canonicalName?: string;
  rank?: string;
  taxonomicStatus?: string;
  status?: string;
  kingdom?: string;
  kingdomKey?: number;
  parentKey?: number;
  numDescendants?: number;
  matchType?: string;
};

type CrownNode = {
  name: string;
  rank: "subfamily" | "clade" | "genus" | "species";
  parent: string;
  usageKey?: number;
};

const cache = new Map<string, CrownNode[]>();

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

async function childrenOf(key: number, rank?: string) {
  const rows: GbifTaxon[] = [];
  let offset = 0;
  for (let page = 0; page < 3; page += 1) {
    const rankQuery = rank ? `&rank=${rank}` : "";
    const data = await readJson<{ endOfRecords?: boolean; results?: GbifTaxon[] }>(
      `https://api.gbif.org/v1/species/${key}/children?status=ACCEPTED${rankQuery}&limit=300&offset=${offset}`,
    );
    const batch = (data?.results ?? []).filter(accepted);
    rows.push(...batch);
    offset += data?.results?.length ?? 0;
    if (!data?.results?.length || data.endOfRecords) break;
  }
  return rows;
}

function genusName(row: GbifTaxon) {
  const name = row.canonicalName?.trim() ?? "";
  return /^[A-Z][a-z-]{1,40}$/.test(name) ? name : "";
}

function speciesName(row: GbifTaxon, genus: string) {
  const name = row.canonicalName?.trim() ?? "";
  if (row.rank !== "SPECIES") return "";
  const match = name.match(/^([A-Z][a-z-]+) ([a-z][a-z-]{2,})$/);
  if (!match || match[1]?.toLowerCase() !== genus.toLowerCase()) return "";
  return name;
}

async function speciesOf(genus: GbifTaxon) {
  const name = genusName(genus);
  const key = genus.usageKey ?? genus.key;
  if (!name || !key) return [];
  const data = await readJson<{ results?: GbifTaxon[] }>(
    `https://api.gbif.org/v1/species/${key}/children?rank=SPECIES&status=ACCEPTED&limit=${SPECIES_PER_GENUS}`,
    6000,
  );
  const nodes: CrownNode[] = [];
  for (const row of data?.results ?? []) {
    const scientific = speciesName(row, name);
    const usageKey = row.usageKey ?? row.key;
    if (!scientific || !usageKey) continue;
    nodes.push({ name: scientific, rank: "species", parent: name, usageKey });
  }
  return nodes;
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

function preferNames(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter((item) => /^[A-Z][a-z-]{1,40}$/.test(item))
    .slice(0, 12);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const family = url.searchParams.get("family")?.trim() ?? "";
  if (!/^[A-Z][A-Za-z-]{2,40}$/.test(family)) return Response.json({ nodes: [] });
  const prefer = preferNames(url.searchParams.get("prefer") ?? "");
  const cacheKey = `v2|${family.toLowerCase()}|${prefer.map((item) => item.toLowerCase()).sort().join(",")}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return Response.json({ nodes: cached }, { headers: { "Cache-Control": "public, max-age=86400" } });
  }
  const matched = await readJson<GbifTaxon>(
    `https://api.gbif.org/v1/species/match?name=${encodeURIComponent(family)}&kingdom=Plantae&kingdomKey=6&rank=FAMILY&verbose=false`,
  );
  const familyKey = matched?.usageKey ?? matched?.key;
  const familyName = matched?.canonicalName?.trim() ?? "";
  if (
    !familyKey ||
    !familyName ||
    familyName.toLowerCase() !== family.toLowerCase() ||
    matched?.rank !== "FAMILY" ||
    (matched.matchType && matched.matchType !== "EXACT") ||
    (matched.kingdom && matched.kingdom !== "Plantae")
  ) {
    cache.set(cacheKey, []);
    return Response.json({ nodes: [] }, { headers: { "Cache-Control": "private, max-age=120" } });
  }
  const direct = await childrenOf(familyKey);
  const groups = direct.filter((row) => row.rank === "SUBFAMILY" || row.rank === "TRIBE" || row.rank === "SUBTRIBE");
  let genera = direct.filter((row) => genusName(row));
  const nodes: CrownNode[] = [];
  const rankedGroups = [...groups].sort((a, b) => (b.numDescendants ?? 0) - (a.numDescendants ?? 0)).slice(0, 8);
  for (const group of rankedGroups) {
    const name = group.canonicalName?.trim() ?? "";
    const groupKey = group.usageKey ?? group.key;
    if (!name || !groupKey) continue;
    nodes.push({
      name,
      rank: group.rank === "SUBFAMILY" ? "subfamily" : "clade",
      parent: familyName,
      usageKey: groupKey,
    });
    const nested = await childrenOf(groupKey, "GENUS");
    for (const genus of nested) {
      if (!genusName(genus)) continue;
      genera.push({ ...genus, parentKey: groupKey });
    }
  }
  const groupByKey = new Map<number, string>();
  for (const group of groups) {
    const groupKey = group.usageKey ?? group.key;
    if (!groupKey || !group.canonicalName) continue;
    const named = nodes.find((node) => node.usageKey === groupKey);
    if (named) groupByKey.set(groupKey, named.name);
  }
  const wanted = new Set(prefer.map((item) => item.toLowerCase()));
  const picked = genera
    .filter((row) => genusName(row))
    .sort((a, b) => {
      const aPrefer = wanted.has(genusName(a).toLowerCase()) ? 1 : 0;
      const bPrefer = wanted.has(genusName(b).toLowerCase()) ? 1 : 0;
      return bPrefer - aPrefer || (b.numDescendants ?? 0) - (a.numDescendants ?? 0);
    })
    .filter((row, index, list) => list.findIndex((item) => genusName(item).toLowerCase() === genusName(row).toLowerCase()) === index)
    .slice(0, MAX_GENERA);
  for (const genus of picked) {
    const name = genusName(genus);
    const usageKey = genus.usageKey ?? genus.key;
    if (!name || !usageKey) continue;
    const parent = (genus.parentKey && groupByKey.get(genus.parentKey)) || familyName;
    nodes.push({ name, rank: "genus", parent, usageKey });
  }
  const species = (await pool(picked, 6, speciesOf)).flat();
  const seenSpecies = new Set<string>();
  for (const node of species) {
    const key = node.name.toLowerCase();
    if (seenSpecies.has(key)) continue;
    seenSpecies.add(key);
    nodes.push(node);
  }
  cache.set(cacheKey, nodes);
  return Response.json(
    { nodes },
    { headers: { "Cache-Control": nodes.length ? "public, max-age=86400" : "private, max-age=120" } },
  );
}
