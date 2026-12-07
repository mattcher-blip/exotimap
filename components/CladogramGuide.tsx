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
  surface,
  accent,
  placement,
}: {
  icon: ReactNode;
  badge: string;
  title: string;
  text: string;
  surface: string;
  accent: string;
  placement: string;
}) {
  return (
    <article className={`relative overflow-hidden rounded-[1.6rem] border p-4 sm:p-5 ${surface} ${placement}`}>
      <span className={`pointer-events-none absolute -top-10 -right-8 h-28 w-28 rounded-full ${accent} opacity-40`} aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-3">
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[0.65rem] font-semibold tracking-[0.16em] uppercase ${accent}`}>
          {badge}
        </span>
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${accent}`}>{icon}</span>
      </div>
      <h3 className="relative mt-4 text-lg leading-tight font-semibold tracking-tight text-balance text-[#123026] sm:text-xl">
        {title}
      </h3>
      <p className="relative mt-2 text-sm leading-relaxed text-[#1d3b2c]">{text}</p>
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
      className="fixed inset-0 z-[55] flex items-start justify-center bg-black/55 px-4 pt-16 pb-20"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex min-h-0 max-h-[calc(100dvh-9rem)] w-full max-w-3xl flex-col overflow-hidden rounded-[1.9rem] border border-[#c5e0d0] bg-[#f7fbf6] text-[#163328] shadow-[0_28px_70px_-20px_rgba(10,42,28,0.45)]"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-5 pt-5 pb-3 sm:px-6">
          <div className="min-w-0">
            <p className="inline-flex items-center rounded-full bg-[#dff6e9] px-2.5 py-1 text-[0.65rem] font-semibold tracking-[0.16em] text-[#0c5c38] uppercase">
              {t.cladogram.guideKicker}
            </p>
            <h2 id={titleId} className="mt-3 text-2xl font-semibold tracking-tight text-balance text-[#10281c] sm:text-3xl">
              {t.cladogram.guideTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.panel.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#b7d7c6] bg-white text-xl leading-none text-[#0c5c38] transition-colors hover:border-[#0c5c38] hover:bg-[#e7f6ee]"
          >
            ×
          </button>
        </div>
        <div className="guide-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4 sm:px-6">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <GuideCard
              icon={<ForkIcon />}
              badge={sections.relation.badge}
              title={sections.relation.title}
              text={sections.relation.text}
              surface="border-[#b7e4cc] bg-[#e8f8ef]"
              accent="bg-[#d4f3e2] text-[#0c5c38]"
              placement="md:col-span-7 md:row-span-2"
            />
            <GuideCard
              icon={<LensIcon />}
              badge={sections.use.badge}
              title={sections.use.title}
              text={sections.use.text}
              surface="border-[#d3e4ae] bg-[#f4f8e8]"
              accent="bg-[#e4f0c4] text-[#3a5210]"
              placement="md:col-span-5"
            />
            <GuideCard
              icon={<MossIcon />}
              badge={sections.scope.badge}
              title={sections.scope.title}
              text={sections.scope.text}
              surface="border-[#b7e0da] bg-[#e7f6f4]"
              accent="bg-[#d2efeb] text-[#0e4f4a]"
              placement="md:col-span-5"
            />
            <GuideCard
              icon={<GraftIcon />}
              badge={sections.graft.badge}
              title={sections.graft.title}
              text={sections.graft.text}
              surface="border-[#c6e2b0] bg-[#f1f8e8]"
              accent="bg-[#dff3cc] text-[#24520f]"
              placement="md:col-span-8 md:col-start-5"
            />
          </div>
        </div>
        <label className="flex shrink-0 cursor-pointer items-center gap-3 border-t border-[#d5e7dc] px-5 py-4 text-sm font-semibold text-[#0c5c38] sm:px-6">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#0d8a52]"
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
