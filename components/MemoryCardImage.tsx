"use client";

import { useEffect, useState } from "react";

type Props = {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  imgClassName?: string;
  /** When false, failed loads stay blank (no ♣ card-back placeholder). */
  showMarkFallback?: boolean;
  onStatus?: (status: "loading" | "ready" | "error") => void;
};

/**
 * Memory face image with spinner while loading and a botanical fallback on error
 * (never shows the browser broken-image `[?]` icon).
 */
export function MemoryCardImage({
  src,
  alt,
  title,
  className = "",
  imgClassName = "h-full w-full object-cover",
  showMarkFallback = true,
  onStatus,
}: Props) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">(() =>
    src ? "loading" : "error",
  );

  useEffect(() => {
    if (!src) {
      setStatus("error");
      return;
    }
    setStatus("loading");
  }, [src]);

  useEffect(() => {
    onStatus?.(status);
  }, [status, onStatus]);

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

      {status !== "error" && src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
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
    </span>
  );
}
