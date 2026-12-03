"use client";

import { FormEvent, useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";
import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";
import { fill } from "@/lib/i18n";
import { ALPHABET, groupTerms, hidesRelatedTerms, type LexiconEntry, type LexiconExplanation } from "@/lib/lexiconCatalog";

type ModalState =
  | { open: false }
  | { open: true; status: "loading"; title: string }
  | { open: true; status: "ready"; title: string; notice: string | null; data: LexiconExplanation | null };

export function LexiconView() {
  const { locale, t } = usePrefs();
  const groups = useMemo(() => groupTerms(locale), [locale]);
  const present = useMemo(() => new Set(groups.map((group) => group.letter)), [groups]);
  const [query, setQuery] = useState("");
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const [modal, setModal] = useState<ModalState>({ open: false });
  const searchId = useId();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnRef = useRef<HTMLElement | null>(null);
  const requestRef = useRef(0);

  useEffect(() => {
    if (!modal.open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModal({ open: false });
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      returnRef.current?.focus();
    };
  }, [modal.open]);

  function rememberFocus() {
    returnRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }

  async function lookup(nextQuery: string, id?: string) {
    const clean = nextQuery.trim();
    if (!clean) return;
    rememberFocus();
    const ticket = ++requestRef.current;
    setModal({ open: true, status: "loading", title: clean });
    try {
      const response = await fetch("/api/lexicon-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: clean, locale, id }),
      });
      const payload = (await response.json().catch(() => null)) as (LexiconExplanation & { error?: string; detail?: string }) | null;
      if (ticket !== requestRef.current) return;
      if (!response.ok || !payload || payload.error || !payload.definition) {
        const detail = typeof payload?.detail === "string" ? payload.detail.trim() : "";
        const notice =
          payload?.error === "no-key"
            ? t.lexicon.noKey
            : detail
              ? `${t.lexicon.error} ${detail}`
              : !response.ok
                ? `${t.lexicon.error} HTTP ${response.status}.`
                : t.lexicon.error;
        setModal({
          open: true,
          status: "ready",
          title: clean,
          notice,
          data: null,
        });
        return;
      }
      setModal({ open: true, status: "ready", title: payload.term || clean, notice: null, data: payload });
    } catch {
      if (ticket !== requestRef.current) return;
      setModal({ open: true, status: "ready", title: clean, notice: t.lexicon.error, data: null });
    }
  }

  function onSearch(event: FormEvent) {
    event.preventDefault();
    void lookup(query);
  }

  function toggle(id: string) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function openEntry(entry: LexiconEntry) {
    void lookup(entry.term[locale], entry.id);
  }

  return (
    <PageShell>
      <article className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-semibold tracking-[0.16em] text-leaf uppercase">{t.lexicon.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{t.lexicon.title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{t.lexicon.lead}</p>

        <form onSubmit={onSearch} className="surface mt-8 flex items-center gap-2 rounded-full p-1.5 transition-colors focus-within:border-forest" role="search">
          <label htmlFor={searchId} className="sr-only">
            {t.lexicon.searchLabel}
          </label>
          <input
            id={searchId}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.lexicon.searchPlaceholder}
            className="min-h-11 w-0 flex-1 bg-transparent px-4 text-base text-ink outline-none placeholder:text-muted focus:outline-none focus:ring-0"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={!query.trim() || (modal.open && modal.status === "loading")}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-forest px-4 text-sm font-semibold text-paper transition-colors hover:bg-forest-mid disabled:cursor-not-allowed disabled:opacity-45"
          >
            {t.lexicon.searchButton}
          </button>
        </form>

        <nav aria-label={t.lexicon.jump} className="sticky top-0 z-20 -mx-5 mt-6 border-y border-line bg-cream/90 px-5 py-2 backdrop-blur-md sm:-mx-6 sm:px-6">
          <ol className="flex gap-1 overflow-x-auto">
            {ALPHABET.map((letter) =>
              present.has(letter) ? (
                <li key={letter}>
                  <a href={`#lex-${letter}`} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-forest hover:bg-gold-soft">
                    {letter}
                  </a>
                </li>
              ) : (
                <li key={letter}>
                  <span className="inline-flex h-8 w-8 items-center justify-center text-sm font-semibold text-muted/40">{letter}</span>
                </li>
              ),
            )}
          </ol>
        </nav>

        <h2 className="mt-8 text-2xl font-semibold tracking-tight text-ink">{t.lexicon.directory}</h2>
        <div className="mt-4 space-y-8">
          {groups.map((group) => (
            <section key={group.letter} id={`lex-${group.letter}`} aria-label={fill(t.lexicon.letterGroup, { letter: group.letter })} className="scroll-mt-16">
              <h3 className="text-sm font-semibold tracking-[0.16em] text-leaf uppercase">{group.letter}</h3>
              <ul className="mt-2 divide-y divide-line">
                {group.entries.map((entry) => {
                  const expanded = openIds.has(entry.id);
                  return (
                    <li key={entry.id} className="py-3">
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() => toggle(entry.id)}
                          className="min-w-0 text-left font-semibold text-ink"
                        >
                          <span className="block">{entry.term[locale]}</span>
                          <span className="sr-only">{expanded ? t.lexicon.collapse : t.lexicon.expand}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEntry(entry)}
                          className="shrink-0 rounded-full border border-line px-3 py-1 text-xs font-semibold text-forest hover:border-forest"
                        >
                          {t.lexicon.openDetails}
                        </button>
                      </div>
                      {expanded ? (
                        <div className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                          <p>{entry.definition[locale]}</p>
                          <ul className="mt-2 list-disc space-y-1 pl-5">
                            {entry.examples[locale].map((example) => (
                              <li key={example}>{example}</li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <p className="mt-1 text-sm leading-relaxed text-muted">{entry.short[locale]}</p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </article>
      {modal.open ? (
        <LexiconModal
          titleId={titleId}
          closeRef={closeRef}
          status={modal.status}
          title={modal.status === "ready" && modal.data ? modal.data.term : modal.title}
          notice={modal.status === "ready" ? modal.notice : null}
          data={modal.status === "ready" ? modal.data : null}
          onClose={() => setModal({ open: false })}
          onRelated={(term) => void lookup(term)}
        />
      ) : null}
    </PageShell>
  );
}

function AnalysisProgress({ active, label, onDone }: { active: boolean; label: string; onDone: () => void }) {
  const [value, setValue] = useState(10);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    if (!active) {
      setValue(100);
      const timer = window.setTimeout(() => doneRef.current(), 360);
      return () => window.clearTimeout(timer);
    }
    setValue(10);
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / 16000);
      const eased = 1 - Math.pow(1 - t, 1.7);
      setValue(10 + eased * 80);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);
  const shown = Math.round(value);
  return (
    <div className="py-8" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={shown} aria-label={label}>
      <p className="text-sm font-semibold text-ink">{label}</p>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-black/25">
        <div
          className="h-full rounded-full bg-gradient-to-r from-leaf to-forest shadow-[0_0_18px_color-mix(in_srgb,var(--forest)_55%,transparent)]"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function LexiconModal({
  titleId,
  closeRef,
  status,
  title,
  notice,
  data,
  onClose,
  onRelated,
}: {
  titleId: string;
  closeRef: RefObject<HTMLButtonElement | null>;
  status: "loading" | "ready";
  title: string;
  notice: string | null;
  data: LexiconExplanation | null;
  onClose: () => void;
  onRelated: (term: string) => void;
}) {
  const { t } = usePrefs();
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    if (status === "loading") setRevealed(false);
  }, [status, title]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-6" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-busy={status === "loading"}
        aria-labelledby={titleId}
        className="surface flex max-h-[min(92dvh,46rem)] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-leaf uppercase">{t.lexicon.modalLabel}</p>
            <h2 id={titleId} className={`mt-1 truncate text-2xl font-semibold tracking-tight text-ink ${data?.italic ? "italic" : ""}`}>
              {title}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-forest hover:border-forest"
          >
            {t.lexicon.close}
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5">
          {!revealed ? (
            <AnalysisProgress active={status === "loading"} label={t.lexicon.analyzing} onDone={() => setRevealed(true)} />
          ) : (
            <>
          {data ? <Figure data={data} title={title} label={t.lexicon.imageLabel} gallery={t.lexicon.dossier.gallery} /> : null}
          {notice ? <p className="mt-4 text-sm text-gold">{notice}</p> : null}
          {data ? (
            <div className="mt-5 space-y-5">
              <Profile data={data} />
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                {[data.source === "model" ? t.lexicon.sourceModel : t.lexicon.sourceLexicon, data.sources?.join(" · ")]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <section>
                <h3 className="text-sm font-semibold text-ink">{data.topic === "name" ? t.lexicon.sections.meaning : t.lexicon.sections.definition}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{data.definition}</p>
              </section>
              <section>
                <h3 className="text-sm font-semibold text-ink">{data.topic === "name" ? t.lexicon.sections.placement : t.lexicon.sections.context}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{data.context}</p>
              </section>
              {data.examples.length ? (
                <section>
                  <h3 className="text-sm font-semibold text-ink">{t.lexicon.sections.examples}</h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
                    {data.examples.map((example) => (
                      <li key={example}>{example}</li>
                    ))}
                  </ul>
                </section>
              ) : null}
              {!hidesRelatedTerms(data) && data.related.length ? (
                <section>
                  <h3 className="text-sm font-semibold text-ink">{t.lexicon.sections.related}</h3>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {data.related.map((term) => (
                      <li key={term}>
                        <button type="button" onClick={() => onRelated(term)} className="rounded-full border border-line px-3 py-1 text-sm font-semibold text-forest hover:border-forest">
                          {term}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              {data.species?.length ? <SpeciesList names={data.species} onOpen={onRelated} /> : null}
              <p className="text-xs leading-relaxed text-muted">{t.lexicon.note}</p>
            </div>
          ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Figure({ data, title, label, gallery }: { data: LexiconExplanation | null; title: string; label: string; gallery: string }) {
  const images = data?.images?.length ? data.images : data?.imageUrl ? [{ url: data.imageUrl, alt: data.imageAlt }] : [];
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [data?.term]);
  const current = images[index] ?? images[0];
  return (
    <div>
      <TermImage url={current?.url ?? null} alt={current?.alt || data?.imageAlt || title} label={label} italic={Boolean(data?.italic)} />
      {images.length > 1 ? (
        <ul className="mt-2 flex gap-2 overflow-x-auto" aria-label={gallery}>
          {images.map((image, imageIndex) => (
            <li key={image.url} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(imageIndex)}
                className={`h-14 w-14 overflow-hidden rounded-xl border ${imageIndex === index ? "border-forest" : "border-line"}`}
                aria-label={image.alt}
              >
                <img src={image.url} alt="" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Profile({ data }: { data: LexiconExplanation }) {
  const { t } = usePrefs();
  const dossier = t.lexicon.dossier;
  const profile = data.profile;
  const facts = [
    profile?.summary ? [dossier.summary, profile.summary] : null,
    profile?.family ? [dossier.family, profile.family] : null,
    typeof profile?.acceptedSpecies === "number" ? [dossier.accepted, String(profile.acceptedSpecies)] : null,
    profile?.distribution ? [dossier.distribution, profile.distribution] : null,
    profile?.size ? [dossier.size, profile.size] : null,
  ].filter((item): item is [string, string] => Boolean(item));
  if (!facts.length) return null;
  return (
    <section>
      <h3 className="text-sm font-semibold text-ink">{dossier.profile}</h3>
      <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-line px-3 py-2">
            <dt className="text-[11px] font-semibold tracking-wide text-muted uppercase">{label}</dt>
            <dd className="mt-0.5 text-sm leading-snug text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SpeciesList({ names, onOpen }: { names: string[]; onOpen: (term: string) => void }) {
  const { t } = usePrefs();
  const [filter, setFilter] = useState("");
  const needle = filter.trim().toLowerCase();
  const shown = needle ? names.filter((name) => name.toLowerCase().includes(needle)) : names;
  return (
    <section>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold text-ink">{t.lexicon.dossier.species}</h3>
        <p className="text-xs text-muted">{names.length}</p>
      </div>
      <input
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        placeholder={t.lexicon.dossier.filter}
        className="mt-2 min-h-10 w-full rounded-full border border-line bg-transparent px-4 text-sm text-ink outline-none placeholder:text-muted focus:outline-none focus:ring-0"
        aria-label={t.lexicon.dossier.filter}
      />
      {shown.length ? (
        <ul className="mt-2 max-h-52 space-y-1 overflow-y-auto pr-1">
          {shown.map((name) => (
            <li key={name}>
              <button type="button" onClick={() => onOpen(name)} className="italic text-sm text-forest hover:text-leaf">
                {name}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">{t.lexicon.dossier.empty}</p>
      )}
    </section>
  );
}

function TermImage({ url, alt, label, italic }: { url: string | null; alt: string; label: string; italic?: boolean }) {
  const [failed, setFailed] = useState(!url);
  useEffect(() => setFailed(!url), [url]);
  return (
    <div className="relative h-48 overflow-hidden rounded-2xl border border-line bg-[radial-gradient(120%_80%_at_20%_0%,color-mix(in_srgb,var(--leaf)_28%,transparent),transparent_55%),radial-gradient(90%_80%_at_100%_100%,color-mix(in_srgb,var(--forest)_35%,transparent),transparent_60%),#14211b] sm:h-56">
      {url && !failed ? (
        // External illustration URLs are not known at build time, so a plain image keeps a reliable error fallback.
        <img src={url} alt={alt} className="h-full w-full object-cover" onError={() => setFailed(true)} />
      ) : (
        <div className="flex h-full items-center justify-center px-4" role="img" aria-label={label}>
          <div className="flex w-full max-w-sm items-stretch overflow-hidden rounded-xl border border-white/15 bg-[#1b2a22] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div className="flex w-24 shrink-0 flex-col items-center justify-center border-r border-white/10 bg-[#142019] px-2">
              <svg viewBox="0 0 64 80" className="h-20 w-16" aria-hidden="true">
                <path d="M32 70V28" fill="none" stroke="var(--leaf)" strokeWidth="2" />
                <path d="M32 36c9-12 18-11 22-6-8 8-14 12-22 12z" fill="none" stroke="var(--leaf)" strokeWidth="2" />
                <path d="M32 46c-8-9-16-8-19-4 7 6 13 9 19 9z" fill="none" stroke="var(--leaf)" strokeWidth="2" />
                <circle cx="32" cy="22" r="5" fill="none" stroke="var(--forest)" strokeWidth="2" />
                <path d="M44 62c4 2 7 6 7 9H37c0-4 3-7 7-9z" fill="none" stroke="var(--forest)" strokeWidth="2" />
              </svg>
            </div>
            <div className="min-w-0 flex-1 px-3 py-3">
              <p className="text-[10px] font-semibold tracking-[0.16em] text-forest uppercase">exotimap</p>
              <p className={`mt-1 truncate text-sm font-semibold text-ink ${italic ? "italic" : ""}`}>{alt}</p>
              <div className="mt-3 space-y-1.5" aria-hidden="true">
                <span className="block h-px w-full bg-white/15" />
                <span className="block h-px w-4/5 bg-white/10" />
                <span className="block h-px w-11/12 bg-white/10" />
                <span className="block h-px w-2/3 bg-white/10" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
