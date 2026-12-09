"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LeafMark } from "@/components/LeafMark";
import { usePrefs } from "@/components/Preferences";
import { ShareCardModal } from "@/components/ShareCardModal";
import { trackAction } from "@/lib/analytics";
import { lineageOf } from "@/lib/cladogram-layout";
import { markColor } from "@/lib/familyColor";
import { resolveTaxonQuery } from "@/lib/cladogramData";
import type { LexiconExplanation } from "@/lib/lexiconCatalog";
import { matchesLocale } from "@/lib/proseLanguage";
import type { ShareCardPayload } from "@/lib/shareCardCanvas";
import { shareCardCopy } from "@/lib/shareCardI18n";
import { shareFruitImageUrl } from "@/lib/fruitMemoryPool";
import { synonymsOfAccepted } from "@/lib/taxonSynonyms";
import { mergeProfileSections, profileSectionText } from "@/lib/taxonProfiles";
import {
  commonName,
  italicName,
  textByLang,
  taxonById,
  taxonImage,
  type LangText,
  type TaxonRank,
  type UiLang,
  type TaxonRecord,
} from "@/lib/cladogramData";

type PortraitImage = { url: string; source: "Wikipedia" | "GBIF" };
type PortraitHit = { url: string; source: "Wikipedia" | "GBIF"; images: PortraitImage[] };
type DossierSectionId =
  | "morphology"
  | "leaves"
  | "flowers"
  | "fruit"
  | "seeds"
  | "distribution"
  | "habitat"
  | "climate"
  | "light"
  | "water"
  | "temperature"
  | "substrate"
  | "use"
  | "care";
type DossierSection = { id: DossierSectionId; text: string };

/** FloraSpotter-Karte: `view=map` plus `search` mit dem nackten wissenschaftlichen Namen. */
function floraSpotterMapUrl(name: string) {
  const bare = name
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const parts = bare.split(" ");
  const genus = parts[0] ?? "";
  const epithet = parts[1] ?? "";
  let term = bare;
  if (/^[A-Z]/.test(genus) && /^[a-z]/.test(epithet)) {
    const rank = parts[2]?.replace(/\.$/, "").toLowerCase();
    const infra = parts[3] ?? "";
    term =
      (rank === "subsp" || rank === "ssp" || rank === "var" || rank === "subvar" || rank === "f") && /^[a-z]/.test(infra)
        ? `${genus} ${epithet} ${parts[2]} ${infra}`
        : `${genus} ${epithet}`;
  }
  if (term.length < 2) return "";
  return `https://www.floraspotter.com/app?view=map&search=${encodeURIComponent(term)}`;
}

function GatheringStatus({ label }: { label: string }) {
  return (
    <div
      className="flex animate-pulse items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3"
      role="status"
      aria-live="polite"
    >
      <span
        className="inline-block h-7 w-7 shrink-0 animate-spin rounded-full border-4 border-red-200 border-t-red-600 text-red-600"
        aria-hidden="true"
      />
      <span className="text-sm font-semibold leading-snug text-red-600">{label} …</span>
    </div>
  );
}

function AnalysisProgress({ labels }: { labels: readonly string[] }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setStep((value) => (value + 1) % Math.max(1, labels.length)), 2800);
    return () => window.clearInterval(timer);
  }, [labels]);
  const width = [32, 64, 88][Math.min(step, 2)] ?? 88;
  return (
    <div className="rounded-2xl border border-[#c5e0d0] bg-white px-4 py-3" role="status" aria-live="polite">
      <p className="text-sm font-medium text-[#163328]">{labels[step] ?? labels[0]}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#d7eee2]" aria-hidden="true">
        <div className="h-full rounded-full bg-[#0c6e42] transition-[width] duration-700 ease-out" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

function analysisSections(
  analysis: LexiconExplanation["analysis"],
  titles: { taxonomy: string; traits: string; care: string; use: string; rarity: string },
  locale: string,
) {
  if (!analysis) return [];
  return (
    [
      ["taxonomy", titles.taxonomy, analysis.taxonomy],
      ["traits", titles.traits, analysis.traits],
      ["care", titles.care, analysis.care],
      ["use", titles.use, analysis.use],
      ["rarity", titles.rarity, analysis.rarity],
    ] as const
  ).flatMap(([id, title, text]) => (text && matchesLocale(text, locale) ? [{ id, title, text }] : []));
}

function FloraSpotterLink({ name, label, hint, onOpen }: { name: string; label: string; hint: string; onOpen?: () => void }) {
  const href = floraSpotterMapUrl(name);
  if (!href) return null;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm leading-relaxed text-[#3d5c4c]">{hint}</p>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={() => onOpen?.()}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#0c6e42] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#148554]"
      >
        {label}
      </a>
    </div>
  );
}

const portraitMemory = new Map<string, PortraitHit | null>();
const portraitWaiters = new Map<string, Promise<PortraitHit | null>>();
let portraitInflight = 0;
const portraitQueue: Array<() => void> = [];

function pumpPortraits() {
  while (portraitInflight < 12 && portraitQueue.length > 0) {
    const job = portraitQueue.shift();
    if (job) job();
  }
}

function portraitKey(name: string) {
  return `v3:${name.toLowerCase()}`;
}

function loadPortrait(name: string) {
  const key = portraitKey(name);
  if (portraitMemory.has(key)) return Promise.resolve(portraitMemory.get(key) ?? null);
  const existing = portraitWaiters.get(key);
  if (existing) return existing;
  let resolveHit: (hit: PortraitHit | null) => void = () => {};
  const promise = new Promise<PortraitHit | null>((resolve) => {
    resolveHit = resolve;
  });
  portraitWaiters.set(key, promise);
  portraitQueue.push(() => {
    portraitInflight += 1;
    fetch(`/api/taxon-portrait?name=${encodeURIComponent(name)}&v=3`, { signal: AbortSignal.timeout(5000) })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { url?: unknown; source?: unknown; images?: unknown } | null) => {
        const source = data?.source === "Wikipedia" || data?.source === "GBIF" ? data.source : null;
        const images: PortraitImage[] = Array.isArray(data?.images)
          ? data.images.flatMap((item) => {
              if (!item || typeof item !== "object") return [];
              const image = item as { url?: unknown; source?: unknown };
              if (typeof image.url !== "string") return [];
              if (image.source !== "Wikipedia" && image.source !== "GBIF") return [];
              return [{ url: image.url, source: image.source }];
            })
          : [];
        const hit: PortraitHit | null =
          typeof data?.url === "string" && source
            ? { url: data.url, source, images: images.length > 0 ? images : [{ url: data.url, source }] }
            : null;
        portraitMemory.set(key, hit);
        resolveHit(hit);
      })
      .catch(() => {
        portraitMemory.set(key, null);
        resolveHit(null);
      })
      .finally(() => {
        portraitInflight -= 1;
        portraitWaiters.delete(key);
        pumpPortraits();
      });
  });
  pumpPortraits();
  return promise;
}

