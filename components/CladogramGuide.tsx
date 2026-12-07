"use client";

import { useEffect, useId } from "react";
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
        className="surface relative max-h-full w-full max-w-lg overflow-y-auto rounded-[1.75rem] border border-line px-6 pt-5 pb-5 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.panel.close}
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-line text-lg leading-none text-forest hover:border-forest"
        >
          ×
        </button>
        <h2 id={titleId} className="pr-10 text-2xl font-semibold tracking-tight text-ink">
          {t.cladogram.guideTitle}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-ink">{t.cladogram.guideText}</p>
        <label className="mt-6 flex cursor-pointer items-center gap-3 border-t border-line pt-4 text-sm font-semibold text-forest">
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
