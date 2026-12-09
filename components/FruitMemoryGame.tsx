"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FruitKinshipQuiz } from "@/components/FruitKinshipQuiz";
import { MemoryCardImage } from "@/components/MemoryCardImage";
import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";
import { trackAction } from "@/lib/analytics";
import type { UiLang } from "@/lib/cladogramData";
import { memoryCopy } from "@/lib/fruitMemoryI18n";
import {
  cladogramFruitUrl,
  EXOTENINSEL_URL,
  floraSpotterFruitUrl,
  fruitMemoryPoolSize,
  memoryBlurb,
  memoryCommonName,
  memoryPairCount,
  pickMemoryRound,
  preloadMemoryImages,
  type MemoryDifficulty,
  type MemoryFruit,
  type MemoryMode,
} from "@/lib/fruitMemoryPool";
import {
  applyRoundToProgress,
  EMPTY_MEMORY_PROGRESS,
  nextRankAfter,
  rankForXp,
  rankLabel,
  rankProgress,
  readMemoryProgress,
  writeMemoryProgress,
  type MemoryProgressState,
  type MemoryRank,
} from "@/lib/memoryProgress";

type HubArea = "beginner" | "advanced";

type Face = "photo" | "fact";
type Card = {
  key: string;
  pairId: string;
  face: Face;
  fruit: MemoryFruit;
  flipped: boolean;
  matched: boolean;
};

type RoundReward = {
  gained: number;
  leveledUp: boolean;
  previousRank: MemoryRank;
  nextRank: MemoryRank;
};

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function fillTemplate(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

function starCount(pairs: number, moves: number, seconds: number) {
  const idealMoves = pairs;
  const goodMoves = Math.ceil(pairs * 1.6);
  const fairMoves = Math.ceil(pairs * 2.4);
  const timeBonus = seconds <= pairs * 12;
  if (moves <= idealMoves + 2 && timeBonus) return 3;
  if (moves <= goodMoves) return 3;
  if (moves <= fairMoves) return 2;
  return 1;
}

function buildDeck(fruits: MemoryFruit[], mode: MemoryMode): Card[] {
  const cards: Card[] = [];
  for (const fruit of fruits) {
    cards.push({
      key: `${fruit.id}-a`,
      pairId: fruit.id,
      face: "photo",
      fruit,
      flipped: false,
      matched: false,
    });
    cards.push({
      key: `${fruit.id}-b`,
      pairId: fruit.id,
      face: mode === "classic" ? "photo" : "fact",
      fruit,
      flipped: false,
      matched: false,
    });
  }
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function playTone(
  ctx: AudioContext | null,
  muted: boolean,
  kind: "flip" | "match" | "win",
) {
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  if (kind === "flip") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(420, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.start(now);
    osc.stop(now + 0.13);
  } else if (kind === "match") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.14);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.start(now);
    osc.stop(now + 0.23);
  } else {
    osc.type = "sine";
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(554, now + 0.12);
    osc.frequency.setValueAtTime(659, now + 0.24);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    osc.start(now);
    osc.stop(now + 0.52);
  }
}

function boardGridClass(pairs: number) {
  if (pairs <= 6) return "grid-cols-3 grid-rows-4 sm:grid-cols-4 sm:grid-rows-3";
  if (pairs <= 8) return "grid-cols-4 grid-rows-4";
  return "grid-cols-4 grid-rows-6 sm:grid-cols-6 sm:grid-rows-4";
}