const PORTRAIT_RANKS = new Set<TaxonRank>(["clade", "family", "subfamily", "genus", "species"]);

export function useTaxonPortrait(name: string, enabled: boolean) {
  const key = portraitKey(name);
  const [hit, setHit] = useState<PortraitHit | null>(() => portraitMemory.get(key) ?? null);
  const [settled, setSettled] = useState(() => portraitMemory.has(key));
  useEffect(() => {
    if (!enabled) return;
    if (portraitMemory.has(key)) {
      setHit(portraitMemory.get(key) ?? null);
      setSettled(true);
      return;
    }
    let cancel = false;
    setSettled(false);
    loadPortrait(name).then((next) => {
      if (cancel) return;
      setHit(next);
      setSettled(true);
    });
    return () => {
      cancel = true;
    };
  }, [enabled, key, name]);
  return { hit, settled };
}

function useModalPortrait(name: string, enabled: boolean) {
  const key = portraitKey(name);
  const [hit, setHit] = useState<PortraitHit | null>(() => (portraitMemory.has(key) ? portraitMemory.get(key) ?? null : null));
  const [settled, setSettled] = useState(() => !enabled || portraitMemory.has(key));
  useEffect(() => {
    if (!enabled || !name) {
      setSettled(true);
      return;
    }
    if (portraitMemory.has(key)) {
      setHit(portraitMemory.get(key) ?? null);
      setSettled(true);
      return;
    }
    let cancel = false;
    setHit(null);
    setSettled(false);
    const watchdog = window.setTimeout(() => {
      if (!cancel) setSettled(true);
    }, 5000);
    loadPortrait(name).then((next) => {
      if (cancel) return;
      window.clearTimeout(watchdog);
      setHit(next);
      setSettled(true);
    });
    return () => {
      cancel = true;
      window.clearTimeout(watchdog);
    };
  }, [enabled, key, name]);
  return { hit, settled };
}

