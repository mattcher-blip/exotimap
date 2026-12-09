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
  const [livePhotoBroken, setLivePhotoBroken] = useState(false);

  const shareUrl = useMemo(() => withShareRef(sharePath), [sharePath]);
  const discoveryPhoto =
    payload?.kind === "discovery" && payload.imageUrl && !livePhotoBroken
      ? payload.imageUrl
      : null;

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
    setLivePhotoBroken(false);
  }, [payload]);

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

  const showLiveDiscovery = Boolean(discoveryPhoto);
  const previewReady = Boolean(previewUrl);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/65 p-2 sm:items-center sm:p-3"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[min(90dvh,36rem)] w-full max-w-sm flex-col overflow-hidden rounded-[1.25rem] border border-line bg-cream shadow-[0_28px_70px_-24px_rgba(0,0,0,0.85)]"
      >
        <div className="shrink-0 px-3.5 pt-3.5 sm:px-4 sm:pt-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.16em] text-gold uppercase">
                {copy.preview}
              </p>
              <h2 id={titleId} className="mt-0.5 text-lg font-semibold leading-tight text-ink sm:text-xl">
                {copy.modalTitle}
              </h2>
            </div>
            <button
              type="button"
              aria-label={copy.close}
              onClick={onClose}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-lg leading-none text-muted hover:text-ink"
            >
              ×
            </button>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {(
              [
                ["feed", copy.formatFeed],
                ["story", copy.formatStory],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFormat(id)}
                className={`rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition ${
                  format === id
                    ? "border-forest bg-forest/15 text-ink"
                    : "border-line bg-paper/50 text-muted hover:border-forest/50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-2.5 sm:px-4">
          {/* Discovery: show the real fruit photo immediately; canvas PNG overlays when ready. */}
          <div
            className={`relative overflow-hidden rounded-xl border border-line bg-[#0c1410] ${
              format === "story" ? "mx-auto w-[min(100%,9.5rem)]" : "w-full"
            }`}
          >
            {showLiveDiscovery ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={discoveryPhoto!}
                alt={card.kind === "discovery" ? card.commonName : ""}
                className={`mx-auto block h-auto w-full object-cover ${
                  format === "story" ? "aspect-[9/16] max-h-[38vh]" : "aspect-[4/3] max-h-[34vh]"
                } ${previewReady ? "opacity-0" : "opacity-100"}`}
                referrerPolicy="no-referrer"
                onError={() => setLivePhotoBroken(true)}
              />
            ) : null}

            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt=""
                className={`mx-auto block h-auto max-h-[38vh] w-full object-contain ${
                  showLiveDiscovery ? "absolute inset-0" : ""
                }`}
              />
            ) : !showLiveDiscovery ? (
              <div
                className={`grid place-items-center text-xs text-muted ${
                  format === "story" ? "aspect-[9/16] max-h-[38vh]" : "aspect-[4/3] max-h-[34vh]"
                }`}
              >
                {busy ? copy.generating : "—"}
              </div>
            ) : null}

            {showLiveDiscovery && busy && !previewReady ? (
              <p className="absolute inset-x-0 bottom-0 bg-black/45 px-2 py-1 text-center text-[10px] text-paper/90">
                {copy.generating}
              </p>
            ) : null}
          </div>

          {card.kind === "discovery" ? (
            <p className="mt-1.5 truncate text-center text-xs text-muted">
              <span className="font-semibold text-ink">{card.commonName}</span>
              <span className="mx-1">·</span>
              <em>{card.scientificName}</em>
            </p>
          ) : null}
        </div>

        <div className="shrink-0 space-y-1.5 border-t border-line px-3.5 py-2.5 sm:px-4 sm:py-3">
          <button
            type="button"
            disabled={!blob || busy}
            onClick={() => void onShare()}
            className="w-full rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper disabled:opacity-50"
          >
            {copy.shareCard}
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={!blob || busy}
              onClick={onSave}
              className="rounded-full border border-line px-2.5 py-1.5 text-[11px] font-semibold text-forest disabled:opacity-50"
            >
              {copy.savePng}
            </button>
            <button
              type="button"
              onClick={() => void onCopyLink()}
              className="rounded-full border border-line px-2.5 py-1.5 text-[11px] font-semibold text-forest"
            >
              {copy.copyLink}
            </button>
          </div>
          {note ? <p className="text-[11px] text-gold">{note}</p> : null}
          <p className="truncate text-[10px] text-muted">
            {shareUrl.replace(EXOTIMAP_ORIGIN, "").slice(0, 96)}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full px-3 py-1 text-[11px] font-semibold text-muted hover:text-ink"
          >
            {copy.close}
          </button>
        </div>
      </div>
    </div>
  );
}
