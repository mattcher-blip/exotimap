"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { usePrefs } from "@/components/Preferences";
import { trackAction } from "@/lib/analytics";
import {
  downloadBlob,
  renderShareCard,
  shareBlobWithFallback,
  type ShareCardFormat,
  type ShareCardPayload,
} from "@/lib/shareCardCanvas";
import {
  EXOTIMAP_ORIGIN,
  fillShareTemplate,
  shareCardCopy,
  withShareRef,
} from "@/lib/shareCardI18n";

export type ShareCardModalProps = {
  open: boolean;
  onClose: () => void;
  payload: ShareCardPayload | null;
  /** Absolute or site-relative destination for the shared link. */
  sharePath: string;
  analyticsLabel?: string;
  analyticsMeta?: Record<string, unknown>;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "exotimap";
}

export function ShareCardModal({
  open,
  onClose,
  payload,
  sharePath,
  analyticsLabel = "share_card",
  analyticsMeta,
}: ShareCardModalProps) {
  const { locale } = usePrefs();
  const copy = shareCardCopy[locale];
  const titleId = useId();
  const [format, setFormat] = useState<ShareCardFormat>("feed");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const shareUrl = useMemo(() => withShareRef(sharePath), [sharePath]);

  const shareText = useMemo(() => {
    if (!payload) return "";
    if (payload.kind === "game") {
      return fillShareTemplate(copy.gameShareText, {
        rank: payload.rank,
        score: payload.scoreLine || `${payload.stars}/3 ${copy.stars}`,
      });
    }
    return fillShareTemplate(copy.discoveryShareText, {
      name: payload.commonName,
      scientific: payload.scientificName,
      family: payload.family || "—",
    });
  }, [payload, copy]);

  useEffect(() => {
    if (!open || !payload) return;
    let cancelled = false;
    let objectUrl: string | null = null;
    setBusy(true);
    setNote("");
    setPreviewUrl(null);
    setBlob(null);
    void renderShareCard(payload, format, copy)
      .then(({ blob: nextBlob }) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(nextBlob);
        setBlob(nextBlob);
        setPreviewUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setNote(copy.shareFailed);
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, payload, format, copy]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !payload) return null;
  const card = payload;

  const filename =
    card.kind === "game"
      ? `exotimap-memory-${slugify(card.rank)}-${format}.png`
      : `exotimap-${slugify(card.scientificName || card.commonName)}-${format}.png`;
  const shareTitle = card.kind === "game" ? card.title : card.commonName;

  async function onShare() {
    if (!blob) return;
    trackAction(analyticsLabel, {
      path: typeof window !== "undefined" ? window.location.pathname : "/",
      meta: { via: "native_or_clipboard", format, kind: card.kind, ...analyticsMeta },
    });
    const result = await shareBlobWithFallback({
      blob,
      filename,
      title: shareTitle,
      text: shareText,
      url: shareUrl,
    });
    if (result === "shared") setNote(copy.shared);
    else if (result === "copied") setNote(copy.copied);
    else setNote(copy.shareFailed);
  }

  function onSave() {
    if (!blob) return;
    downloadBlob(blob, filename);
    trackAction(analyticsLabel, {
      path: typeof window !== "undefined" ? window.location.pathname : "/",
      meta: { via: "download", format, kind: card.kind, ...analyticsMeta },
    });
    setNote(copy.saved);
  }

  async function onCopyLink() {
    const text = `${shareText}\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      setNote(copy.copied);
      trackAction(analyticsLabel, {
        path: typeof window !== "undefined" ? window.location.pathname : "/",
        meta: { via: "copy_link", format, kind: card.kind, ...analyticsMeta },
      });
    } catch {
      setNote(copy.shareFailed);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/65 p-3 sm:items-center sm:p-6"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] border border-line bg-cream p-5 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.85)]"
      >
        <p className="text-xs font-semibold tracking-[0.16em] text-gold uppercase">{copy.preview}</p>
        <h2 id={titleId} className="mt-1 text-2xl font-semibold text-ink">
          {copy.modalTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{copy.modalLead}</p>

        <fieldset className="mt-4">
          <legend className="text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">
            {copy.format}
          </legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(
              [
                ["feed", copy.formatFeed, copy.formatFeedHint],
                ["story", copy.formatStory, copy.formatStoryHint],
              ] as const
            ).map(([id, label, hint]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFormat(id)}
                className={`rounded-2xl border px-3 py-2 text-left transition ${
                  format === id
                    ? "border-forest bg-forest/15 text-ink"
                    : "border-line bg-paper/50 text-muted hover:border-forest/50"
                }`}
              >
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block text-[11px] opacity-80">{hint}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div
          className={`mt-4 overflow-hidden rounded-[1.25rem] border border-line bg-[#0c1410] ${
            format === "story" ? "mx-auto max-w-[220px]" : "w-full"
          }`}
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="" className="block h-auto w-full" />
          ) : (
            <div
              className={`grid place-items-center text-sm text-muted ${
                format === "story" ? "aspect-[9/16]" : "aspect-square"
              }`}
            >
              {busy ? copy.generating : "—"}
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            disabled={!blob || busy}
            onClick={() => void onShare()}
            className="rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-paper disabled:opacity-50"
          >
            {copy.shareCard}
          </button>
          <p className="text-center text-[11px] text-muted">{copy.shareCardHint}</p>
          <div className="mt-1 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!blob || busy}
              onClick={onSave}
              className="rounded-full border border-line px-3 py-2 text-sm font-semibold text-forest disabled:opacity-50"
            >
              {copy.savePng}
            </button>
            <button
              type="button"
              onClick={() => void onCopyLink()}
              className="rounded-full border border-line px-3 py-2 text-sm font-semibold text-forest"
            >
              {copy.copyLink}
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="mt-1 rounded-full px-3 py-2 text-sm font-semibold text-muted"
          >
            {copy.close}
          </button>
        </div>
        {note ? <p className="mt-3 text-xs text-gold">{note}</p> : null}
        <p className="mt-2 text-[11px] text-muted">{shareUrl.replace(EXOTIMAP_ORIGIN, "").slice(0, 80)}</p>
      </div>
    </div>
  );
}