function ModalImage({
  pending,
  src,
  alt,
  pendingLabel,
  emptyLabel,
  onError,
}: {
  pending: boolean;
  src?: string;
  alt: string;
  pendingLabel: string;
  emptyLabel: string;
  onError?: () => void;
}) {
  const [phase, setPhase] = useState<"load" | "ready" | "error">(src ? "load" : "error");
  const seenSrc = useRef(src);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;
  if (seenSrc.current !== src) {
    seenSrc.current = src;
    setPhase(src ? "load" : "error");
  }
  useEffect(() => {
    if (!src || phase !== "load") return;
    const timer = window.setTimeout(() => {
      setPhase((current) => (current === "load" ? "error" : current));
      onErrorRef.current?.();
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [phase, src]);
  const waiting = pending || Boolean(src && phase === "load");
  const showImage = Boolean(src) && phase === "ready";
  return (
    <div className="relative">
      {!showImage ? (
        <p role="status" aria-live="polite" className="flex items-center gap-2 text-sm text-[#3d5c4c]">
          {waiting ? (
            pendingLabel
          ) : (
            <>
              <LeafMark className="h-5 w-5 shrink-0 text-[#0c6e42]" />
              {emptyLabel}
            </>
          )}
        </p>
      ) : null}
      {src && phase !== "error" ? (
        <img
          src={src}
          alt={showImage ? alt : ""}
          className={
            showImage
              ? "aspect-[4/3] w-full rounded-3xl border border-[#c5e0d0] object-cover opacity-100 transition-opacity duration-300"
              : "pointer-events-none absolute h-px w-px opacity-0"
          }
          onLoad={() => setPhase("ready")}
          onError={() => {
            setPhase("error");
            onError?.();
          }}
        />
      ) : null}
    </div>
  );
}

export function TaxonPortrait({
  taxon,
  size,
  caption,
  label,
  onOpen,
  accent,
  stem = 0,
  pulse = false,
  pulseTone = "search",
  direct = false,
  eager = false,
}: {
  taxon: TaxonRecord;
  size: number;
  caption?: string;
  label: string;
  onOpen: () => void;
  accent?: string | null;
  stem?: number;
  pulse?: boolean;
  pulseTone?: "search" | "graft";
  direct?: boolean;
  eager?: boolean;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const watchRef = useRef<IntersectionObserver | null>(null);
  const [near, setNear] = useState(eager);
  if (eager && !near) setNear(true);
  const [failed, setFailed] = useState(false);
  const [localBroken, setLocalBroken] = useState(false);
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState(false);
  const color = accent ?? markColor(taxon.id) ?? "var(--line)";
  const local = taxonImage(taxon);
  const eligible = PORTRAIT_RANKS.has(taxon.rank);
  const lookup = useTaxonPortrait(taxon.name, near && eligible && (!local || localBroken));
  const remote = lookup.hit;
  const urls: string[] = [];
  if (local && !localBroken) urls.push(local);
  if (remote) {
    if (!urls.includes(remote.url)) urls.push(remote.url);
    for (const image of remote.images) {
      if (!urls.includes(image.url)) urls.push(image.url);
    }
  }
  const seenTaxon = useRef(taxon.id);
  if (seenTaxon.current !== taxon.id) {
    seenTaxon.current = taxon.id;
    if (step) setStep(0);
    if (failed) setFailed(false);
    if (localBroken) setLocalBroken(false);
    if (shown) setShown(false);
  }
  const src = failed ? undefined : urls[step];
  const seenSrc = useRef(src);
  if (seenSrc.current !== src) {
    seenSrc.current = src;
    if (shown) setShown(false);
  }
  const waitingRemote = eligible && near && (!local || localBroken) && !lookup.settled;
  const pending = !failed && !src && waitingRemote;
  const visible = !failed && (Boolean(src) || pending);
  const loading = pending || (Boolean(src) && !shown && !failed);
  function watch(node: HTMLElement | null) {
    watchRef.current?.disconnect();
    watchRef.current = null;
    if (!node) return;
    let root: HTMLElement | null = node.parentElement;
    while (root && root !== document.body) {
      const style = getComputedStyle(root);
      if (/(auto|scroll|hidden)/.test(style.overflowX) || /(auto|scroll|hidden)/.test(style.overflowY)) break;
      root = root.parentElement;
    }
    if (root === document.body) root = null;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNear(true);
      },
      { root, rootMargin: "320px 720px" },
    );
    observer.observe(node);
    watchRef.current = observer;
  }
  useEffect(() => () => watchRef.current?.disconnect(), []);
  if (!visible) {
    if (!eligible || local || failed || lookup.settled) return null;
    return <span ref={watch} className="pointer-events-none absolute h-px w-px overflow-hidden" aria-hidden="true" />;
  }
  return (
    <button
      ref={(node) => {
        buttonRef.current = node;
        watch(node);
      }}
      type="button"
      title={taxon.name}
      aria-label={label}
      data-portrait={taxon.id}
      onPointerDown={(event) => {
        const startX = event.clientX;
        const startY = event.clientY;
        let moved = false;
        const move = (next: PointerEvent) => {
          if (Math.hypot(next.clientX - startX, next.clientY - startY) > 12) moved = true;
        };
        const up = () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          buttonRef.current?.toggleAttribute("data-swiped", moved);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (direct) {
          onOpen();
          return;
        }
        if (buttonRef.current?.hasAttribute("data-swiped")) {
          buttonRef.current.removeAttribute("data-swiped");
          return;
        }
        if (event.detail === 0) onOpen();
      }}
      className="pointer-events-auto relative flex flex-col items-center"
      style={{ width: size }}
    >
      <span className="relative block" style={{ width: size, height: size }}>
        <span
          className={`flex items-center justify-center overflow-hidden rounded-xl border-2 bg-cream shadow-sm${pulse ? (pulseTone === "graft" ? " graft-pulse-frame" : " search-pulse-frame") : ""}`}
          style={{ width: size, height: size, borderColor: pulse && pulseTone === "graft" ? "#fff" : color, ["--pulse" as string]: pulse && pulseTone === "graft" ? "#fff" : color }}
        >
          {src ? (
            <img
              src={src}
              alt=""
              className={`h-full w-full object-cover transition-opacity duration-200 ${shown ? "opacity-100" : "opacity-0"}`}
              ref={(node) => {
                if (node?.complete && node.naturalWidth > 0) setShown(true);
              }}
              onLoad={() => setShown(true)}
              onError={() => {
                setShown(false);
                if (local && !localBroken && urls[step] === local) {
                  setLocalBroken(true);
                  setStep(0);
                  return;
                }
                if (step + 1 < urls.length) {
                  setStep((value) => value + 1);
                  return;
                }
                setFailed(true);
              }}
            />
          ) : null}
          {loading ? (
            <span className="portrait-load" aria-hidden="true">
              <span />
            </span>
          ) : null}
        </span>
        {stem > 0 ? (
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-full w-px -translate-x-1/2"
            style={{ height: stem, background: color }}
          />
        ) : null}
      </span>
      {shown && caption ? (
        <span
          className="mt-0.5 w-full truncate text-center text-[10px] font-semibold leading-tight text-forest"
          style={{ fontStyle: italicName(taxon.rank) ? "italic" : "normal" }}
        >
          {caption}
        </span>
      ) : null}
    </button>
  );
}

function useTaxonDossier(name: string, lang: string) {
  const [sections, setSections] = useState<DossierSection[]>([]);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!name) {
      setSections([]);
      setSettled(true);
      return;
    }
    let cancel = false;
    setSections([]);
    setSettled(false);
    const watchdog = window.setTimeout(() => {
      if (!cancel) setSettled(true);
    }, 6000);
    fetch(`/api/taxon-dossier?name=${encodeURIComponent(name)}&lang=${encodeURIComponent(lang)}&v=5`, {
      signal: AbortSignal.timeout(6000),
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { sections?: DossierSection[] } | null) => {
        if (cancel) return;
        const allowed = new Set<DossierSectionId>([
          "morphology",
          "leaves",
          "flowers",
          "fruit",
          "seeds",
          "distribution",
          "habitat",
          "climate",
          "light",
          "water",
          "temperature",
          "substrate",
          "use",
          "care",
        ]);
        const next = Array.isArray(data?.sections)
          ? data.sections.flatMap((item) =>
              item && allowed.has(item.id) && typeof item.text === "string" ? [{ id: item.id, text: item.text }] : [],
            )
          : [];
        setSections(next);
      })
      .catch(() => {
        if (!cancel) setSections([]);
      })
      .finally(() => {
        window.clearTimeout(watchdog);
        if (!cancel) setSettled(true);
      });
    return () => {
      cancel = true;
      window.clearTimeout(watchdog);
    };
  }, [lang, name]);
  return { sections, settled };
}

