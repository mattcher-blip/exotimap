/**
 * Loads accepted species for a genus from GBIF (via /api/genus-batch)
 * into the live cladogram catalog. Shared by GenusShelf and the overview list.
 */
import {
  attachGenusSpecies,
  genusProgress,
  rememberGenus,
  setGenusRemainder,
  speciesUnder,
  taxaCatalog,
  taxonById,
} from "@/lib/cladogramData";
import { foldTaxonName } from "@/lib/taxonSynonyms";

type ShelfRow = { name: string; usageKey?: number };
type ShelfMemory = {
  ids: string[];
  total: number;
  scanned: number;
  done: boolean;
  pending: ShelfRow[];
};

const memory = new Map<string, ShelfMemory>();
const inflight = new Map<string, Promise<{ ids: string[]; rest: number } | null>>();

/** Still-not-attached shelf rows (drives GenusShelf “more”). */
function unloadedRest(genusId: string, state: ShelfMemory) {
  const curated = speciesUnder(genusId).filter((taxon) => !taxon.shelf).length;
  return Math.max(0, state.total - curated - state.ids.length);
}

/**
 * Cladogram counter badge: species that are not drawn as individual tips
 * (already-hydrated shelf entries + not yet attached). Full overview hydrate
 * must not wipe this badge to 0.
 */
function badgeRest(genusId: string, state: ShelfMemory) {
  const curated = speciesUnder(genusId).filter((taxon) => !taxon.shelf).length;
  const total = state.total > 0 ? state.total : curated + state.ids.length + state.pending.length;
  return Math.max(0, total - curated);
}

async function pullShelf(genusId: string, targetGain = 50) {
  const genus = taxonById(genusId);
  const known = genusProgress(genusId);
  if (!genus) return null;
  let state = memory.get(genusId);
  if (!state) {
    state = { ids: [], total: known?.total ?? 0, scanned: 0, done: false, pending: [] };
    memory.set(genusId, state);
  }
  let gained = 0;
  for (let guard = 0; gained < targetGain && guard < 24; guard += 1) {
    if (state.pending.length === 0) {
      if (state.done) break;
      const response = await fetch(
        `/api/genus-batch?genus=${encodeURIComponent(genus.name)}&offset=${state.scanned}&limit=50`,
      );
      if (!response.ok) break;
      const page = (await response.json()) as {
        total?: number;
        nextOffset?: number;
        end?: boolean;
        species?: ShelfRow[];
      };
      const seen = new Set(speciesUnder(genusId).map((taxon) => taxon.name.toLowerCase()));
      for (const row of state.pending) seen.add(row.name.toLowerCase());
      for (const row of page.species ?? []) {
        const name = row.name.trim();
        if (!name || seen.has(name.toLowerCase())) continue;
        state.pending.push({ name, usageKey: row.usageKey });
        seen.add(name.toLowerCase());
      }
      if (typeof page.total === "number" && page.total > 0) state.total = page.total;
      state.scanned = typeof page.nextOffset === "number" ? page.nextOffset : state.scanned;
      if (page.end || (page.species ?? []).length === 0) state.done = true;
    }
    const take = state.pending.splice(0, targetGain - gained);
    if (take.length === 0) break;
    const ids = attachGenusSpecies(genusId, take, take.length, true);
    state.ids.push(...ids);
    gained += ids.length;
  }
  const rest = unloadedRest(genusId, state);
  rememberGenus(genusId, {
    total: state.total,
    scanned: state.scanned,
    done: state.done && state.pending.length === 0,
  });
  // Badge stays visible/clickable even after a full search hydrate.
  setGenusRemainder(genusId, badgeRest(genusId, state));
  return { ids: [...state.ids], rest };
}

/** Load the next batch of species for a genus (GenusShelf “more”). */
export async function hydrateGenusBatch(genusId: string) {
  const pending = inflight.get(genusId);
  if (pending) return pending;
  const job = pullShelf(genusId, 50).finally(() => inflight.delete(genusId));
  inflight.set(genusId, job);
  return job;
}

/**
 * Keep paging until every accepted species of the genus is attached.
 * Used by the overview search so “Plinia” lists the full GBIF set.
 */
export async function hydrateGenusFully(genusId: string) {
  let guard = 0;
  let last: { ids: string[]; rest: number } | null = null;
  while (guard < 80) {
    guard += 1;
    const batch = await hydrateGenusBatch(genusId);
    if (!batch) return last;
    last = batch;
    if (batch.rest <= 0) break;
  }
  return last;
}

export function genusHydrateRest(genusId: string) {
  const state = memory.get(genusId);
  if (!state) return genusProgress(genusId)?.total ?? 0;
  return unloadedRest(genusId, state);
}

/** Cladogram counter value after hydrates (shelf + pending). */
export function genusBadgeRest(genusId: string) {
  const state = memory.get(genusId);
  if (!state) {
    const known = genusProgress(genusId);
    if (!known) return 0;
    const curated = speciesUnder(genusId).filter((taxon) => !taxon.shelf).length;
    return Math.max(0, known.total - curated);
  }
  return badgeRest(genusId, state);
}

export function genusHydrateIds(genusId: string) {
  return memory.get(genusId)?.ids ?? [];
}

/** Genera whose folded name matches the search needle (exact, prefix, or needle starts with genus). */
export function generaMatchingNeedle(needle: string) {
  const folded = foldTaxonName(needle);
  if (folded.length < 2) return [] as string[];
  const ids: string[] = [];
  for (const taxon of taxaCatalog()) {
    if (taxon.rank !== "genus" || taxon.remainder) continue;
    const name = foldTaxonName(taxon.name);
    if (name === folded || name.startsWith(folded) || folded.startsWith(name)) {
      ids.push(taxon.id);
    }
  }
  return ids;
}