export function FruitMemoryGame() {
  const { locale, t: site } = usePrefs();
  const copy = memoryCopy[locale];
  const titleId = useId();
  const [hub, setHub] = useState<HubArea>("beginner");
  const [mode, setMode] = useState<MemoryMode>("classic");
  const [difficulty, setDifficulty] = useState<MemoryDifficulty>("easy");
  const [cards, setCards] = useState<Card[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [locked, setLocked] = useState(false);
  const [muted, setMuted] = useState(false);
  const [lastFound, setLastFound] = useState<MemoryFruit | null>(null);
  const [foundDismissed, setFoundDismissed] = useState(false);
  const [foundPhotoBroken, setFoundPhotoBroken] = useState(false);
  const [won, setWon] = useState(false);
  const [ready, setReady] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [progress, setProgress] = useState<MemoryProgressState>(EMPTY_MEMORY_PROGRESS);
  const [roundReward, setRoundReward] = useState<RoundReward | null>(null);
  const progressAppliedRef = useRef(false);
  const audioRef = useRef<AudioContext | null>(null);
  const poolSize = useMemo(() => fruitMemoryPoolSize(), []);

  function ensureAudio() {
    if (typeof window === "undefined") return null;
    if (!audioRef.current) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioRef.current = new Ctx();
    }
    void audioRef.current?.resume();
    return audioRef.current;
  }

  function startRound(nextMode = mode, nextDifficulty = difficulty) {
    const pairs = memoryPairCount(nextDifficulty);
    const fruits = pickMemoryRound(pairs);
    preloadMemoryImages(fruits);
    setCards(buildDeck(fruits, nextMode));
    setPicked([]);
    setMoves(0);
    setSeconds(0);
    setRunning(true);
    setLocked(false);
    setLastFound(null);
    setFoundDismissed(false);
    setFoundPhotoBroken(false);
    setWon(false);
    setRoundReward(null);
    progressAppliedRef.current = false;
    setReady(true);
    setSettingsOpen(false);
    trackAction("memory_start", {
      path: "/memory",
      meta: { mode: nextMode, difficulty: nextDifficulty, pairs, pool: poolSize },
    });
  }

  useEffect(() => {
    setProgress(readMemoryProgress());
  }, []);

  useEffect(() => {
    if (hub !== "beginner") return;
    startRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hub]);

  useEffect(() => {
    if (hub !== "beginner" || !running || won) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [hub, running, won]);

  const matchedCount = cards.filter((card) => card.matched).length / 2;
  const pairTotal = cards.length / 2;

  useEffect(() => {
    // One-shot per round: do not re-open the overlay after the player dismisses it
    // while the board is still fully matched (that was why "Schließen" appeared broken).
    if (hub !== "beginner" || !ready || cards.length === 0) return;
    if (!cards.every((card) => card.matched)) return;
    if (progressAppliedRef.current) return;

    progressAppliedRef.current = true;
    setWon(true);
    setRunning(false);
    playTone(ensureAudio(), muted, "win");
    const result = applyRoundToProgress(readMemoryProgress(), {
      pairs: pairTotal,
      moves,
      seconds,
      difficulty,
    });
    writeMemoryProgress(result.state);
    setProgress(result.state);
    setRoundReward({
      gained: result.gained,
      leveledUp: result.leveledUp,
      previousRank: result.previousRank,
      nextRank: result.nextRank,
    });
    trackAction("memory_complete", {
      path: "/memory",
      meta: {
        mode,
        difficulty,
        moves,
        seconds,
        stars: starCount(pairTotal, moves, seconds),
        pairs: pairTotal,
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hub, cards, ready, muted, mode, difficulty, moves, seconds, pairTotal]);

  function closeWinOverlay() {
    setWon(false);
  }

  useEffect(() => {
    setFoundPhotoBroken(false);
  }, [lastFound?.id]);

  function onCard(key: string) {
    if (locked || won) return;
    const card = cards.find((item) => item.key === key);
    if (!card || card.flipped || card.matched) return;
    playTone(ensureAudio(), muted, "flip");
    const nextPicked = [...picked, key];
    setCards((list) => list.map((item) => (item.key === key ? { ...item, flipped: true } : item)));
    setPicked(nextPicked);
    if (nextPicked.length < 2) return;
    setMoves((value) => value + 1);
    setLocked(true);
    const [aKey, bKey] = nextPicked;
    const a = cards.find((item) => item.key === aKey);
    const b = cards.find((item) => item.key === bKey);
    const match = Boolean(a && b && a.pairId === b.pairId);
    window.setTimeout(() => {
      if (match && a) {
        playTone(ensureAudio(), muted, "match");
        setLastFound(a.fruit);
        setFoundDismissed(false);
        setCards((list) =>
          list.map((item) =>
            item.pairId === a.pairId ? { ...item, matched: true, flipped: true } : item,
          ),
        );
      } else {
        setCards((list) =>
          list.map((item) =>
            item.key === aKey || item.key === bKey ? { ...item, flipped: false } : item,
          ),
        );
      }
      setPicked([]);
      setLocked(false);
    }, match ? 420 : 720);
  }

  const discovered = useMemo(() => {
    const map = new Map<string, MemoryFruit>();
    for (const card of cards) {
      if (card.matched) map.set(card.fruit.id, card.fruit);
    }
    return [...map.values()];
  }, [cards]);

  const stars = starCount(Math.max(1, pairTotal), moves, seconds);
  const difficultyLabel =
    difficulty === "easy" ? copy.easy : difficulty === "medium" ? copy.medium : copy.pro;
  const modeLabel = mode === "classic" ? copy.classic : copy.explorer;
  const hubLabel = hub === "beginner" ? copy.hubBeginner : copy.hubAdvanced;
  const settingsSummary = `${hubLabel} · ${hub === "beginner" ? `${modeLabel} · ${difficultyLabel}` : copy.hubAdvancedHint} · Pool ${poolSize}`;
  const currentRank = rankForXp(progress.xp);
  const upcomingRank = nextRankAfter(progress.xp);
  const progressPct = Math.round(rankProgress(progress.xp) * 100);

  return (
    <PageShell fit>
      <div className="memory-playfield mx-auto flex h-full min-h-0 w-full max-w-5xl flex-1 flex-col overflow-hidden px-3 py-2 sm:px-4 sm:py-2.5">
        <div className="flex shrink-0 items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-[#9a6b2f] uppercase">{copy.eyebrow}</p>
            <h1 id={titleId} className="truncate text-lg font-semibold tracking-tight text-[#163328] sm:text-xl">
              {copy.title}
            </h1>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setMuted((value) => !value)}
              className="rounded-full border border-[#c5d9cc] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0c5c38]"
            >
              {muted ? copy.unmute : copy.mute}
            </button>
            {hub === "beginner" ? (
              <button
                type="button"
                onClick={() => startRound()}
                className="rounded-full bg-[#0c6e42] px-2.5 py-1 text-[11px] font-semibold text-white"
              >
                {copy.newGame}
              </button>
            ) : null}
            <Link
              href={`/?lang=${locale}`}
              className="rounded-full border border-[#c5d9cc] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0c5c38]"
            >
              {copy.back}
            </Link>
            <Link
              href="/"
              aria-label={copy.closeGame}
              title={copy.closeGame}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#c5d9cc] bg-white text-lg leading-none font-semibold text-[#163328] hover:border-[#0c6e42] hover:text-[#0c6e42]"
            >
              ×
            </Link>
          </div>
        </div>

        <div className="mt-1.5 shrink-0 overflow-hidden rounded-xl border border-[#c5d9cc] bg-white/90 shadow-sm">
          <button
            type="button"
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen((value) => !value)}
            className="flex w-full items-center gap-2 px-3 py-2 text-left"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-semibold tracking-[0.12em] text-[#3d5c4c] uppercase">
                {copy.settings}
              </span>
              <span className="mt-0.5 block truncate text-xs font-semibold text-[#163328]">{settingsSummary}</span>
            </span>
            <span className="shrink-0 rounded-full border border-[#c5d9cc] px-2 py-0.5 text-[10px] font-semibold text-[#0c5c38]">
              {settingsOpen ? copy.settingsCollapse : copy.settingsExpand}
            </span>
          </button>
          {settingsOpen ? (
            <div className="space-y-2.5 border-t border-[#d5e7dc] px-3 py-2.5">
              <div className="grid gap-1.5 sm:grid-cols-2">
                {(
                  [
                    ["beginner", copy.hubBeginner, copy.hubBeginnerHint],
                    ["advanced", copy.hubAdvanced, copy.hubAdvancedHint],
                  ] as const
                ).map(([id, label, hint]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setHub(id);
                      setWon(false);
                      setRunning(false);
                    }}
                    className={`rounded-xl border px-2.5 py-2 text-left transition ${
                      hub === id
                        ? "border-[#0c6e42] bg-[#e7f6ee] text-[#163328]"
                        : "border-[#d5e7dc] bg-[#f7fbf6] text-[#3d5c4c] hover:border-[#0c6e42]/50"
                    }`}
                  >
                    <span className="block text-xs font-semibold sm:text-sm">{label}</span>
                    <span className="mt-0.5 block text-[10px] opacity-85">{hint}</span>
                  </button>
                ))}
              </div>
              {hub === "beginner" ? (
                <div className="grid gap-2 sm:grid-cols-[1.2fr_1fr]">
                  <fieldset>
                    <legend className="text-[10px] font-semibold tracking-[0.12em] text-[#3d5c4c] uppercase">
                      {copy.mode}
                    </legend>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {(
                        [
                          ["classic", copy.classic, copy.classicHint],
                          ["explorer", copy.explorer, copy.explorerHint],
                        ] as const
                      ).map(([id, label, hint]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setMode(id);
                            startRound(id, difficulty);
                          }}
                          className={`rounded-xl border px-2.5 py-1.5 text-left transition ${
                            mode === id
                              ? "border-[#0c6e42] bg-[#e7f6ee] text-[#163328]"
                              : "border-[#d5e7dc] bg-[#f7fbf6] text-[#3d5c4c] hover:border-[#0c6e42]/50"
                          }`}
                        >
                          <span className="block text-xs font-semibold">{label}</span>
                          <span className="block text-[10px] opacity-80">{hint}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="text-[10px] font-semibold tracking-[0.12em] text-[#3d5c4c] uppercase">
                      {copy.difficulty}
                    </legend>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {(
                        [
                          ["easy", copy.easy],
                          ["medium", copy.medium],
                          ["pro", copy.pro],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setDifficulty(id);
                            startRound(mode, id);
                          }}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                            difficulty === id
                              ? "border-[#0c6e42] bg-[#0c6e42] text-white"
                              : "border-[#d5e7dc] text-[#3d5c4c] hover:border-[#0c6e42]/50"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {hub === "advanced" ? (
          <div className="mt-2 min-h-0 flex-1 overflow-y-auto">
            <FruitKinshipQuiz copy={copy} muted={muted} />
          </div>
        ) : (
          <>
            <div className="mt-1.5 flex shrink-0 flex-col gap-1.5 rounded-lg border border-[#c5d9cc] bg-white/85 px-2.5 py-1.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#163328] sm:text-xs">
                <span>
                  <span className="text-[#3d5c4c]">{copy.moves}: </span>
                  <span className="font-semibold">{moves}</span>
                </span>
                <span className="text-[#b7d7c6]">·</span>
                <span>
                  <span className="text-[#3d5c4c]">{copy.time}: </span>
                  <span className="font-semibold">{formatTime(seconds)}</span>
                  <span className="text-[#3d5c4c]"> ({seconds} {copy.seconds})</span>
                </span>
                <span className="text-[#b7d7c6]">·</span>
                <span>
                  <span className="text-[#3d5c4c]">{copy.pairs}: </span>
                  <span className="font-semibold">
                    {matchedCount}/{pairTotal || memoryPairCount(difficulty)}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-[10px] font-semibold text-[#163328]">
                      <span className="text-[#3d5c4c]">{copy.rank}: </span>
                      {rankLabel(currentRank.id, locale)}
                    </p>
                    <p className="shrink-0 text-[10px] text-[#3d5c4c]">
                      {upcomingRank
                        ? fillTemplate(copy.progressTo, {
                            rank: rankLabel(upcomingRank.id, locale),
                          })
                        : copy.progress}
                    </p>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#d5e7dc]">
                    <div
                      className="h-full rounded-full bg-[#0c6e42] transition-[width] duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {poolSize === 0 ? (
              <p className="mt-4 text-sm text-[#3d5c4c]">{copy.empty}</p>
            ) : (
              <div className="mt-1.5 flex min-h-0 flex-1 flex-col gap-1.5">
                <ul
                  className={`grid min-h-0 flex-1 gap-1 sm:gap-1.5 ${boardGridClass(
                    pairTotal || memoryPairCount(difficulty),
                  )}`}
                >
                  {cards.map((card) => (
                    <li key={card.key} className="min-h-0 min-w-0">
                      <button
                        type="button"
                        aria-label={
                          card.flipped || card.matched
                            ? memoryCommonName(card.fruit, locale as UiLang)
                            : copy.title
                        }
                        onClick={() => onCard(card.key)}
                        className="memory-card h-full w-full"
                        data-flipped={card.flipped || card.matched ? "true" : "false"}
                        data-matched={card.matched ? "true" : "false"}
                      >
                        <span className="memory-card-inner">
                          <span className="memory-face memory-back">
                            <span className="memory-mark" aria-hidden="true">
                              ♣
                            </span>
                            <span className="memory-brand" aria-hidden="true">
                              Exoteninsel
                            </span>
                          </span>
                          <span className="memory-face memory-front">
                            {card.face === "photo" ? (
                              <MemoryCardImage
                                src={card.fruit.imageUrl}
                                alt={memoryCommonName(card.fruit, locale as UiLang)}
                                title={memoryCommonName(card.fruit, locale as UiLang)}
                              />
                            ) : (
                              <span className="flex h-full flex-col justify-between bg-[linear-gradient(160deg,#1a2620_0%,#24382c_55%,#1a2620_100%)] p-1.5 text-left sm:p-2">
                                <span className="text-[8px] font-semibold tracking-[0.12em] text-gold uppercase sm:text-[9px]">
                                  {card.fruit.family || "—"}
                                </span>
                                <span>
                                  <span className="block text-[10px] font-semibold leading-snug text-ink sm:text-xs">
                                    {memoryCommonName(card.fruit, locale as UiLang)}
                                  </span>
                                  <span className="mt-0.5 block truncate text-[9px] italic text-muted sm:text-[10px]">
                                    {card.fruit.scientificName}
                                  </span>
                                </span>
                                <span className="line-clamp-2 text-[9px] leading-snug text-muted sm:text-[10px]">
                                  {card.fruit.origin || memoryBlurb(card.fruit, locale as UiLang)}
                                </span>
                              </span>
                            )}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>

                {lastFound && !foundDismissed ? (
                  <aside className="shrink-0 overflow-hidden rounded-xl border border-[#c5d9cc] bg-white shadow-[0_10px_24px_-18px_rgba(10,42,28,0.45)]">
                    <div className="flex items-center gap-2.5 px-2.5 py-2">
                      {!foundPhotoBroken && lastFound.imageUrl ? (
                        <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg sm:h-12 sm:w-12">
                          <MemoryCardImage
                            src={lastFound.imageUrl}
                            alt=""
                            title={memoryCommonName(lastFound, locale as UiLang)}
                            showMarkFallback={false}
                            onStatus={(status) => {
                              if (status === "error") setFoundPhotoBroken(true);
                            }}
                          />
                        </span>
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <p className="text-[9px] font-semibold tracking-[0.12em] text-[#9a6b2f] uppercase">
                          {copy.found}
                        </p>
                        <p className="truncate text-xs font-semibold text-[#163328] sm:text-sm">
                          {memoryCommonName(lastFound, locale as UiLang)}
                        </p>
                        <p className="truncate text-[10px] italic text-[#3d5c4c]">
                          {lastFound.scientificName}
                          {lastFound.origin ? ` · ${lastFound.origin}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Link
                          href={cladogramFruitUrl(lastFound.scientificName, locale as UiLang)}
                          onClick={() =>
                            trackAction("memory_cladogram_click", {
                              path: "/memory",
                              target: lastFound.scientificName,
                            })
                          }
                          className="rounded-full border border-[#c5d9cc] px-2 py-1 text-center text-[10px] font-semibold text-[#0c5c38]"
                        >
                          {copy.openClade}
                        </Link>
                        <button
                          type="button"
                          aria-label={copy.close}
                          onClick={() => setFoundDismissed(true)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#c5d9cc] text-base leading-none text-[#3d5c4c] hover:border-[#0c6e42] hover:text-[#0c5c38]"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  </aside>
                ) : null}
              </div>
            )}
          </>
        )}
      </div>

      {hub === "beginner" && won ? (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 p-3 sm:items-center sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeWinOverlay();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${titleId}-win`}
            className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] border border-line bg-cream p-5 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.85)]"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-[0.16em] text-gold uppercase">
                  {copy.winTitle}
                </p>
                <h2 id={`${titleId}-win`} className="mt-1 text-2xl font-semibold text-ink">
                  {rankLabel((roundReward?.nextRank ?? currentRank).id, locale)}
                </h2>
              </div>
              <button
                type="button"
                aria-label={copy.close}
                title={copy.close}
                onClick={closeWinOverlay}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-xl leading-none text-muted hover:border-forest hover:text-ink"
              >
                ×
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {fillTemplate(copy.winSummary, {
                seconds,
                time: formatTime(seconds),
                moves,
              })}
            </p>
            <p className="mt-1 text-sm text-muted">{copy.winLead}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <Stat label={copy.moves} value={String(moves)} />
              <Stat label={copy.time} value={`${formatTime(seconds)} · ${seconds}s`} />
              <Stat label={copy.stars} value={`${stars}/3`} />
              {roundReward ? (
                <Stat
                  label={copy.progress}
                  value={fillTemplate(copy.winXp, { xp: roundReward.gained })}
                />
              ) : null}
            </div>
            {roundReward?.leveledUp ? (
              <p className="mt-3 rounded-2xl border border-gold/40 bg-gold/10 px-3 py-2 text-sm font-semibold text-ink">
                {fillTemplate(copy.winLevelUp, {
                  rank: rankLabel(roundReward.nextRank.id, locale),
                })}
              </p>
            ) : null}
            <div className="mt-4">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-ink">
                  {copy.rank}: {rankLabel(currentRank.id, locale)}
                </span>
                <span className="text-muted">
                  {upcomingRank
                    ? fillTemplate(copy.progressTo, {
                        rank: rankLabel(upcomingRank.id, locale),
                      })
                    : "100%"}
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#d5e7dc]">
                <div
                  className="h-full rounded-full bg-[#0c6e42]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <h3 className="mt-5 text-xs font-semibold tracking-[0.12em] text-muted uppercase">{copy.discovered}</h3>
            <ul className="mt-2 space-y-2">
              {discovered.map((fruit) => (
                <li key={fruit.id} className="flex items-center gap-3 rounded-2xl border border-line bg-paper/70 px-3 py-2">
                  <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                    <MemoryCardImage
                      src={fruit.imageUrl}
                      alt=""
                      title={memoryCommonName(fruit, locale as UiLang)}
                      showMarkFallback={false}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {memoryCommonName(fruit, locale as UiLang)}
                    </p>
                    <p className="truncate text-xs italic text-muted">{fruit.scientificName}</p>
                  </div>
                  <a
                    href={floraSpotterFruitUrl(fruit.scientificName)}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 text-xs font-semibold text-forest"
                    onClick={() =>
                      trackAction("memory_floraspotter_click", {
                        path: "/memory",
                        target: fruit.scientificName,
                        meta: { where: "win" },
                      })
                    }
                  >
                    FloraSpotter
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => startRound()}
                className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper"
              >
                {copy.nextRound}
              </button>
              <a
                href={EXOTENINSEL_URL}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackAction("memory_exoteninsel_click", { path: "/memory" })}
                className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest"
              >
                {copy.shop}
              </a>
              <button
                type="button"
                onClick={closeWinOverlay}
                className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-muted hover:text-ink"
              >
                {copy.close}
              </button>
            </div>
            <p className="mt-3 text-[11px] text-muted">{site.footer.sister}</p>
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper/70 px-3 py-2">
      <p className="text-[10px] font-semibold tracking-[0.12em] text-muted uppercase">{label}</p>
      <p className="text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}
