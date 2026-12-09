/**
 * Persistent Fruit Memory rank / XP progress (localStorage).
 */
import type { MemoryDifficulty } from "@/lib/fruitMemoryPool";
import type { Locale } from "@/lib/i18n";

export type MemoryRankId =
  | "gardener"
  | "seedling"
  | "scout"
  | "explorer"
  | "connoisseur"
  | "master"
  | "king";

export type MemoryRank = {
  id: MemoryRankId;
  /** XP threshold to reach this rank (inclusive). */
  xp: number;
};

export const MEMORY_RANKS: MemoryRank[] = [
  { id: "gardener", xp: 0 },
  { id: "seedling", xp: 80 },
  { id: "scout", xp: 200 },
  { id: "explorer", xp: 400 },
  { id: "connoisseur", xp: 700 },
  { id: "master", xp: 1100 },
  { id: "king", xp: 1600 },
];

export type MemoryProgressState = {
  xp: number;
  rounds: number;
  bestSeconds: number | null;
  bestMoves: number | null;
};

const STORAGE_KEY = "exotimap-memory-progress-v1";

export const EMPTY_MEMORY_PROGRESS: MemoryProgressState = {
  xp: 0,
  rounds: 0,
  bestSeconds: null,
  bestMoves: null,
};

export function rankForXp(xp: number): MemoryRank {
  let current = MEMORY_RANKS[0];
  for (const rank of MEMORY_RANKS) {
    if (xp >= rank.xp) current = rank;
  }
  return current;
}

export function nextRankAfter(xp: number): MemoryRank | null {
  const current = rankForXp(xp);
  const index = MEMORY_RANKS.findIndex((rank) => rank.id === current.id);
  return MEMORY_RANKS[index + 1] ?? null;
}

/** 0–1 progress within the current rank toward the next. */
export function rankProgress(xp: number) {
  const current = rankForXp(xp);
  const next = nextRankAfter(xp);
  if (!next) return 1;
  const span = next.xp - current.xp;
  if (span <= 0) return 1;
  return Math.min(1, Math.max(0, (xp - current.xp) / span));
}

export function rankLabel(id: MemoryRankId, locale: Locale): string {
  const labels: Record<Locale, Record<MemoryRankId, string>> = {
    de: {
      gardener: "Gärtner",
      seedling: "Setzlings-Hüter",
      scout: "Frucht-Späher",
      explorer: "Botanik-Entdecker",
      connoisseur: "Exoten-Kenner",
      master: "Garten-Meister",
      king: "Pflanzenkönig",
    },
    en: {
      gardener: "Gardener",
      seedling: "Seedling Keeper",
      scout: "Fruit Scout",
      explorer: "Botany Explorer",
      connoisseur: "Exotic Connoisseur",
      master: "Garden Master",
      king: "Plant King",
    },
    es: {
      gardener: "Jardinero",
      seedling: "Guardián de plantones",
      scout: "Explorador de frutos",
      explorer: "Explorador botánico",
      connoisseur: "Conocedor de exóticos",
      master: "Maestro del jardín",
      king: "Rey de las plantas",
    },
    fr: {
      gardener: "Jardinier",
      seedling: "Gardien de semis",
      scout: "Éclaireur des fruits",
      explorer: "Explorateur botanique",
      connoisseur: "Connaisseur d’exotiques",
      master: "Maître du jardin",
      king: "Roi des plantes",
    },
    it: {
      gardener: "Giardiniere",
      seedling: "Custode delle piantine",
      scout: "Esploratore di frutti",
      explorer: "Esploratore botanico",
      connoisseur: "Conoscitore di esotiche",
      master: "Maestro del giardino",
      king: "Re delle piante",
    },
    pt: {
      gardener: "Jardineiro",
      seedling: "Guardião de mudas",
      scout: "Explorador de frutos",
      explorer: "Explorador botânico",
      connoisseur: "Conhecedor de exóticas",
      master: "Mestre do jardim",
      king: "Rei das plantas",
    },
  };
  return labels[locale]?.[id] ?? labels.de[id];
}

export function scoreMemoryRound(opts: {
  pairs: number;
  moves: number;
  seconds: number;
  difficulty: MemoryDifficulty;
}) {
  const { pairs, moves, seconds, difficulty } = opts;
  const safePairs = Math.max(1, pairs);
  const pairPoints = safePairs * 14;
  const idealMoves = safePairs;
  const moveSlack = Math.max(0, idealMoves * 2 + 2 - moves);
  const movePoints = moveSlack * 4;
  const timeBudget = safePairs * 14;
  const timeSlack = Math.max(0, timeBudget - seconds);
  const timePoints = Math.round(timeSlack * 1.2);
  const difficultyBonus = difficulty === "pro" ? 50 : difficulty === "medium" ? 25 : 0;
  return Math.max(8, pairPoints + movePoints + timePoints + difficultyBonus);
}

export function readMemoryProgress(): MemoryProgressState {
  if (typeof window === "undefined") return { ...EMPTY_MEMORY_PROGRESS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_MEMORY_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<MemoryProgressState>;
    return {
      xp: Math.max(0, Number(parsed.xp) || 0),
      rounds: Math.max(0, Number(parsed.rounds) || 0),
      bestSeconds:
        parsed.bestSeconds == null || Number.isNaN(Number(parsed.bestSeconds))
          ? null
          : Math.max(0, Number(parsed.bestSeconds)),
      bestMoves:
        parsed.bestMoves == null || Number.isNaN(Number(parsed.bestMoves))
          ? null
          : Math.max(0, Number(parsed.bestMoves)),
    };
  } catch {
    return { ...EMPTY_MEMORY_PROGRESS };
  }
}

export function writeMemoryProgress(state: MemoryProgressState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota / private mode
  }
}

export function applyRoundToProgress(
  previous: MemoryProgressState,
  opts: { pairs: number; moves: number; seconds: number; difficulty: MemoryDifficulty },
) {
  const gained = scoreMemoryRound(opts);
  const next: MemoryProgressState = {
    xp: previous.xp + gained,
    rounds: previous.rounds + 1,
    bestSeconds:
      previous.bestSeconds == null ? opts.seconds : Math.min(previous.bestSeconds, opts.seconds),
    bestMoves: previous.bestMoves == null ? opts.moves : Math.min(previous.bestMoves, opts.moves),
  };
  const before = rankForXp(previous.xp);
  const after = rankForXp(next.xp);
  return {
    state: next,
    gained,
    leveledUp: before.id !== after.id,
    previousRank: before,
    nextRank: after,
  };
}