function localeProse(locale: string, localized: LangText | undefined, german?: string) {
  const lang = (["de", "en", "pt", "es", "fr", "it"] as const).find((code) => code === locale) as UiLang | undefined;
  const pick = (code: UiLang) => localized?.[code]?.trim() || undefined;
  if (lang) {
    const own = pick(lang);
    if (own) return own;
  }
  if (locale === "de") return german?.trim() || pick("en");
  return pick("en") || pick("de") || german?.trim() || undefined;
}

function brief(text: string | undefined, max = 160) {
  if (!text) return undefined;
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return undefined;
  if (clean.length <= max) return clean;
  const end = clean.lastIndexOf(" ", max);
  return `${clean.slice(0, end > 60 ? end : max).trim()}…`;
}

function Section({ title, children }: { title: string; children: string }) {
  return (
    <section>
      <h3 className="text-xs font-semibold tracking-[0.12em] text-[#0c5c38] uppercase">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[#1d3b2c]">{children}</p>
    </section>
  );
}

function foldProse(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sameStory(candidate: string, prior: string) {
  const next = foldProse(candidate);
  const item = foldProse(prior);
  if (!next || !item) return false;
  if (next === item) return true;
  const [short, long] = next.length < item.length ? [next, item] : [item, next];
  if (short.length < 24 || !long.includes(short)) return false;
  return short.length / long.length > 0.62;
}

function dropAreaSentences(text: string) {
  return text
    .split(/(?<=[.!?])\s+/)
    .filter(
      (part) =>
        !/^(das areal umfasst|the range includes|a área inclui|a area inclui|el área incluye|el area incluye|l['’]aire comprend|l['’]areale (include|comprende))\b/i.test(
          part.trim(),
        ),
    )
    .join(" ")
    .trim();
}

function freshProse(text: string, seen: string[]) {
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const pieces = parts.length > 0 ? parts : [text.trim()];
  return pieces.filter((part) => !seen.some((item) => sameStory(part, item))).join(" ");
}

function distinctSections<T extends { text?: string }>(sections: T[], prior: string[]) {
  const seen = [...prior];
  const kept: T[] = [];
  for (const section of sections) {
    const text = freshProse(section.text ?? "", seen).trim();
    if (!text) continue;
    kept.push({ ...section, text });
    seen.push(text);
  }
  return kept;
}

export function PlantDetailModal({
  taxonId = null,
  explanation = null,
  loading = false,
  notice = null,
  hint = null,
  title,
  onClose,
  onShowExternal,
}: {
  taxonId?: string | null;
  explanation?: LexiconExplanation | null;
  loading?: boolean;
  notice?: string | null;
  hint?: string | null;
  title?: string;
  onClose: () => void;
  onShowExternal?: () => void;
}) {
  const { locale, t } = usePrefs();
  const titleId = useId();
  const lookupName = explanation?.term || title || "";
  const named = !taxonId && lookupName ? resolveTaxonQuery(lookupName) : null;
  const taxon = (taxonId ? taxonById(taxonId) : undefined) ?? (named?.exact ? named.taxon ?? undefined : undefined);
  const [failed, setFailed] = useState(false);
  const [shot, setShot] = useState(0);
  const [lexicon, setLexicon] = useState<LexiconExplanation | null>(null);
  const [lexiconPending, setLexiconPending] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [sharePayload, setSharePayload] = useState<ShareCardPayload | null>(null);
  const [sharePath, setSharePath] = useState("/kladogramm");
  const shareCopy = shareCardCopy[locale];

  function openTaxonShare(opts: {
    common: string;
    scientific: string;
    family?: string;
    origin?: string;
    imageUrl?: string;
  }) {
    setSharePayload({
      kind: "discovery",
      commonName: opts.common,
      scientificName: opts.scientific,
      family: opts.family,
      origin: opts.origin,
      imageUrl: opts.imageUrl,
      brand: shareCopy.brandSite,
    });
    setSharePath(
      `/kladogramm?taxon=${encodeURIComponent(opts.scientific)}&lang=${locale}`,
    );
    setShareOpen(true);
    trackAction("taxon_share_card", {
      path: typeof window !== "undefined" ? window.location.pathname : "/kladogramm",
      target: opts.scientific,
      meta: { via: "open_discovery_card" },
    });
  }
  const local = taxon ? taxonImage(taxon) : undefined;
  const portraitName = taxon?.name || lookupName;
  const portrait = useModalPortrait(
    portraitName,
    Boolean(portraitName && (!local || failed) && (!taxon || PORTRAIT_RANKS.has(taxon.rank))),
  );
  const remote = portrait.hit;
  const dossierState = useTaxonDossier(portraitName, locale);
  const dossier = mergeProfileSections(portraitName, locale, dossierState.sections);
  useEffect(() => {
    setFailed(false);
    setShot(0);
  }, [taxonId, lookupName]);
  useEffect(() => {
    const plant = taxon;
    const name = plant?.name?.trim();
    if (!plant || !name) {
      setLexiconPending(false);
      return;
    }
    let cancel = false;
    setLexicon(null);
    setLexiconPending(true);
    const apply = (data: LexiconExplanation | null) => {
      if (!cancel) setLexicon(data && typeof data.definition === "string" ? data : null);
    };
    const id = plant.id.length <= 40 ? plant.id : undefined;
    const readJson = (response: Response) => (response.ok ? response.json() : null);
    const posted = fetch("/api/lexicon-lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: name, locale, id }),
      signal: AbortSignal.timeout(5000),
    })
      .then(readJson)
      .catch(() => null);
    const cached = fetch(`/api/lexicon-lookup?q=${encodeURIComponent(name)}&locale=${encodeURIComponent(locale)}`, {
      signal: AbortSignal.timeout(5000),
    })
      .then(readJson)
      .catch(() => null);
    const watchdog = window.setTimeout(() => {
      if (!cancel) setLexiconPending(false);
    }, 6000);
    void (async () => {
      const fresh = (await posted) as LexiconExplanation | null;
      if (cancel) return;
      if (fresh && typeof fresh.definition === "string") {
        apply(fresh);
        window.clearTimeout(watchdog);
        setLexiconPending(false);
        return;
      }
      apply((await cached) as LexiconExplanation | null);
      if (!cancel) {
        window.clearTimeout(watchdog);
        setLexiconPending(false);
      }
    })();
    return () => {
      cancel = true;
      window.clearTimeout(watchdog);
    };
  }, [locale, taxon?.id, taxon?.name]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  if (!taxon) {
    const keep = (value?: string) => (value && matchesLocale(value, locale) ? value : undefined);
    const externalImages = explanation?.images?.length
      ? explanation.images
      : explanation?.imageUrl
        ? [{ url: explanation.imageUrl, alt: explanation.imageAlt }]
        : [];
    const remoteShots = remote?.images?.length ? remote.images : remote ? [{ url: remote.url, source: remote.source }] : [];
    const pictures = externalImages.length
      ? externalImages.map((image) => ({ url: image.url, source: undefined as string | undefined }))
      : remoteShots.map((image) => ({ url: image.url, source: image.source }));
    const picture = pictures[Math.min(shot, Math.max(0, pictures.length - 1))];
    const profile = explanation?.profile;
    const externalCards = [
      profile?.family ? { label: t.lexicon.dossier.family, value: profile.family } : null,
      profile?.distribution && keep(profile.distribution) ? { label: t.lexicon.dossier.distribution, value: profile.distribution } : null,
      profile?.size && keep(profile.size) ? { label: t.lexicon.dossier.size, value: profile.size } : null,
      typeof profile?.acceptedSpecies === "number" ? { label: t.lexicon.dossier.accepted, value: String(profile.acceptedSpecies) } : null,
    ].filter((card): card is { label: string; value: string } => Boolean(card && matchesLocale(card.value, locale)));
    const sectionTitle: Record<string, string> = {
      morphology: t.panel.description,
      leaves: t.panel.leaves,
      flowers: t.panel.flowers,
      fruit: t.panel.fruit,
      seeds: t.panel.seeds,
      distribution: t.panel.distribution,
      habitat: t.panel.habitat,
      climate: t.panel.climate,
      light: t.panel.light,
      water: t.panel.water,
      temperature: t.panel.temperature,
      substrate: t.panel.substrate,
      use: t.panel.use,
      care: t.panel.care,
    };
    const wikiFields = dossier
      .filter((section) => matchesLocale(section.text, locale))
      .map((section) => ({ id: section.id, title: sectionTitle[section.id] ?? section.id, text: section.text }));
    const proseFields = [
      { id: "description", title: t.panel.description, text: keep(explanation?.definition) },
      { id: "placement", title: t.lexicon.sections.placement, text: keep(explanation?.context) },
      {
        id: "examples",
        title: t.lexicon.sections.examples,
        text: explanation?.examples.filter((item) => matchesLocale(item, locale)).join(" "),
      },
      ...wikiFields,
    ].filter((field) => field.text && field.text.trim().length > 0);
    const spokenAnalysis = distinctSections(
      analysisSections(explanation?.analysis, t.lexicon.analysis, locale),
      externalCards.map((card) => card.value),
    );
    const rangeShown = externalCards.some((card) => card.label === t.lexicon.dossier.distribution);
    const spokenFields = distinctSections(
      proseFields
        .filter((field) => spokenAnalysis.length === 0 || !["description", "placement", "examples"].includes(field.id))
        .map((field) =>
          rangeShown && ["description", "placement", "examples"].includes(field.id)
            ? { ...field, text: dropAreaSentences(field.text ?? "") }
            : field,
        ),
      [...externalCards.map((card) => card.value), ...spokenAnalysis.map((section) => section.text)],
    );
    const heading = explanation?.term || title || lookupName;
    return (
      <div
        className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/55 px-3 pt-16 pb-4 sm:px-6 sm:pt-20"
        onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-busy={loading}
          aria-labelledby={titleId}
          className="mt-1 flex h-[min(42rem,calc(100dvh-6.5rem))] w-full max-w-2xl flex-col overflow-hidden rounded-[1.75rem] border border-[#c5e0d0] bg-[#f7fbf6] text-[#163328] shadow-[0_28px_70px_-20px_rgba(10,42,28,0.45)]"
        >
          <div className="flex items-start justify-between gap-3 border-b border-[#d5e7dc] px-5 py-4">
            <div className="min-w-0">
              <p className="inline-flex items-center rounded-full bg-[#dff6e9] px-2.5 py-1 text-xs font-semibold tracking-[0.14em] text-[#0c5c38] uppercase">{t.lexicon.modalLabel}</p>
              <h2 id={titleId} className={`mt-2 text-2xl font-semibold tracking-tight text-balance text-[#10281c] ${explanation?.italic ? "italic" : ""}`}>
                {heading}
              </h2>
            </div>
            <button type="button" onClick={onClose} className="shrink-0 rounded-full border border-[#b7d7c6] bg-white px-3 py-1.5 text-sm font-semibold text-[#0c5c38] hover:border-[#0c5c38] hover:bg-[#e7f6ee]">
              {t.panel.close}
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5 pb-6">
            {loading ? <AnalysisProgress labels={t.lexicon.progress} /> : null}
            {externalCards.length > 0 ? (
              <section className={loading ? "mt-4" : undefined}>
                <h3 className="text-xs font-semibold tracking-[0.12em] text-[#0c5c38] uppercase">{t.lexicon.dossier.profile}</h3>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {externalCards.map((card) => (
                    <div key={card.label} className="rounded-2xl border border-[#c5e0d0] bg-white px-3 py-2.5">
                      <p className="text-xs font-semibold text-[#3d5c4c]">{card.label}</p>
                      <p className="mt-1 text-sm leading-relaxed text-[#1d3b2c]">{card.value}</p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
            <figure className="mt-5">
              <ModalImage
                pending={!picture && !portrait.settled && externalImages.length === 0}
                src={picture?.url}
                alt={heading}
                pendingLabel={t.panel.imageLoading}
                emptyLabel={t.cladogram.noPortrait}
                onError={() => setFailed(true)}
              />
              {picture?.source ? <figcaption className="mt-2 text-xs text-[#3d5c4c]">{picture.source}</figcaption> : null}
              {pictures.length > 1 ? (
                <div className="mt-3 flex gap-2 overflow-x-auto">
                  {pictures.map((image, index) => (
                    <button key={image.url} type="button" onClick={() => setShot(index)} className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${index === Math.min(shot, pictures.length - 1) ? "border-[#0c6e42]" : "border-[#c5e0d0]"}`}>
                      <img src={image.url} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              ) : null}
            </figure>
            {notice ? <p className="mt-4 text-sm text-[#8a5a12]">{notice}</p> : null}
            <div className="mt-5 space-y-4">
              {spokenAnalysis.map((section) => (
                <Section key={section.id} title={section.title}>
                  {section.text}
                </Section>
              ))}
              {spokenFields.map((field) => (
                <Section key={field.id} title={field.title}>
                  {field.text ?? ""}
                </Section>
              ))}
              {explanation?.species?.length ? (
                <Section title={t.lexicon.dossier.species}>{explanation.species.slice(0, 12).join(", ")}</Section>
              ) : null}
              {!loading && !dossierState.settled ? <GatheringStatus label={t.panel.infoGathering} /> : null}
              {!loading && dossierState.settled ? (
                <div className="space-y-3 border-t border-[#d5e7dc] pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      openTaxonShare({
                        common: heading,
                        scientific: heading,
                        family: profile?.family,
                        origin: profile?.distribution,
                        imageUrl: shareFruitImageUrl(heading, [picture?.url]) || undefined,
                      })
                    }
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-[#0c6e42] bg-white px-4 py-2.5 text-sm font-semibold text-[#0c6e42] transition-colors hover:bg-[#e7f6ee]"
                  >
                    {shareCopy.openShare}
                  </button>
                  <FloraSpotterLink name={heading} label={t.panel.showFloraSpotter} hint={t.panel.floraSpotterHint} onOpen={onShowExternal} />
                </div>
              ) : null}
            </div>
          </div>
        </div>
        <ShareCardModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          payload={sharePayload}
          sharePath={sharePath}
          analyticsLabel="taxon_share_card"
        />
      </div>
    );
  }
  const common = commonName(taxon, locale);
  const lineage = lineageOf(taxon.id)
    .map((node) => taxonById(node.id))
    .filter((item): item is TaxonRecord => Boolean(item));
  const family = lineage.find((item) => item.rank === "family");
  const features = localeProse(locale, taxon.descriptions, taxon.summary);
  const growth = localeProse(locale, taxon.growthHabitByLang, taxon.growthHabit);
  const fruit = localeProse(locale, taxon.fruitNotesByLang, taxon.fruitNotes);
  const rank = t.ranks[taxon.rank] ?? taxon.cladeLabel ?? taxon.rank;
  const localName = (["de", "en", "pt", "es", "fr", "it"] as const).includes(locale as UiLang)
    ? textByLang(locale as UiLang, taxon.commonNames)
    : undefined;
  const names = localName && localName !== taxon.name && localName !== common ? [localName] : [];
  const listedSynonyms = [...new Set([...(taxon.synonyms ?? []), ...synonymsOfAccepted(taxon.name)])];
  const wiki = new Map(dossier.map((section) => [section.id, section.text]));
  const lexiconText = (value?: string) => (value && matchesLocale(value, locale) ? value : undefined);
  const lexiconDefinition = lexiconText(lexicon?.definition);
  const description = wiki.get("morphology") || features || lexiconDefinition;
  const fruitText = wiki.get("fruit") ?? fruit;
  const temperature = wiki.get("temperature") ?? taxon.minTempC?.trim();
  const sectionTitle: Record<DossierSectionId, string> = {
    morphology: t.panel.description,
    leaves: t.panel.leaves,
    flowers: t.panel.flowers,
    fruit: t.panel.fruit,
    seeds: t.panel.seeds,
    distribution: t.panel.distribution,
    habitat: t.panel.habitat,
    climate: t.panel.climate,
    light: t.panel.light,
    water: t.panel.water,
    temperature: t.panel.temperature,
    substrate: t.panel.substrate,
    use: t.panel.use,
    care: t.panel.care,
  };
  const fields: { id: string; title: string; text?: string }[] = [
    { id: "description", title: sectionTitle.morphology, text: description },
    { id: "placement", title: t.lexicon.sections.placement, text: lexiconText(lexicon?.context) },
    {
      id: "examples",
      title: t.lexicon.sections.examples,
      text: lexicon?.examples?.filter((item) => matchesLocale(item, locale)).join(" "),
    },
    { id: "growth", title: t.panel.growth, text: growth },
    { id: "leaves", title: sectionTitle.leaves, text: wiki.get("leaves") },
    { id: "flowers", title: sectionTitle.flowers, text: wiki.get("flowers") },
    { id: "fruit", title: sectionTitle.fruit, text: fruitText },
    { id: "seeds", title: sectionTitle.seeds, text: wiki.get("seeds") },
    { id: "origin", title: t.panel.origin, text: taxon.origin?.trim() },
    { id: "distribution", title: sectionTitle.distribution, text: wiki.get("distribution") },
    { id: "habitat", title: sectionTitle.habitat, text: wiki.get("habitat") },
    { id: "climate", title: sectionTitle.climate, text: wiki.get("climate") },
    { id: "light", title: sectionTitle.light, text: wiki.get("light") },
    { id: "water", title: sectionTitle.water, text: wiki.get("water") },
    { id: "temperature", title: sectionTitle.temperature, text: temperature },
    { id: "substrate", title: sectionTitle.substrate, text: wiki.get("substrate") },
    { id: "care", title: sectionTitle.care, text: wiki.get("care") },
    { id: "use", title: sectionTitle.use, text: wiki.get("use") },
  ];
  const familyIndex = lineage.findIndex((item) => item.rank === "family");
  const path = familyIndex >= 0 ? lineage.slice(familyIndex) : lineage;
  const wikiDistribution = wiki.get("distribution");
  const distribution = brief(
    (wikiDistribution && matchesLocale(wikiDistribution, locale) ? wikiDistribution : undefined) ?? taxon.origin?.trim(),
  );
  const habit = brief(growth);
  const lexiconDistribution = lexiconText(lexicon?.profile?.distribution);
  const lexiconSize = lexiconText(lexicon?.profile?.size);
  const cards = [
    family ? { label: t.lexicon.dossier.family, value: family.name } : lexiconText(lexicon?.profile?.family) ? { label: t.lexicon.dossier.family, value: lexiconText(lexicon?.profile?.family) ?? "" } : null,
    distribution ? { label: t.lexicon.dossier.distribution, value: distribution } : lexiconDistribution ? { label: t.lexicon.dossier.distribution, value: lexiconDistribution } : null,
    habit ? { label: t.lexicon.dossier.size, value: habit } : lexiconSize ? { label: t.lexicon.dossier.size, value: lexiconSize } : null,
    typeof lexicon?.profile?.acceptedSpecies === "number"
      ? { label: t.lexicon.dossier.accepted, value: String(lexicon.profile.acceptedSpecies) }
      : null,
  ].filter((card): card is { label: string; value: string } => Boolean(card?.value));
  const shots: { url: string; source?: "Wikipedia" | "GBIF" }[] = [];
  const addShot = (url?: string | null, source?: "Wikipedia" | "GBIF") => {
    if (!url || shots.some((item) => item.url === url)) return;
    shots.push({ url, source });
  };
  if (local && !failed) addShot(local);
  if (!local || failed) {
    for (const image of remote?.images ?? []) addShot(image.url, image.source);
    addShot(remote?.url, remote?.source);
    for (const image of lexicon?.images ?? []) addShot(image.url);
    addShot(lexicon?.imageUrl);
  }
  const current = shots[Math.min(shot, Math.max(0, shots.length - 1))];
  const shownFields = fields.filter(
    (field) => field.text && matchesLocale(field.text, locale) && !(field.id === "growth" && field.text === description),
  );
  const visibleCards = cards.filter((card) => matchesLocale(card.value, locale));
  const rangeShown = visibleCards.some((card) => card.label === t.lexicon.dossier.distribution);
  const plantAnalysis = distinctSections(analysisSections(lexicon?.analysis, t.lexicon.analysis, locale), visibleCards.map((card) => card.value));
  const extraFields = distinctSections(
    shownFields
      .filter(
        (field) =>
          (plantAnalysis.length === 0 || !["description", "placement", "examples"].includes(field.id)) &&
          !(rangeShown && field.id === "distribution"),
      )
      .map((field) =>
        rangeShown && ["description", "placement", "examples"].includes(field.id)
          ? { ...field, text: dropAreaSentences(field.text ?? "") }
          : field,
      ),
    [...visibleCards.map((card) => card.value), ...plantAnalysis.map((section) => section.text)],
  );
  const shownProse = [...visibleCards.map((card) => card.value), ...plantAnalysis.map((section) => section.text), ...extraFields.map((field) => field.text ?? "")];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/55 px-3 pt-16 pb-4 sm:px-6 sm:pt-20"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="mt-1 flex h-[min(42rem,calc(100dvh-6.5rem))] w-full max-w-2xl flex-col overflow-hidden rounded-[1.75rem] border border-[#c5e0d0] bg-[#f7fbf6] text-[#163328] shadow-[0_28px_70px_-20px_rgba(10,42,28,0.45)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#d5e7dc] px-5 py-4">
          <div className="min-w-0">
            <p className="inline-flex items-center rounded-full bg-[#dff6e9] px-2.5 py-1 text-xs font-semibold tracking-[0.14em] text-[#0c5c38] uppercase">{rank}</p>
            <h2
              id={titleId}
              className={`mt-2 text-2xl font-semibold tracking-tight text-balance text-[#10281c] ${italicName(taxon.rank) ? "italic" : ""}`}
            >
              {taxon.name}
            </h2>
            {common !== taxon.name ? <p className="mt-1 text-sm text-[#3d5c4c]">{common}</p> : null}
            {taxon.dwc?.scientificNameAuthorship ? (
              <p className="mt-1 text-sm text-[#3d5c4c]">{taxon.dwc.scientificNameAuthorship}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full border border-[#b7d7c6] bg-white px-3 py-1.5 text-sm font-semibold text-[#0c5c38] hover:border-[#0c5c38] hover:bg-[#e7f6ee]"
          >
            {t.panel.close}
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5 pb-6">
          <div className="space-y-4">
            {hint ? (
              <p role="status" className="rounded-2xl border border-[#d3e4ae] bg-[#f4f8e8] px-3 py-2.5 text-sm leading-relaxed text-[#1d3b2c]">
                {hint}
              </p>
            ) : null}
            {listedSynonyms.length > 0 ? (
              <section>
                <h3 className="text-xs font-semibold tracking-[0.12em] text-[#0c5c38] uppercase">{t.panel.synonyms}</h3>
                <ul className="mt-2 flex max-h-36 flex-wrap gap-1.5 overflow-y-auto">
                  {listedSynonyms.map((name) => (
                    <li key={name} className="rounded-full border border-[#c5e0d0] bg-white px-2.5 py-1 text-xs text-[#1d3b2c] italic">
                      {name}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {path.length > 1 ? (
              <section>
                <h3 className="text-xs font-semibold tracking-[0.12em] text-[#0c5c38] uppercase">{t.cladogram.taxonomy}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#1d3b2c]">
                  {path.map((item, index) => (
                    <span key={item.id}>
                      {index > 0 ? <span className="text-[#6a8a78]"> › </span> : null}
                      <span className={italicName(item.rank) ? "italic" : ""}>{item.name}</span>
                    </span>
                  ))}
                </p>
              </section>
            ) : null}
            {visibleCards.length > 0 ? (
              <section>
                <h3 className="text-xs font-semibold tracking-[0.12em] text-[#0c5c38] uppercase">{t.lexicon.dossier.profile}</h3>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {visibleCards.map((card) => (
                    <div key={card.label} className="rounded-2xl border border-[#c5e0d0] bg-white px-3 py-2.5">
                      <p className="text-xs font-semibold text-[#3d5c4c]">{card.label}</p>
                      <p className="mt-1 text-sm leading-relaxed text-[#1d3b2c]">{card.value}</p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
          <figure className="mt-5">
            <ModalImage
              pending={!current && !portrait.settled && (!local || failed)}
              src={current?.url}
              alt={taxon.name}
              pendingLabel={t.panel.imageLoading}
              emptyLabel={t.cladogram.noPortrait}
              onError={() => setFailed(true)}
            />
            {current?.source && !local ? <figcaption className="mt-2 text-xs text-[#3d5c4c]">{current.source}</figcaption> : null}
            {shots.length > 1 ? (
              <div className="mt-3">
                <p className="text-xs font-semibold tracking-[0.12em] text-[#0c5c38] uppercase">{t.lexicon.dossier.gallery}</p>
                <div className="mt-2 flex gap-2 overflow-x-auto">
                  {shots.map((image, index) => (
                    <button
                      key={image.url}
                      type="button"
                      onClick={() => setShot(index)}
                      className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${index === Math.min(shot, shots.length - 1) ? "border-[#0c6e42]" : "border-[#c5e0d0]"}`}
                    >
                      <img src={image.url} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </figure>
          <div className="mt-5 space-y-4">
            {taxon.dwc?.taxonomicStatus ? (
              <Section title={t.panel.dwcStatus}>
                {taxon.dwc.taxonomicStatus === "accepted"
                  ? t.panel.accepted
                  : taxon.dwc.taxonomicStatus === "synonym"
                    ? t.panel.synonym
                    : taxon.dwc.taxonomicStatus}
              </Section>
            ) : null}
            {names.length > 0 ? <Section title={t.panel.names}>{names.join(" · ")}</Section> : null}
            {taxon.mya > 0 ? <p className="text-sm text-[#3d5c4c]">{t.panel.age.replace("{n}", String(taxon.mya))}</p> : null}
            {plantAnalysis.map((section) => (
              <Section key={section.id} title={section.title}>
                {section.text}
              </Section>
            ))}
            {extraFields.length > 0 ? (
              <div className="space-y-4 border-t border-[#d5e7dc] pt-4">
                {extraFields.map((field) => (
                  <Section key={field.id} title={field.title}>
                    {field.text ?? ""}
                  </Section>
                ))}
                {dossier.length > 0 ? <p className="text-xs leading-relaxed text-[#3d5c4c]">{t.panel.wikiSource}</p> : null}
              </div>
            ) : null}
            {lexicon?.species?.length ? (
              <Section title={t.lexicon.dossier.species}>{lexicon.species.slice(0, 12).join(", ")}</Section>
            ) : null}
            {lexicon?.record?.vernacular?.length &&
            !shownProse.some((item) => sameStory(lexicon.record?.vernacular?.slice(0, 8).join(" · ") ?? "", item)) ? (
              <Section title={t.panel.names}>{lexicon.record.vernacular.slice(0, 8).join(" · ")}</Section>
            ) : null}
            {(() => {
              const graft =
                profileSectionText(taxon.name, "grafting", locale) ||
                (taxon.graftingNotes && matchesLocale(taxon.graftingNotes, locale) ? taxon.graftingNotes : undefined) ||
                taxon.graftingNotes;
              return graft ? <Section title={t.panel.graft}>{graft}</Section> : null;
            })()}
            {lexiconPending || !dossierState.settled ? (
              <GatheringStatus label={t.panel.infoGathering} />
            ) : extraFields.length === 0 && plantAnalysis.length === 0 && visibleCards.length === 0 ? (
              <p className="border-t border-[#d5e7dc] pt-4 text-sm text-[#3d5c4c]">{t.panel.empty}</p>
            ) : null}
            {!lexiconPending && dossierState.settled ? (
              <div className="space-y-3 border-t border-[#d5e7dc] pt-4">
                <button
                  type="button"
                  onClick={() =>
                    openTaxonShare({
                      common: common !== taxon.name ? common : taxon.name,
                      scientific: taxon.name,
                      family: family?.name,
                      origin: taxon.origin?.trim() || distribution || undefined,
                      imageUrl:
                        shareFruitImageUrl(taxon.name, [
                          current?.url,
                          taxonImage(taxon),
                        ]) || undefined,
                    })
                  }
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-[#0c6e42] bg-white px-4 py-2.5 text-sm font-semibold text-[#0c6e42] transition-colors hover:bg-[#e7f6ee]"
                >
                  {shareCopy.openShare}
                </button>
                <FloraSpotterLink name={taxon.name} label={t.panel.showFloraSpotter} hint={t.panel.floraSpotterHint} onOpen={onShowExternal} />
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <ShareCardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        payload={sharePayload}
        sharePath={sharePath}
        analyticsLabel="taxon_share_card"
      />
    </div>
  );
}
