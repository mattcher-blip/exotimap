"use client";

import { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { PlantDetailModal } from "@/components/PlantDetailModal";
import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";
import { trackAction } from "@/lib/analytics";
import { fill } from "@/lib/i18n";
import { readStoredLocale } from "@/lib/localeChoice";
import { resolveTaxonQuery } from "@/lib/cladogramData";
import { ALPHABET, groupTerms, type LexiconEntry, type LexiconExplanation } from "@/lib/lexiconCatalog";

type ModalState =
  | { open: false }
  | { open: true; taxonId: string }
  | { open: true; taxonId: null; status: "loading"; title: string }
  | { open: true; taxonId: null; status: "ready"; title: string; notice: string | null; data: LexiconExplanation | null };

export function LexiconView() {
  const { locale, ready, t } = usePrefs();
  const groups = useMemo(() => groupTerms(locale), [locale]);
  const present = useMemo(() => new Set(groups.map((group) => group.letter)), [groups]);
  const [query, setQuery] = useState("");
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const [modal, setModal] = useState<ModalState>({ open: false });
  const searchId = useId();
  const requestRef = useRef(0);

  const openedQuery = useRef(false);
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q")?.trim();
    if (!q || openedQuery.current) return;
    const wanted = readStoredLocale() || params.get("lang");
    if (wanted && wanted !== locale) return;
    openedQuery.current = true;
    setQuery(q);
    if (!openKnown(q)) void lookup(q);
    // The deep link should open once, after the chosen language is known.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, ready]);

  useEffect(() => {
    if (!modal.open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModal({ open: false });
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [modal.open]);

  async function lookup(nextQuery: string, id?: string) {
    const clean = nextQuery.trim();
    if (!clean) return;
    trackAction("lexicon_search", {
      target: clean.slice(0, 80),
      path: "/lexikon",
      meta: { chars: clean.length },
    });
    const ticket = ++requestRef.current;
    setModal({ open: true, taxonId: null, status: "loading", title: clean });
    try {
      const response = await fetch("/api/lexicon-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: clean, locale, id }),
        signal: AbortSignal.timeout(45000),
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
          taxonId: null,
          status: "ready",
          title: clean,
          notice,
          data: null,
        });
        return;
      }
      const known = resolveTaxonQuery(payload.term || clean);
      if (known.exact && known.taxon) {
        setModal({ open: true, taxonId: known.taxon.id });
        return;
      }
      setModal({ open: true, taxonId: null, status: "ready", title: payload.term || clean, notice: null, data: payload });
    } catch {
      if (ticket !== requestRef.current) return;
      setModal({ open: true, taxonId: null, status: "ready", title: clean, notice: t.lexicon.error, data: null });
    }
  }

  function openKnown(name: string) {
    const hit = resolveTaxonQuery(name);
    if (!hit.exact || !hit.taxon) return false;
    trackAction("lexicon_hit", {
      target: hit.taxon.name.slice(0, 80),
      path: "/lexikon",
    });
    setModal({ open: true, taxonId: hit.taxon.id });
    return true;
  }

  function onSearch(event: FormEvent) {
    event.preventDefault();
    if (openKnown(query)) return;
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
    trackAction("lexicon_entry", {
      target: (entry.term[locale] || entry.id).slice(0, 80),
      path: "/lexikon",
    });
    if (entry.wiki && openKnown(entry.wiki)) return;
    if (openKnown(entry.term[locale])) return;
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
            disabled={!query.trim() || (modal.open && "status" in modal && modal.status === "loading")}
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
      {modal.open && modal.taxonId !== null ? (
        <PlantDetailModal taxonId={modal.taxonId} onClose={() => setModal({ open: false })} />
      ) : null}
      {modal.open && modal.taxonId === null ? (
        <PlantDetailModal
          title={modal.title}
          loading={modal.status === "loading"}
          notice={modal.status === "ready" ? modal.notice : null}
          explanation={modal.status === "ready" ? modal.data : null}
          onClose={() => setModal({ open: false })}
        />
      ) : null}
    </PageShell>
  );
}

