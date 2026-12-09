/**
 * Advanced Fruit Memory mode: kinship / cladogram quiz rounds.
 */
import {
  TAXA,
  commonName,
  taxonById,
  type TaxonRecord,
  type UiLang,
} from "@/lib/cladogramData";
import {
  fruitMemoryPool,
  type MemoryFruit,
} from "@/lib/fruitMemoryPool";

export type KinshipKind = "closer" | "sameGenus" | "sameFamily";

export type KinshipOption = {
  fruit: MemoryFruit;
  /** Highlight in mini cladogram after answer. */
  role: "correct" | "distractor";
};

export type KinshipSpotlightNode = {
  id: string;
  name: string;
  rank: string;
  highlight: "anchor" | "correct" | "distractor" | "ancestor" | "plain";
};

export type KinshipQuestion = {
  id: string;
  kind: KinshipKind;
  anchor: MemoryFruit;
  options: KinshipOption[];
  correctId: string;
  /** Shared ancestor name (genus/family/clade) for the explanation. */
  sharedAncestor: string;
  /** Compact lineage nodes for the mini cladogram. */
  spotlight: KinshipSpotlightNode[];
};

export const KINSHIP_ROUND_SIZE = 6;

function shuffle<T>(items: T[]) {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function parentChain(id: string): TaxonRecord[] {
  const chain: TaxonRecord[] = [];
  const seen = new Set<string>();
  let current = taxonById(id);
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    chain.push(current);
    current = current.parentId ? taxonById(current.parentId) : undefined;
  }
  return chain;
}

function ancestorIds(id: string) {
  return new Set(parentChain(id).map((node) => node.id));
}

/** Lower = closer (species of same genus share a nearer LCA than different families). */
function lcaDepth(aId: string, bId: string) {
  const a = ancestorIds(aId);
  const bChain = parentChain(bId);
  for (let i = 0; i < bChain.length; i += 1) {
    if (a.has(bChain[i].id)) return i;
  }
  return 999;
}

function genusOf(fruit: MemoryFruit) {
  return fruit.scientificName.trim().split(/\s+/)[0] ?? "";
}

function fruitRecord(fruit: MemoryFruit) {
  return taxonById(fruit.id) ?? TAXA.find((row) => row.name === fruit.scientificName);
}

function buildSpotlight(
  anchor: MemoryFruit,
  correct: MemoryFruit,
  distractors: MemoryFruit[],
): { sharedAncestor: string; spotlight: KinshipSpotlightNode[] } {
  const aChain = parentChain(anchor.id).reverse();
  const cChain = parentChain(correct.id).reverse();
  let shared = aChain[0];
  const cIds = new Set(cChain.map((n) => n.id));
  for (const node of aChain) {
    if (cIds.has(node.id)) shared = node;
  }
  const nodes: KinshipSpotlightNode[] = [];
  const push = (node: TaxonRecord, highlight: KinshipSpotlightNode["highlight"]) => {
    if (nodes.some((row) => row.id === node.id)) return;
    nodes.push({
      id: node.id,
      name: node.name,
      rank: node.rank,
      highlight,
    });
  };
  // Path from shared ancestor toward tips (compact: ancestor + genera + species).
  push(shared, "ancestor");
  for (const fruit of [anchor, correct, ...distractors]) {
    const record = fruitRecord(fruit);
    if (!record) continue;
    const chain = parentChain(record.id);
    const genus = chain.find((node) => node.rank === "genus");
    const family = chain.find((node) => node.rank === "family");
    if (family && family.id !== shared.id) push(family, "plain");
    if (genus) push(genus, "plain");
    push(record, fruit.id === anchor.id ? "anchor" : fruit.id === correct.id ? "correct" : "distractor");
  }
  return { sharedAncestor: shared.name, spotlight: nodes.slice(0, 10) };
}

function pickDistractors(pool: MemoryFruit[], exclude: Set<string>, want: number, filter: (fruit: MemoryFruit) => boolean) {
  return shuffle(pool.filter((fruit) => !exclude.has(fruit.id) && filter(fruit))).slice(0, want);
}

function makeCloserQuestion(pool: MemoryFruit[]): KinshipQuestion | null {
  const withSibling = shuffle(pool).find((anchor) => {
    const g = genusOf(anchor);
    return pool.some((other) => other.id !== anchor.id && genusOf(other) === g);
  });
  if (!withSibling) return null;
  const anchor = withSibling;
  const sameGenus = pool.filter((fruit) => fruit.id !== anchor.id && genusOf(fruit) === genusOf(anchor));
  const correct = shuffle(sameGenus)[0];
  if (!correct) return null;
  const exclude = new Set([anchor.id, correct.id]);
  const far = pickDistractors(pool, exclude, 3, (fruit) => genusOf(fruit) !== genusOf(anchor));
  if (far.length < 2) return null;
  const options = shuffle([
    { fruit: correct, role: "correct" as const },
    ...far.slice(0, 3).map((fruit) => ({ fruit, role: "distractor" as const })),
  ]).slice(0, 4);
  const { sharedAncestor, spotlight } = buildSpotlight(
    anchor,
    correct,
    options.filter((row) => row.role === "distractor").map((row) => row.fruit),
  );
  return {
    id: `closer-${anchor.id}-${correct.id}`,
    kind: "closer",
    anchor,
    options,
    correctId: correct.id,
    sharedAncestor,
    spotlight,
  };
}

