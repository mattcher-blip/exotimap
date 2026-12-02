"use client";

import { FormEvent, useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";
import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";
import { fill, type Locale } from "@/lib/i18n";
import { ALPHABET, explainLocally, groupTerms, type LexiconEntry, type LexiconExplanation } from "@/lib/lexiconCatalog";

type ModalState =
  | { open: false }
  | { open: true; status: "loading"; title: string }
  | { open: true; status: "ready"; notice: string | null; data: LexiconExplanation };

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
      if (!response.ok) throw new Error("lookup");
      const data = (await response.json()) as LexiconExplanation;
      if (ticket !== requestRef.current) return;
      setModal({ open: true, status: "ready", notice: null, data });
    } catch {
      if (ticket !== requestRef.current) return;
      setModal({
        open: true,
        status: "ready",
        notice: t.lexicon.error,
        data: explainLocally(clean, locale as Locale, id),
      });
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

        <form onSubmit={onSearch} className="surface mt-8 flex items-center gap-2 rounded-full p-1.5" role="search">
          <label htmlFor={searchId} className="sr-only">
            {t.lexicon.searchLabel}
          </label>
          <input
            id={searchId}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.lexicon.searchPlaceholder}
            className="min-h-11 w-0 flex-1 bg-transparent px-4 text-base text-ink outline-none placeholder:text-muted"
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
          title={modal.status === "loading" ? modal.title : modal.data.term}
          notice={modal.status === "ready" ? modal.notice : null}
          data={modal.status === "ready" ? modal.data : null}
          onClose={() => setModal({ open: false })}
          onRelated={(term) => void lookup(term)}
        />
      ) : null}
    </PageShell>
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
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-6" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="surface flex max-h-[min(92dvh,46rem)] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-leaf uppercase">{t.lexicon.modalLabel}</p>
            <h2 id={titleId} className="mt-1 truncate text-2xl font-semibold tracking-tight text-ink">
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
          <TermImage url={data?.imageUrl ?? null} alt={data?.imageAlt || title} label={t.lexicon.imageLabel} />
          {status === "loading" ? <p className="mt-4 text-sm text-muted">{t.lexicon.loading}</p> : null}
          {notice ? <p className="mt-4 text-sm text-gold">{notice}</p> : null}
          {data ? (
            <div className="mt-5 space-y-5">
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                {data.source === "model" ? t.lexicon.sourceModel : t.lexicon.sourceLexicon}
              </p>
              <section>
                <h3 className="text-sm font-semibold text-ink">{t.lexicon.sections.definition}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{data.definition}</p>
              </section>
              <section>
                <h3 className="text-sm font-semibold text-ink">{t.lexicon.sections.context}</h3>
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
              {data.related.length ? (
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
              <p className="text-xs leading-relaxed text-muted">{t.lexicon.note}</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function TermImage({ url, alt, label }: { url: string | null; alt: string; label: string }) {
  const [failed, setFailed] = useState(!url);
  useEffect(() => setFailed(!url), [url]);
  return (
    <div className="relative h-48 overflow-hidden rounded-2xl border border-line bg-[radial-gradient(120%_80%_at_20%_0%,color-mix(in_srgb,var(--leaf)_28%,transparent),transparent_55%),radial-gradient(90%_80%_at_100%_100%,color-mix(in_srgb,var(--forest)_35%,transparent),transparent_60%),#14211b] sm:h-56">
      {url && !failed ? (
        // External illustration URLs are not known at build time, so a plain image keeps a reliable error fallback.
        <img src={url} alt={alt} className="h-full w-full object-cover" onError={() => setFailed(true)} />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center" role="img" aria-label={label}>
          <svg viewBox="0 0 64 64" className="h-16 w-16 text-leaf" aria-hidden="true">
            <path d="M32 54V18" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M32 28c8-10 16-10 20-6-6 8-12 12-20 12zm0 0c-8-10-16-10-20-6 6 8 12 12 20 12z" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M32 40c7-6 14-6 16-3-6 5-11 7-16 7zm0 0c-7-6-14-6-16-3 6 5 11 7 16 7z" fill="none" stroke="var(--forest)" strokeWidth="2" />
          </svg>
          <p className="text-sm font-semibold text-ink">{alt}</p>
        </div>
      )}
    </div>
  );
}
