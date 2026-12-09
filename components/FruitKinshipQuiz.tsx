"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { usePrefs } from "@/components/Preferences";
import { MemoryCardImage } from "@/components/MemoryCardImage";
import { trackAction } from "@/lib/analytics";
import type { UiLang } from "@/lib/cladogramData";
import type { MemoryCopy } from "@/lib/fruitMemoryI18n";
import {
  KINSHIP_ROUND_SIZE,
  buildKinshipRound,
  kinshipOptionLabel,
  type KinshipQuestion,
} from "@/lib/fruitKinshipQuiz";
import {
  EXOTENINSEL_URL,
  floraSpotterFruitUrl,
  fruitMemoryPoolSize,
  memoryCommonName,
  preloadMemoryImages,
  type MemoryFruit,
} from "@/lib/fruitMemoryPool";

type Phase = "intro" | "ask" | "reveal" | "done";

function questionText(copy: MemoryCopy, kind: KinshipQuestion["kind"]) {
  if (kind === "closer") return copy.qCloser;
  if (kind === "sameGenus") return copy.qSameGenus;
  return copy.qSameFamily;
}

function rankLabel(copy: MemoryCopy, correct: number, total: number) {
  const ratio = total === 0 ? 0 : correct / total;
  if (ratio >= 0.84) return copy.rankBotanist;
  if (ratio >= 0.5) return copy.rankExplorer;
  return copy.rankNovice;
}

function starFromScore(correct: number, total: number, bestStreak: number) {
  if (correct >= total && bestStreak >= Math.min(4, total)) return 3;
  if (correct >= Math.ceil(total * 0.66)) return 3;
  if (correct >= Math.ceil(total * 0.4)) return 2;
  return 1;
}

function playTone(
  ctx: AudioContext | null,
  muted: boolean,
  kind: "ok" | "bad" | "win",
) {
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  if (kind === "ok") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.14);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.start(now);
    osc.stop(now + 0.23);
  } else if (kind === "bad") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.18);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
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

