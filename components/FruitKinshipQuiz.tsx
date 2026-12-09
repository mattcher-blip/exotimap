"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePrefs } from "@/components/Preferences";
import { MemoryCardImage } from "@/components/MemoryCardImage";
import { ShareCardModal } from "@/components/ShareCardModal";
import { trackAction } from "@/lib/analytics";
import type { UiLang } from "@/lib/cladogramData";
import { fillAncestor, type MemoryCopy } from "@/lib/fruitMemoryI18n";
import {
  KINSHIP_ROUND_SIZE,
  buildKinshipRound,
  kinshipOptionLabel,
  type KinshipQuestion,
  type KinshipSpotlightNode,
} from "@/lib/fruitKinshipQuiz";
import {
  EXOTENINSEL_URL,
  cladogramFruitUrl,
  floraSpotterFruitUrl,
  fruitMemoryPoolSize,
  memoryCommonName,
  preloadMemoryImages,
  shareFruitImageUrl,
  type MemoryFruit,
} from "@/lib/fruitMemoryPool";
import type { ShareCardPayload } from "@/lib/shareCardCanvas";
import { shareCardCopy } from "@/lib/shareCardI18n";

type Phase = "intro" | "ask" | "reveal" | "done";

function questionText(copy: MemoryCopy, kind: KinshipQuestion["kind"]) {
  if (kind === "closer") return copy.qCloser;
  if (kind === "sameGenus") return copy.qSameGenus;
  return copy.qSameFamily;
}

