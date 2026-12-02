"use client";

import Link from "next/link";
import { BranchIcon, KinshipIcon, OriginIcon } from "@/components/CardIcons";
import { HeroArt } from "@/components/HeroArt";
import { PageShell } from "@/components/PageShell";
import { SisterNote } from "@/components/SiteFooter";
import { usePrefs } from "@/components/Preferences";

const icons = [OriginIcon, BranchIcon, KinshipIcon];

export function HomeView() {
  const { t } = usePrefs();
  return (
    <PageShell>
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(280px,0.9fr)] lg:gap-16 lg:py-28">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-leaf uppercase">{t.home.eyebrow}</p>
          <h1 className="mt-4 max-w-xl text-4xl leading-[1.12] font-semibold tracking-tight text-balance text-ink sm:text-5xl lg:text-6xl">
            {t.home.title}
          </h1>
          <div className="mt-6 max-w-xl space-y-4 text-lg leading-relaxed text-pretty text-ink">
            <p>{t.home.lead1}</p>
            <p>
              {t.home.lead2.split(/(Eugenia|Plinia|Myrciaria|Psidium|Campomanesia|Syzygium)/).map((part, index) =>
                /^(Eugenia|Plinia|Myrciaria|Psidium|Campomanesia|Syzygium)$/.test(part) ? (
                  <em key={index}>{part}</em>
                ) : (
                  <span key={index}>{part}</span>
                ),
              )}
            </p>
          </div>
          <div className="mt-8">
            <Link
              href="/kladogramm"
              className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-forest px-8 text-base font-semibold text-paper shadow-[0_16px_36px_-18px_var(--shadow)] transition-colors hover:bg-forest-mid sm:w-auto"
            >
              {t.home.open}
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <SisterNote className="mt-4" />
          </div>
        </div>
        <HeroArt />
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-6 sm:pb-28" aria-labelledby="erklaerung">
        <div className="max-w-2xl">
          <h2 id="erklaerung" className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {t.home.stepsTitle}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">{t.home.stepsLead}</p>
        </div>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {t.home.cards.map((card, index) => {
            const Icon = icons[index] ?? OriginIcon;
            return (
              <li key={card.title} className="surface rounded-3xl px-6 py-7">
                <div className="flex items-center justify-between">
                  <Icon />
                  <span className="text-sm font-semibold tracking-tight text-gold">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-2xl leading-snug font-semibold tracking-tight text-ink">{card.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink">{card.text}</p>
              </li>
            );
          })}
        </ol>
      </section>
    </PageShell>
  );
}
