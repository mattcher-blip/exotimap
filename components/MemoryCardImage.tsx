"use client";

import { useEffect, useRef, useState } from "react";

type ImageStatus = "loading" | "ready" | "error";

type Props = {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  imgClassName?: string;
  /** When false, failed loads use a quiet static icon (no ♣ card-back). */
  showMarkFallback?: boolean;
  onStatus?: (status: ImageStatus) => void;
  /** Safety timeout before forcing error if neither load nor error fires. */
  loadTimeoutMs?: number;
};

function readElementStatus(img: HTMLImageElement | null): ImageStatus | null {
  if (!img) return null;
  if (img.complete) {
    return img.naturalWidth > 0 ? "ready" : "error";
  }
  return null;
}

/**
 * Memory face image with spinner while loading and a botanical fallback on error
 * (never shows the browser broken-image `[?]` icon).
 * Honors cached images via `img.complete`, plus onLoad/onError and a load timeout.
 */
export function MemoryCardImage({
  src,
  alt,
  title,
  className = "",
  imgClassName = "h-full w-full object-cover",
  showMarkFallback = true,
  onStatus,
  loadTimeoutMs = 2500,
}: Props) {
  const [status, setStatus] = useState<ImageStatus>(() => (src ? "loading" : "error"));
  const imgRef = useRef<HTMLImageElement | null>(null);
  const onStatusRef = useRef(onStatus);
  onStatusRef.current = onStatus;

  useEffect(() => {
    onStatusRef.current?.(status);
  }, [status]);

  useEffect(() => {
    if (!src) {
      setStatus("error");
      return;
    }

    setStatus("loading");
    let cancelled = false;

    const syncFromDom = () => {
      if (cancelled) return;
      const fromDom = readElementStatus(imgRef.current);
      if (fromDom) setStatus(fromDom);
    };

    // After paint the <img> exists; cached images are often already complete.
    const raf = window.requestAnimationFrame(() => {
      syncFromDom();
      window.requestAnimationFrame(syncFromDom);
    });

    const timer = window.setTimeout(() => {
      if (cancelled) return;
      setStatus((current) => {
        if (current !== "loading") return current;
        return readElementStatus(imgRef.current) ?? "error";
      });
    }, Math.max(500, loadTimeoutMs));

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [src, loadTimeoutMs]);

  return (
    <span className={`relative block h-full w-full overflow-hidden bg-[#1a2620] ${className}`}>
      {status === "loading" ? (
        <span
          className="absolute inset-0 z-[1] grid place-items-center bg-[#1a2620]"
          role="status"
          aria-label="Loading"
        >
          <span className="memory-image-spinner" />
        </span>
      ) : null}

      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          key={src}
          src={src}
          alt={alt}
          className={`${imgClassName} transition-opacity duration-200 ${
            status === "ready" ? "opacity-100" : "opacity-0"
          }`}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={(event) => {
            if (event.currentTarget.naturalWidth > 0) setStatus("ready");
            else setStatus("error");
          }}
          onError={() => setStatus("error")}
        />
      ) : null}

      {status === "error" && showMarkFallback ? (
        <span className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-1 bg-[linear-gradient(160deg,#1a2620_0%,#24382c_55%,#1a2620_100%)] px-2 text-center">
          <span className="text-base text-[#d4a574]/80 sm:text-lg" aria-hidden="true">
            ♣
          </span>
          {title ? (
            <span className="line-clamp-3 text-[10px] font-semibold leading-snug text-[#f3efe4] sm:text-[11px]">
              {title}
            </span>
          ) : null}
        </span>
      ) : null}

      {status === "error" && !showMarkFallback ? (
        <span
          className="absolute inset-0 z-[2] grid place-items-center bg-[#e8f2eb] text-[#0c6e42]"
          aria-hidden="true"
        >
          <span className="text-lg">✿</span>
        </span>
      ) : null}
    </span>
  );
}
