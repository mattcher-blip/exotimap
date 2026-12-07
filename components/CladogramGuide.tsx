"use client";

import { useEffect, useId, type ReactNode } from "react";
import { usePrefs } from "@/components/Preferences";

const STORAGE_KEY = "exotimap.cladogramGuide";

export function cladogramGuideHidden() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberGuide() {
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    return;
  }
}

function ForkIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
      <path d="M16 26V16M16 16L8 8M16 16l8-8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16" cy="16" r="2.2" fill="currentColor" />
      <circle cx="8" cy="8" r="2" fill="currentColor" />
      <circle cx="24" cy="8" r="2" fill="currentColor" />
    </svg>
  );
}

function LensIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
      <circle cx="14" cy="14" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M19 19l6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M11 14h6M14 11v6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function MossIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
      <path d="M6 24c4-1 6-6 10-6s6 5 10 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M10 22c0-6 2.2-10 6-14 3.8 4 6 8 6 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16" cy="8" r="1.6" fill="currentColor" />
    </svg>
  );
}

function GraftIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
      <path d="M10 26V14M22 6v12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10 16h8c2.2 0 4-1.6 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="10" cy="16" r="1.8" fill="currentColor" />
    </svg>
  );
}

function GuideCard({
  icon,
  badge,
  title,
  text,
  tone,
  placement,
}: {
  icon: ReactNode;
  badge: string;
  title: string;
  text: string;
  tone: string;
  placement: string;
}) {
  return (
    <article className={`relative overflow-hidden rounded-[1.6rem] border p-4 sm:p-5 ${tone} ${placement}`}>
      <span
        className="pointer-events-none absolute -top-10 -right-8 h-28 w-28 rounded-full bg-current opacity-[0.14]"
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-3">
        <span className="inline-flex items-center rounded-full border border-current/35 bg-black/25 px-2.5 py-1 text-[0.65rem] font-semibold tracking-[0.16em] text-current uppercase">
          {badge}
        </span>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black/25 text-current">
          {icon}
        </span>
      </div>
      <h3 className="relative mt-4 text-lg leading-tight font-semibold tracking-tight text-balance text-ink sm:text-xl">
        {title}
      </h3>
      <p className="relative mt-2 text-sm leading-relaxed text-ink/90">{text}</p>
    </article>
  );
}

export function CladogramGuide({
  open,
  onClose,
  suspendEscape = false,
}: {
  open: boolean;
  onClose: () => void;
  suspendEscape?: boolean;
}) {
  const { t } = usePrefs();
  const titleId = useId();
  const sections = t.cladogram.guideSections;

  useEffect(() => {
    if (!open || suspendEscape) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, suspendEscape]);

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 px-4 py-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="surface relative flex max-h-[84vh] w-full max-w-3xl flex-col overflow-hidden rounded-[1.9rem] border border-line shadow-2xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-5 pt-5 pb-3 sm:px-6">
          <div className="min-w-0">
            <p className="inline-flex items-center rounded-full border border-leaf/40 bg-leaf/15 px-2.5 py-1 text-[0.65rem] font-semibold tracking-[0.16em] text-leaf uppercase">
              {t.cladogram.guideKicker}
            </p>
            <h2 id={titleId} className="mt-3 text-2xl font-semibold tracking-tight text-balance text-ink sm:text-3xl">
              {t.cladogram.guideTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.panel.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-black/20 text-xl leading-none text-forest transition-colors hover:border-forest hover:bg-forest/15"
          >
            ×
          </button>
        </div>
        <div className="guide-scroll min-h-0 flex-1 overflow-y-auto px-5 pb-4 sm:px-6">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <GuideCard
              icon={<ForkIcon />}
              badge={sections.relation.badge}
              title={sections.relation.title}
              text={sections.relation.text}
              tone="border-leaf/35 bg-[color-mix(in_srgb,var(--leaf)_22%,var(--paper))] text-leaf"
              placement="md:col-span-7 md:row-span-2"
            />
            <GuideCard
              icon={<LensIcon />}
              badge={sections.use.badge}
              title={sections.use.title}
              text={sections.use.text}
              tone="border-gold/40 bg-[color-mix(in_srgb,var(--gold)_18%,var(--paper))] text-gold"
              placement="md:col-span-5"
            />
            <GuideCard
              icon={<MossIcon />}
              badge={sections.scope.badge}
              title={sections.scope.title}
              text={sections.scope.text}
              tone="border-[color-mix(in_srgb,var(--chart-line)_45%,transparent)] bg-[color-mix(in_srgb,var(--chart-line)_16%,var(--paper))] text-[var(--chart-line)]"
              placement="md:col-span-5"
            />
            <GuideCard
              icon={<GraftIcon />}
              badge={sections.graft.badge}
              title={sections.graft.title}
              text={sections.graft.text}
              tone="border-forest/45 bg-[color-mix(in_srgb,var(--forest)_24%,var(--paper))] text-forest"
              placement="md:col-span-8 md:col-start-5"
            />
          </div>
        </div>
        <label className="flex shrink-0 cursor-pointer items-center gap-3 border-t border-line px-5 py-4 text-sm font-semibold text-forest sm:px-6">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[var(--forest)]"
            onChange={(event) => {
              if (!event.target.checked) return;
              rememberGuide();
              onClose();
            }}
          />
          {t.cladogram.guideDismiss}
        </label>
      </div>
    </div>
  );
}
