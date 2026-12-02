"use client";

import { PageShell } from "@/components/PageShell";
import { usePrefs } from "@/components/Preferences";

export function LexiconView() {
  const { t } = usePrefs();
  return (
    <PageShell>
      <article className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-semibold tracking-[0.16em] text-leaf uppercase">{t.lexicon.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{t.lexicon.title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{t.lexicon.lead}</p>
        <div className="mt-10 space-y-5">
          {t.lexicon.groups.map((group) => (
            <section key={group.title} className="surface rounded-3xl px-5 py-6 sm:px-7" aria-labelledby={`lex-${group.title}`}>
              <h2 id={`lex-${group.title}`} className="text-2xl font-semibold tracking-tight text-ink">
                {group.title}
              </h2>
              <dl className="mt-4 divide-y divide-line">
                {group.entries.map((entry) => (
                  <div key={entry.term} className="py-4">
                    <dt className="font-semibold text-ink">{entry.term}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-muted">{entry.text}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </article>
    </PageShell>
  );
}