function whyText(copy: MemoryCopy, question: KinshipQuestion) {
  const template =
    question.kind === "closer"
      ? copy.whyCloser
      : question.kind === "sameGenus"
        ? copy.whyGenus
        : copy.whyFamily;
  return fillAncestor(template, question.sharedAncestor);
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

function highlightClass(highlight: KinshipSpotlightNode["highlight"]) {
  if (highlight === "anchor") return "border-gold bg-gold/20 text-ink";
  if (highlight === "correct") return "border-forest bg-forest/25 text-ink";
  if (highlight === "distractor") return "border-line bg-cream/30 text-muted opacity-70";
  if (highlight === "ancestor") return "border-gold/70 bg-paper text-gold";
  return "border-line bg-paper/60 text-muted";
}

function MiniCladogram({
  nodes,
  copy,
}: {
  nodes: KinshipSpotlightNode[];
  copy: MemoryCopy;
}) {
  if (nodes.length === 0) return null;
  const ancestor = nodes.find((node) => node.highlight === "ancestor") ?? nodes[0];
  const tips = nodes.filter((node) => node.id !== ancestor.id);
  return (
    <div className="kinship-spotlight rounded-2xl border border-line bg-[linear-gradient(165deg,#15201b_0%,#1c2a23_55%,#121a16_100%)] p-3">
      <p className="text-[10px] font-semibold tracking-[0.14em] text-gold uppercase">{copy.spotlight}</p>
      <p className="mt-1 text-[11px] text-muted">{copy.spotlightHint}</p>
      <div className="mt-3 flex flex-col items-center gap-2">
        <span
          className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${highlightClass(ancestor.highlight)}`}
        >
          {ancestor.name}
          <span className="ml-1 font-normal opacity-70">· {ancestor.rank}</span>
        </span>
        <span className="kinship-stem h-5 w-px bg-gold/40" aria-hidden="true" />
        <div className="flex w-full flex-wrap justify-center gap-2">
          {tips.map((node) => (
            <span
              key={node.id}
              className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold ${highlightClass(node.highlight)}`}
            >
              {node.name}
              <span className="mt-0.5 block text-[9px] font-normal tracking-wide uppercase opacity-70">
                {node.rank}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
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
  const [showSpotlight, setShowSpotlight] = useState(false);
  const [shareNote, setShareNote] = useState("");
  const [seen, setSeen] = useState<MemoryFruit[]>([]);
  const [shareOpen, setShareOpen] = useState(false);
  const [sharePayload, setSharePayload] = useState<ShareCardPayload | null>(null);
  const shareCopy = shareCardCopy[locale];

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
    setShowSpotlight(false);
    setShareNote("");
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
    setShowSpotlight(true);
    setPhase("reveal");
  }

  function goNext() {
    if (index + 1 >= total) {
      setPhase("done");
      return;
    }
    setIndex((value) => value + 1);
    setPickedId(null);
    setShowSpotlight(false);
    setPhase("ask");
  }

  function openGameShare() {
    const nextStars = starFromScore(correctCount, Math.max(1, total), bestStreak);
    const nextRank = rankLabel(copy, correctCount, Math.max(1, total));
    setSharePayload({
      kind: "game",
      eyebrow: copy.hubAdvanced,
      title: copy.advancedTitle,
      rank: nextRank,
      stars: nextStars,
      streak: bestStreak,
      scoreLine: `${correctCount}/${Math.max(1, total)} · ${copy.streak} ${bestStreak}`,
      fruits: seen.slice(0, 3).map((fruit) => ({
        name: memoryCommonName(fruit, locale as UiLang),
        imageUrl: shareFruitImageUrl(fruit.scientificName, [fruit.imageUrl]) || fruit.imageUrl,
      })),
      brand: shareCopy.brandMemory,
    });
    setShareOpen(true);
    trackAction("memory_share", { path: "/memory", meta: { via: "open_card", mode: "kinship" } });
  }

  const stars = starFromScore(correctCount, Math.max(1, total), bestStreak);
  const rank = rankLabel(copy, correctCount, Math.max(1, total));

  if (poolSize < 6) {
    return <p className="mt-6 text-sm text-muted">{copy.empty}</p>;
  }

  if (phase === "intro") {
    return (
      <section className="mt-5 rounded-[1.5rem] border border-line bg-paper/80 p-5 sm:p-6">
        <p className="text-xs font-semibold tracking-[0.16em] text-gold uppercase">{copy.hubAdvanced}</p>
        <h2 className="mt-1 text-2xl font-semibold text-ink">{copy.advancedTitle}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{copy.advancedLead}</p>
        <ul className="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-3">
          <li className="rounded-2xl border border-line bg-cream/40 px-3 py-2">
            {KINSHIP_ROUND_SIZE} {copy.questionOf.toLowerCase()}
          </li>
          <li className="rounded-2xl border border-line bg-cream/40 px-3 py-2">{copy.streak}</li>
          <li className="rounded-2xl border border-line bg-cream/40 px-3 py-2">{copy.spotlight}</li>
        </ul>
        <button
          type="button"
          onClick={startRound}
          className="mt-5 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-paper shadow-[0_12px_28px_-14px_rgba(249,115,22,0.8)]"
        >
          {copy.advancedPlay}
        </button>
      </section>
    );
  }

  if (phase === "done") {
    return (
      <section className="mt-5 rounded-[1.75rem] border border-line bg-cream p-5 shadow-[0_24px_50px_-34px_rgba(0,0,0,0.75)] sm:p-6">
        <p className="text-xs font-semibold tracking-[0.16em] text-gold uppercase">{copy.advancedWinTitle}</p>
        <h2 id={titleId} className="mt-1 text-2xl font-semibold text-ink">
          {"★".repeat(stars)}
          <span className="text-muted">{"☆".repeat(3 - stars)}</span>
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{copy.advancedWinLead}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <Stat label={copy.score} value={`${correctCount}/${total}`} />
          <Stat label={copy.streak} value={String(bestStreak)} />
          <Stat label={copy.rank} value={rank} />
          <Stat label={copy.stars} value={`${stars}/3`} />
        </div>
        <h3 className="mt-5 text-xs font-semibold tracking-[0.12em] text-muted uppercase">{copy.taxaSeen}</h3>
        <ul className="mt-2 max-h-56 space-y-2 overflow-y-auto">
          {seen.map((fruit) => (
            <li
              key={fruit.id}
              className="flex items-center gap-3 rounded-2xl border border-line bg-paper/70 px-3 py-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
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
                    meta: { where: "kinship_win" },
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
            onClick={openGameShare}
            className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper"
          >
            {copy.share}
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
          <button
            type="button"
            onClick={startRound}
            className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-muted"
          >
            {copy.advancedNew}
          </button>
        </div>
        {shareNote ? <p className="mt-3 text-xs text-gold">{shareNote}</p> : null}
        <p className="mt-3 text-[11px] text-muted">{site.footer.sister}</p>
        <ShareCardModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          payload={sharePayload}
          sharePath={`/memory?lang=${locale}`}
          analyticsLabel="memory_share_card"
          analyticsMeta={{ hub: "advanced", mode: "kinship" }}
        />
      </section>
    );
  }

  if (!question) {
    return (
      <section className="mt-5 rounded-[1.5rem] border border-line bg-paper/80 p-5">
        <p className="text-sm text-muted">{copy.empty}</p>
        <button
          type="button"
          onClick={startRound}
          className="mt-4 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper"
        >
          {copy.advancedPlay}
        </button>
      </section>
    );
  }

  const answered = phase === "reveal";
  const pickedOk = pickedId === question.correctId;

  return (
    <section className="mt-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-gold uppercase">
            {copy.questionOf} {index + 1}/{total}
          </p>
          <h2 className="mt-1 text-xl font-semibold text-ink sm:text-2xl">
            {questionText(copy, question.kind)}
          </h2>
          <p className="mt-1 text-sm text-muted">{copy.pickOne}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Stat label={copy.score} value={`${correctCount}/${total}`} />
          <Stat label={copy.streak} value={String(streak)} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[14rem_1fr]">
        <article className="overflow-hidden rounded-[1.5rem] border border-line bg-paper shadow-[0_18px_36px_-28px_rgba(0,0,0,0.8)]">
          <div className="aspect-square w-full">
            <MemoryCardImage
              src={question.anchor.imageUrl}
              alt={memoryCommonName(question.anchor, locale as UiLang)}
              title={memoryCommonName(question.anchor, locale as UiLang)}
            />
          </div>
          <div className="p-3">
            <p className="text-sm font-semibold text-ink">
              {memoryCommonName(question.anchor, locale as UiLang)}
            </p>
            <p className="text-xs italic text-muted">{question.anchor.scientificName}</p>
            {question.anchor.family ? (
              <p className="mt-1 text-[11px] text-muted">
                {copy.family}: {question.anchor.family}
              </p>
            ) : null}
          </div>
        </article>

        <div>
          <ul className="grid gap-2 sm:grid-cols-2">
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
                <li key={option.fruit.id}>
                  <button
                    type="button"
                    disabled={answered}
                    onClick={() => onPick(option.fruit.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition ${ring}`}
                  >
                    <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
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
                      <span className="block truncate text-xs italic text-muted">
                        {option.fruit.scientificName}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {answered ? (
            <div className="mt-4 space-y-3">
              <p
                className={`text-sm font-semibold ${pickedOk ? "text-gold" : "text-amber-200/90"}`}
              >
                {pickedOk ? copy.correct : copy.wrong}
                <span className="mt-1 block font-normal text-muted">{whyText(copy, question)}</span>
              </p>

              {!showSpotlight ? (
                <button
                  type="button"
                  onClick={() => setShowSpotlight(true)}
                  className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-forest"
                >
                  {copy.seeSpotlight}
                </button>
              ) : (
                <MiniCladogram nodes={question.spotlight} copy={copy} />
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={goNext}
                  className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper"
                >
                  {index + 1 >= total ? copy.advancedWinTitle : copy.nextQuestion}
                </button>
                <Link
                  href={cladogramFruitUrl(question.anchor.scientificName, locale as UiLang)}
                  onClick={() =>
                    trackAction("memory_cladogram_click", {
                      path: "/memory",
                      target: question.anchor.scientificName,
                      meta: { mode: "kinship" },
                    })
                  }
                  className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest"
                >
                  {copy.openClade}
                </Link>
                <a
                  href={floraSpotterFruitUrl(question.anchor.scientificName)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    trackAction("memory_floraspotter_click", {
                      path: "/memory",
                      target: question.anchor.scientificName,
                      meta: { mode: "kinship" },
                    })
                  }
                  className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-muted"
                >
                  {copy.openFlora}
                </a>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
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