export function FruitKinshipQuiz({
  copy,
  muted,
}: {
  copy: MemoryCopy;
  muted: boolean;
}) {
  const { locale, t: site } = usePrefs();
  const titleId = useId();
  const audioRef = useRef<AudioContext | null>(null);
  const poolSize = useMemo(() => fruitMemoryPoolSize(), []);

  const [phase, setPhase] = useState<Phase>("intro");
  const [questions, setQuestions] = useState<KinshipQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [seen, setSeen] = useState<MemoryFruit[]>([]);

  function ensureAudio() {
    if (typeof window === "undefined") return null;
    if (!audioRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioRef.current = new Ctx();
    }
    void audioRef.current?.resume();
    return audioRef.current;
  }

  function rememberFruits(question: KinshipQuestion) {
    setSeen((list) => {
      const map = new Map(list.map((fruit) => [fruit.id, fruit]));
      map.set(question.anchor.id, question.anchor);
      for (const option of question.options) map.set(option.fruit.id, option.fruit);
      return [...map.values()];
    });
  }

  function startRound() {
    const round = buildKinshipRound(KINSHIP_ROUND_SIZE);
    const fruits = round.flatMap((question) => [
      question.anchor,
      ...question.options.map((option) => option.fruit),
    ]);
    preloadMemoryImages(fruits);
    setQuestions(round);
    setIndex(0);
    setPickedId(null);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setSeen([]);
    setPhase(round.length === 0 ? "intro" : "ask");
    trackAction("memory_start", {
      path: "/memory",
      meta: { mode: "kinship", difficulty: "advanced", pairs: round.length, pool: poolSize },
    });
  }

  const question = questions[index] ?? null;
  const total = questions.length;

  useEffect(() => {
    if (phase !== "done") return;
    playTone(ensureAudio(), muted, "win");
    trackAction("memory_complete", {
      path: "/memory",
      meta: {
        mode: "kinship",
        difficulty: "advanced",
        correct: correctCount,
        total,
        bestStreak,
        stars: starFromScore(correctCount, total, bestStreak),
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function onPick(optionId: string) {
    if (!question || phase !== "ask" || pickedId) return;
    const ok = optionId === question.correctId;
    setPickedId(optionId);
    rememberFruits(question);
    if (ok) {
      setCorrectCount((value) => value + 1);
      setStreak((value) => {
        const next = value + 1;
        setBestStreak((best) => Math.max(best, next));
        return next;
      });
      playTone(ensureAudio(), muted, "ok");
    } else {
      setStreak(0);
      playTone(ensureAudio(), muted, "bad");
    }
    setPhase("reveal");
  }

  function goNext() {
    if (index + 1 >= total) {
      setPhase("done");
      return;
    }
    setIndex((value) => value + 1);
    setPickedId(null);
    setPhase("ask");
  }

  const stars = starFromScore(correctCount, Math.max(1, total), bestStreak);
  const rank = rankLabel(copy, correctCount, Math.max(1, total));

  if (poolSize < 6) {
    return <p className="mt-2 text-sm text-muted">{copy.empty}</p>;
  }

  if (phase === "intro") {
    return (
      <section className="flex h-full min-h-0 flex-col justify-center rounded-xl border border-line bg-paper/80 p-4 sm:p-5">
        <p className="text-[10px] font-semibold tracking-[0.16em] text-gold uppercase">{copy.hubAdvanced}</p>
        <h2 className="mt-1 text-xl font-semibold text-ink sm:text-2xl">{copy.advancedTitle}</h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-snug text-muted">{copy.advancedLead}</p>
        <ul className="mt-3 grid gap-1.5 text-xs text-muted sm:grid-cols-3 sm:text-sm">
          <li className="rounded-xl border border-line bg-cream/40 px-2.5 py-1.5">
            {KINSHIP_ROUND_SIZE} {copy.questionOf.toLowerCase()}
          </li>
          <li className="rounded-xl border border-line bg-cream/40 px-2.5 py-1.5">{copy.streak}</li>
          <li className="rounded-xl border border-line bg-cream/40 px-2.5 py-1.5">{copy.score}</li>
        </ul>
        <button
          type="button"
          onClick={startRound}
          className="mt-4 w-fit rounded-full bg-forest px-5 py-2 text-sm font-semibold text-paper shadow-[0_12px_28px_-14px_rgba(249,115,22,0.8)]"
        >
          {copy.advancedPlay}
        </button>
      </section>
    );
  }

  if (phase === "done") {
    return (
      <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-cream p-3 shadow-[0_24px_50px_-34px_rgba(0,0,0,0.75)] sm:p-4">
        <p className="text-[10px] font-semibold tracking-[0.16em] text-gold uppercase">{copy.advancedWinTitle}</p>
        <h2 id={titleId} className="mt-0.5 text-xl font-semibold text-ink">
          {"★".repeat(stars)}
          <span className="text-muted">{"☆".repeat(3 - stars)}</span>
        </h2>
        <p className="mt-1 text-sm leading-snug text-muted">{copy.advancedWinLead}</p>
        <div className="mt-2 flex flex-wrap gap-1.5 text-sm">
          <Stat label={copy.score} value={`${correctCount}/${total}`} />
          <Stat label={copy.streak} value={String(bestStreak)} />
          <Stat label={copy.rank} value={rank} />
          <Stat label={copy.stars} value={`${stars}/3`} />
        </div>
        <h3 className="mt-3 text-[10px] font-semibold tracking-[0.12em] text-muted uppercase">{copy.taxaSeen}</h3>
        <ul className="mt-1.5 min-h-0 flex-1 space-y-1.5 overflow-y-auto">
          {seen.map((fruit) => (
            <li
              key={fruit.id}
              className="flex items-center gap-2 rounded-xl border border-line bg-paper/70 px-2.5 py-1.5"
            >
              <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg">
                <MemoryCardImage
                  src={fruit.imageUrl}
                  alt=""
                  title={memoryCommonName(fruit, locale as UiLang)}
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">
                  {memoryCommonName(fruit, locale as UiLang)}
                </p>
                <p className="truncate text-[11px] italic text-muted">{fruit.scientificName}</p>
              </div>
              <a
                href={floraSpotterFruitUrl(fruit.scientificName)}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 text-[11px] font-semibold text-forest"
                onClick={() =>
                  trackAction("memory_floraspotter_click", {
                    path: "/memory",
                    target: fruit.scientificName,
                    meta: { where: "kinship_win" },
                  })
                }
              >
                {copy.openFlora}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={startRound}
            className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper"
          >
            {copy.advancedNew}
          </button>
          <a
            href={EXOTENINSEL_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              trackAction("memory_exoteninsel_click", {
                path: "/memory",
                meta: { mode: "kinship" },
              })
            }
            className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest"
          >
            {copy.shop}
          </a>
        </div>
        <p className="mt-2 shrink-0 text-[10px] text-muted">{site.footer.sister}</p>
      </section>
    );
  }

  if (!question) {
    return (
      <section className="flex h-full min-h-0 flex-col justify-center rounded-xl border border-line bg-paper/80 p-4">
        <p className="text-sm text-muted">{copy.empty}</p>
        <button
          type="button"
          onClick={startRound}
          className="mt-3 w-fit rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper"
        >
          {copy.advancedPlay}
        </button>
      </section>
    );
  }

  const answered = phase === "reveal";
  const pickedOk = pickedId === question.correctId;

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.14em] text-gold uppercase">
            {copy.questionOf} {index + 1}/{total}
          </p>
          <h2 className="mt-0.5 text-base font-semibold leading-snug text-ink sm:text-lg">
            {questionText(copy, question.kind)}
          </h2>
        </div>
        <div className="flex flex-wrap gap-1.5 text-sm">
          <Stat label={copy.score} value={`${correctCount}/${total}`} />
          <Stat label={copy.streak} value={String(streak)} />
        </div>
      </div>

      <div className="mt-2 flex min-h-0 flex-1 flex-col gap-2 overflow-hidden lg:grid lg:grid-cols-[9.5rem_1fr] lg:items-stretch">
        <article className="flex shrink-0 items-center gap-2 overflow-hidden rounded-xl border border-line bg-paper lg:flex-col lg:items-stretch">
          <div className="h-16 w-16 shrink-0 overflow-hidden sm:h-20 sm:w-20 lg:aspect-square lg:h-auto lg:w-full lg:max-h-36">
            <MemoryCardImage
              src={question.anchor.imageUrl}
              alt={memoryCommonName(question.anchor, locale as UiLang)}
              title={memoryCommonName(question.anchor, locale as UiLang)}
            />
          </div>
          <div className="min-w-0 flex-1 p-1.5 lg:p-2">
            <p className="truncate text-sm font-semibold text-ink">
              {memoryCommonName(question.anchor, locale as UiLang)}
            </p>
            <p className="truncate text-[11px] italic text-muted">{question.anchor.scientificName}</p>
          </div>
        </article>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <ul className="grid min-h-0 flex-1 grid-cols-1 content-start gap-1.5 sm:grid-cols-2">
            {question.options.map((option) => {
              const selected = pickedId === option.fruit.id;
              const isCorrect = option.fruit.id === question.correctId;
              let ring = "border-line bg-paper/70 hover:border-forest/50";
              if (answered) {
                if (isCorrect) ring = "border-forest bg-forest/20";
                else if (selected) ring = "border-amber-700/60 bg-amber-950/20 opacity-80";
                else ring = "border-line bg-paper/40 opacity-60";
              } else if (selected) {
                ring = "border-forest bg-forest/15";
              }
              return (
                <li key={option.fruit.id} className="min-h-0">
                  <button
                    type="button"
                    disabled={answered}
                    onClick={() => onPick(option.fruit.id)}
                    className={`flex h-full w-full items-center gap-2 rounded-xl border px-2 py-1.5 text-left transition sm:px-2.5 sm:py-2 ${ring}`}
                  >
                    <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg sm:h-11 sm:w-11">
                      <MemoryCardImage
                        src={option.fruit.imageUrl}
                        alt=""
                        title={kinshipOptionLabel(option.fruit, locale as UiLang)}
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-ink">
                        {kinshipOptionLabel(option.fruit, locale as UiLang)}
                      </span>
                      <span className="block truncate text-[11px] italic text-muted">
                        {option.fruit.scientificName}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {answered ? (
            <div className="mt-2 flex shrink-0 flex-wrap items-center gap-2 border-t border-line/70 pt-2">
              <p
                className={`text-sm font-semibold ${pickedOk ? "text-gold" : "text-amber-200/90"}`}
                role="status"
              >
                {pickedOk ? copy.correct : copy.wrong}
              </p>
              <button
                type="button"
                onClick={goNext}
                className="rounded-full bg-forest px-4 py-1.5 text-sm font-semibold text-paper"
              >
                {index + 1 >= total ? copy.advancedWinTitle : copy.nextQuestion}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-paper/70 px-2.5 py-1">
      <p className="text-[9px] font-semibold tracking-[0.12em] text-muted uppercase">{label}</p>
      <p className="text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}