function makeSameGenusQuestion(pool: MemoryFruit[]): KinshipQuestion | null {
  const groups = new Map<string, MemoryFruit[]>();
  for (const fruit of pool) {
    const g = genusOf(fruit);
    const list = groups.get(g) ?? [];
    list.push(fruit);
    groups.set(g, list);
  }
  const candidates = [...groups.entries()].filter(([, list]) => list.length >= 2);
  if (candidates.length === 0) return null;
  const [, list] = shuffle(candidates)[0];
  const [anchor, correct] = shuffle(list);
  const exclude = new Set([anchor.id, correct.id]);
  const far = pickDistractors(pool, exclude, 3, (fruit) => genusOf(fruit) !== genusOf(anchor));
  if (far.length < 2) return null;
  const options = shuffle([
    { fruit: correct, role: "correct" as const },
    ...far.slice(0, 3).map((fruit) => ({ fruit, role: "distractor" as const })),
  ]).slice(0, 4);
  const { sharedAncestor, spotlight } = buildSpotlight(
    anchor,
    correct,
    options.filter((row) => row.role === "distractor").map((row) => row.fruit),
  );
  return {
    id: `genus-${anchor.id}-${correct.id}`,
    kind: "sameGenus",
    anchor,
    options,
    correctId: correct.id,
    sharedAncestor: sharedAncestor || genusOf(anchor),
    spotlight,
  };
}

function makeSameFamilyQuestion(pool: MemoryFruit[]): KinshipQuestion | null {
  const withFamily = pool.filter((fruit) => fruit.family);
  if (withFamily.length < 4) return null;
  const byFamily = new Map<string, MemoryFruit[]>();
  for (const fruit of withFamily) {
    const list = byFamily.get(fruit.family) ?? [];
    list.push(fruit);
    byFamily.set(fruit.family, list);
  }
  const rich = [...byFamily.entries()].filter(([, list]) => list.length >= 2);
  if (rich.length === 0) return null;
  const [familyName, list] = shuffle(rich)[0];
  const [anchor, correct] = shuffle(list);
  const exclude = new Set([anchor.id, correct.id]);
  // Prefer same-family but different genus as harder distractors, else other families.
  let distractors = pickDistractors(
    pool,
    exclude,
    3,
    (fruit) => fruit.family === familyName && genusOf(fruit) !== genusOf(anchor),
  );
  if (distractors.length < 2) {
    distractors = pickDistractors(pool, exclude, 3, (fruit) => fruit.family !== familyName);
  }
  if (distractors.length < 2) return null;
  // For same-family quiz the "correct" answer should be same family; if distractors are also same family (different genus), pick closest by LCA.
  const scored = shuffle([correct, ...distractors]).map((fruit) => ({
    fruit,
    depth: lcaDepth(anchor.id, fruit.id),
  }));
  scored.sort((a, b) => a.depth - b.depth);
  const best = scored[0]?.fruit;
  if (!best) return null;
  const options = shuffle(
    scored.slice(0, 4).map((row) => ({
      fruit: row.fruit,
      role: (row.fruit.id === best.id ? "correct" : "distractor") as "correct" | "distractor",
    })),
  );
  const { sharedAncestor, spotlight } = buildSpotlight(
    anchor,
    best,
    options.filter((row) => row.role === "distractor").map((row) => row.fruit),
  );
  return {
    id: `family-${anchor.id}-${best.id}`,
    kind: "sameFamily",
    anchor,
    options,
    correctId: best.id,
    sharedAncestor: sharedAncestor || familyName,
    spotlight,
  };
}

export function buildKinshipRound(size = KINSHIP_ROUND_SIZE): KinshipQuestion[] {
  const pool = fruitMemoryPool();
  if (pool.length < 6) return [];
  const makers = [makeCloserQuestion, makeSameGenusQuestion, makeSameFamilyQuestion];
  const questions: KinshipQuestion[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (questions.length < size && guard < size * 12) {
    guard += 1;
    const make = makers[guard % makers.length];
    const question = make(pool);
    if (!question || seen.has(question.id)) continue;
    seen.add(question.id);
    questions.push(question);
  }
  return questions;
}

export function kinshipOptionLabel(fruit: MemoryFruit, locale: UiLang) {
  return commonName({ name: fruit.scientificName, commonNames: fruit.commonNames }, locale);
}
