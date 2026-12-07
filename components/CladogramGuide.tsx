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
  title,
  text,
  className,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  className: string;
}) {
  return (
    <article className={`rounded-2xl px-4 py-3.5 ${className}`}>
      <div className="flex items-start gap-3">
        <span className="mt-0.5 shrink-0">{icon}</span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold tracking-tight text-ink">{title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/90">{text}</p>
        </div>
      </div>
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
        className="surface relative flex max-h-[82vh] w-full max-w-lg flex-col overflow-hidden rounded-[1.75rem] border border-line shadow-2xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 px-6 pt-5 pb-3">
          <h2 id={titleId} className="text-2xl font-semibold tracking-tight text-balance text-ink">
            {t.cladogram.guideTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.panel.close}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-lg leading-none text-forest hover:border-forest"
          >
            ×
          </button>
        </div>
        <div className="guide-scroll min-h-0 flex-1 space-y-3 overflow-y-auto px-6 pb-4">
          <GuideCard
            icon={<ForkIcon />}
            title={sections.relation.title}
            text={sections.relation.text}
            className="bg-[color-mix(in_srgb,var(--leaf)_18%,var(--paper))] text-leaf"
          />
          <GuideCard
            icon={<LensIcon />}
            title={sections.use.title}
            text={sections.use.text}
            className="bg-[color-mix(in_srgb,var(--gold)_18%,var(--paper))] text-gold"
          />
          <GuideCard
            icon={<MossIcon />}
            title={sections.scope.title}
            text={sections.scope.text}
            className="bg-[color-mix(in_srgb,var(--chart-line)_14%,var(--paper))] text-[var(--chart-line)]"
          />
          <GuideCard
            icon={<GraftIcon />}
            title={sections.graft.title}
            text={sections.graft.text}
            className="bg-[color-mix(in_srgb,var(--forest)_20%,var(--paper))] text-forest"
          />
        </div>
        <label className="flex shrink-0 cursor-pointer items-center gap-3 border-t border-line px-6 py-4 text-sm font-semibold text-forest">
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
