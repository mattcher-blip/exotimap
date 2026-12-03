"use client";

import { FormEvent, useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";
import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";
import { fill } from "@/lib/i18n";
import { glossaryGroups, methodCards, openGrafting, searchGrafting, type GraftHit } from "@/lib/graftingLookup";

export function GraftingView() {
  const { locale, t } = usePrefs();
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<GraftHit | null>(null);
  const searchId = useId();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnRef = useRef<HTMLElement | null>(null);
  const copy = t.grafting;
  const cards = useMemo(() => methodCards(locale, query), [locale, query]);
  const groups = useMemo(() => glossaryGroups(locale, query), [locale, query]);
  const present = useMemo(() => new Set(groups.filter((group) => group.rows.length).map((group) => group.letter)), [groups]);

  useEffect(() => {
    if (!modal) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModal(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      returnRef.current?.focus();
    };
  }, [modal]);

  function rememberFocus() {
    returnRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }

  function show(next: GraftHit | null) {
    if (!next) return;
    rememberFocus();
    setModal(next);
  }

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const clean = query.trim();
    if (!clean) return;
    show(searchGrafting(clean, locale));
  }

  return (
    <PageShell>
      <article className="mx-auto w-full max-w-6xl overflow-x-hidden px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-xs font-semibold tracking-[0.16em] text-leaf uppercase">{copy.eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-balance text-ink sm:text-5xl">{copy.title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{copy.lead}</p>

        <form onSubmit={onSearch} className="surface mt-8 flex items-center gap-2 rounded-full p-1.5 transition-colors focus-within:border-forest" role="search">
          <label htmlFor={searchId} className="sr-only">
            {copy.searchLabel}
          </label>
          <input
            id={searchId}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.searchPlaceholder}
            className="min-h-11 w-0 flex-1 bg-transparent px-4 text-base text-ink outline-none placeholder:text-muted focus:outline-none focus:ring-0"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={!query.trim()}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-forest px-4 text-sm font-semibold text-paper transition-colors hover:bg-forest-mid disabled:cursor-not-allowed disabled:opacity-45"
          >
            {copy.searchButton}
          </button>
        </form>

        <h2 className="mt-10 text-2xl font-semibold tracking-tight text-ink">{copy.methods}</h2>
        {cards.length ? (
          <ul className="mt-6 grid w-full min-w-0 grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {cards.map((card) => (
              <li key={card.id} className="min-w-0 overflow-hidden">
                <button
                  type="button"
                  onClick={() => show(openGrafting(card.id, "method", locale))}
                  className="group relative flex aspect-[4/5] h-full min-h-[200px] w-full min-w-0 max-w-full overflow-hidden rounded-3xl border border-white/10 p-3 text-left shadow-[0_22px_48px_-30px_rgba(0,0,0,0.75)] sm:min-h-[220px] sm:p-4"
                >
                  <GraftPhoto src={card.image} alt="" fit="cover" className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-[1.04]" />
                  <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,11,9,0.82)_0%,rgba(7,11,9,0.18)_30%,transparent_46%,transparent_74%,rgba(7,11,9,0.62)_100%)]" aria-hidden="true" />
                  <span className="relative z-10 flex h-full w-full flex-col justify-between drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
                    <span className="block text-sm leading-tight tracking-tight text-white sm:text-base">
                      <span className="font-light text-white/90">{card.lead}</span>
                      <span className="font-bold text-forest">{card.accent}</span>
                    </span>
                    <span className="text-xs font-semibold tracking-wide text-white/90">{copy.more}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted">{copy.emptyMethods}</p>
        )}

        <section className="mt-10 max-w-3xl">
          <h2 className="text-2xl font-semibold tracking-tight text-ink">{copy.furtherTitle}</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">{copy.furtherText}</p>
        </section>

        <nav aria-label={copy.jump} className="sticky top-16 z-20 -mx-4 mt-10 border-y border-line bg-cream/90 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6">
          <ol className="flex justify-center gap-1 overflow-x-auto">
            {groups.map((group) =>
              present.has(group.letter) ? (
                <li key={group.letter}>
                  <a href={`#graft-${group.letter}`} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-forest hover:bg-gold-soft">
                    {group.letter}
                  </a>
                </li>
              ) : (
                <li key={group.letter}>
                  <span className="inline-flex h-8 w-8 items-center justify-center text-sm font-semibold text-muted/40">{group.letter}</span>
                </li>
              ),
            )}
          </ol>
        </nav>

        <h2 className="mt-8 text-2xl font-semibold tracking-tight text-ink">{copy.glossary}</h2>
        {present.size ? (
          <div className="mt-4 space-y-8">
            {groups.filter((group) => group.rows.length).map((group) => (
              <section key={group.letter} id={`graft-${group.letter}`} aria-label={fill(copy.letterGroup, { letter: group.letter })} className="scroll-mt-28">
                <h3 className="text-sm font-semibold tracking-[0.16em] text-leaf uppercase">{group.letter}</h3>
                <ul className="mt-2 divide-y divide-line">
                  {group.rows.map((row) => (
                    <li key={`${row.kind}-${row.id}`}>
                      <button type="button" onClick={() => show(openGrafting(row.id, row.kind, locale))} className="w-full py-3 text-left">
                        <span className="block font-semibold text-ink">{row.label}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-muted">{row.short}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">{copy.emptyGlossary}</p>
        )}
      </article>
      {modal ? (
        <GraftingModal
          hit={modal}
          titleId={titleId}
          closeRef={closeRef}
          onClose={() => setModal(null)}
          onOpen={(id, kind) => {
            const next = openGrafting(id, kind, locale);
            if (next) setModal(next);
          }}
        />
      ) : null}
    </PageShell>
  );
}

function GraftPhoto({ src, alt, fit, className, fallback = "/grafting/fallback.svg" }: { src: string; alt: string; fit: "cover" | "contain"; className: string; fallback?: string }) {
  const [failed, setFailed] = useState(false);
  const shown = failed ? fallback : src;
  const shownFit = failed ? "contain" : fit;
  return (
    <img
      src={shown}
      alt={alt}
      onError={() => setFailed(true)}
      className={`${className} ${shownFit === "cover" ? "object-cover" : "object-contain"}`}
    />
  );
}

function GraftingModal({
  hit,
  titleId,
  closeRef,
  onClose,
  onOpen,
}: {
  hit: GraftHit;
  titleId: string;
  closeRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onOpen: (id: string, kind: "method" | "term") => void;
}) {
  const { t } = usePrefs();
  const copy = t.grafting;
  const [index, setIndex] = useState(0);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  useEffect(() => {
    setIndex(0);
    setChecked(new Set());
  }, [hit.id, hit.kind]);
  const gallery = hit.images.filter((image) => !image.src.includes("/grafting/phases/"));
  const current = gallery[index] ?? gallery[0];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-6" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="surface flex max-h-[min(92dvh,48rem)] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-leaf uppercase">{copy.modalLabel}</p>
            <h2 id={titleId} className="mt-1 text-2xl font-semibold tracking-tight text-balance text-ink">
              {hit.title}
            </h2>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className="shrink-0 rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-forest hover:border-forest">
            {copy.close}
          </button>
        </div>
        <div className="overflow-y-auto px-5 pt-5 pb-8">
          {current ? (
            <figure>
              <span className="block overflow-hidden rounded-3xl border border-white/10 bg-[#14211b]">
                <GraftPhoto src={current.src} alt={current.alt} fit={current.fit} fallback={gallery[0]?.src} className="block h-auto w-full" />
              </span>
              <figcaption className="mt-2 text-xs leading-relaxed text-muted">
                <p>{current.alt}</p>
                {current.credit ? (
                  <p className="mt-1">
                    {copy.source}: {current.credit}
                  </p>
                ) : null}
              </figcaption>
              {gallery.length > 1 ? (
                <ul className="mt-2 flex gap-2 overflow-x-auto pb-1">
                  {gallery.map((image, imageIndex) => (
                    <li key={image.src} className="shrink-0">
                      <button type="button" onClick={() => setIndex(imageIndex)} className={`h-14 w-14 overflow-hidden rounded-xl border bg-[#14211b] ${imageIndex === index ? "border-forest" : "border-line"}`} aria-label={image.alt}>
                        <GraftPhoto src={image.src} alt="" fit="cover" fallback={gallery[0]?.src} className="h-full w-full" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </figure>
          ) : null}

          <div className="mt-5 space-y-5">
            {hit.kind === "principles" ? <p className="text-sm leading-relaxed text-gold">{copy.noMatch}</p> : null}
            {hit.level || hit.season || hit.plants ? (
              <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {hit.level ? (
                  <div className="rounded-2xl border border-line px-3 py-2">
                    <dt className="text-[11px] font-semibold tracking-wide text-muted uppercase">{copy.difficulty}</dt>
                    <dd className="mt-0.5 text-sm text-ink">{copy.levels[hit.level]}</dd>
                  </div>
                ) : null}
                {hit.season ? (
                  <div className="rounded-2xl border border-line px-3 py-2">
                    <dt className="text-[11px] font-semibold tracking-wide text-muted uppercase">{copy.season}</dt>
                    <dd className="mt-0.5 text-sm leading-snug text-ink">{hit.season}</dd>
                  </div>
                ) : null}
                {hit.plants ? (
                  <div className="rounded-2xl border border-line px-3 py-2 sm:col-span-2">
                    <dt className="text-[11px] font-semibold tracking-wide text-muted uppercase">{copy.plants}</dt>
                    <dd className="mt-0.5 text-sm leading-snug text-ink">{hit.plants}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
            <section className="space-y-4">
              <p className="text-sm leading-relaxed text-ink">{hit.summary}</p>
              {hit.why ? (
                <div>
                  <h3 className="text-sm font-semibold text-ink">{copy.why}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{hit.why}</p>
                </div>
              ) : null}
              {hit.point ? (
                <div>
                  <h3 className="text-sm font-semibold text-ink">{copy.point}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{hit.point}</p>
                </div>
              ) : null}
              {hit.pitfalls ? (
                <div>
                  <h3 className="text-sm font-semibold text-ink">{copy.pitfalls}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{hit.pitfalls}</p>
                </div>
              ) : null}
              <p className="text-sm leading-relaxed text-muted">{hit.detail}</p>
            </section>
            {hit.tools.length ? (
              <section>
                <h3 className="text-sm font-semibold text-ink">{copy.tools}</h3>
                <ul className="mt-2 space-y-2">
                  {hit.tools.map((tool, toolIndex) => {
                    const on = checked.has(toolIndex);
                    return (
                      <li key={tool}>
                        <label className="flex items-start gap-2 text-sm leading-relaxed text-muted">
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() =>
                              setChecked((currentSet) => {
                                const next = new Set(currentSet);
                                if (next.has(toolIndex)) next.delete(toolIndex);
                                else next.add(toolIndex);
                                return next;
                              })
                            }
                            className="mt-1 accent-[var(--forest)]"
                          />
                          <span className={on ? "text-ink/70 line-through" : ""}>{tool}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}
            {hit.steps.length ? (
              <section>
                <h3 className="text-sm font-semibold text-ink">{copy.steps}</h3>
                <ol className="mt-2 space-y-4">
                  {hit.steps.map((step, stepIndex) => (
                    <li key={step.title} className="text-sm leading-relaxed text-muted">
                      <p>
                        <span className="font-semibold text-ink">{stepIndex + 1}. {step.title}. </span>
                        {step.text}
                      </p>
                      {step.image ? (
                        <span className="mt-3 block overflow-hidden rounded-2xl border border-white/10 bg-[#14211b]">
                          <GraftPhoto src={step.image.src} alt={step.image.alt} fit={step.image.fit} fallback={hit.images[0]?.src} className="block h-auto w-full" />
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}
            {hit.aftercare.length ? (
              <section>
                <h3 className="text-sm font-semibold text-ink">{copy.aftercare}</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
                  {hit.aftercare.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ) : null}
            {hit.related.length ? (
              <section>
                <h3 className="text-sm font-semibold text-ink">{copy.related}</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {hit.related.map((item) => (
                    <li key={`${item.kind}-${item.id}`}>
                      <button type="button" onClick={() => onOpen(item.id, item.kind)} className="rounded-full border border-line px-3 py-1 text-sm font-semibold text-forest hover:border-forest">
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            <p className="text-xs leading-relaxed text-muted">{copy.note}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
