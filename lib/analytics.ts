/**
 * Lightweight, non-blocking client analytics for exotimap.
 * Random session_id in sessionStorage — no cleartext IP, no tracking cookies.
 */

export type AnalyticsEventType = "page_view" | "duration" | "click" | "action";

export type TrackPayload = {
  type: AnalyticsEventType;
  path?: string;
  label?: string;
  target?: string;
  durationSec?: number;
  meta?: Record<string, unknown>;
};

const SESSION_KEY = "exotimap.analytics.session";
const QUEUE_LIMIT = 40;
const FLUSH_MS = 4000;

type QueueItem = {
  session_id: string;
  event_type: AnalyticsEventType;
  path: string;
  referrer_host: string | null;
  locale: string | null;
  label: string | null;
  target: string | null;
  duration_sec: number | null;
  meta: Record<string, unknown>;
};

let queue: QueueItem[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let started = false;
let pathStartedAt = 0;
let currentPath = "";
let visibleSince = 0;
let activeMs = 0;

function clip(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function randomId() {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
  } catch {
    // ignore
  }
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function sessionId() {
  if (typeof window === "undefined") return "";
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing && existing.length >= 8) return existing;
    const next = randomId();
    sessionStorage.setItem(SESSION_KEY, next);
    return next;
  } catch {
    return randomId();
  }
}

function referrerHost() {
  if (typeof document === "undefined") return null;
  try {
    const raw = document.referrer;
    if (!raw) return null;
    const host = new URL(raw).hostname.replace(/^www\./, "");
    if (!host) return null;
    if (host === window.location.hostname.replace(/^www\./, "")) return "internal";
    return clip(host, 120) || null;
  } catch {
    return "unknown";
  }
}

function localeHint() {
  if (typeof document === "undefined") return null;
  return (
    clip(document.documentElement.lang, 16) ||
    clip(navigator.language, 16) ||
    null
  );
}

function pagePath(explicit?: string) {
  if (explicit) return clip(explicit, 240) || "/";
  if (typeof window === "undefined") return "/";
  return clip(window.location.pathname || "/", 240) || "/";
}

function enqueue(item: QueueItem) {
  queue.push(item);
  if (queue.length > QUEUE_LIMIT) queue = queue.slice(-QUEUE_LIMIT);
  scheduleFlush();
}

function scheduleFlush() {
  if (flushTimer != null) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flush();
  }, FLUSH_MS);
}

async function flush() {
  if (typeof window === "undefined" || queue.length === 0) return;
  const batch = queue;
  queue = [];
  const body = JSON.stringify({ events: batch });
  try {
    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/analytics/collect", blob)) return;
    }
    await fetch("/api/analytics/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      cache: "no-store",
    });
  } catch {
    // Silent — analytics must never break the site.
  }
}

function pushEvent(payload: TrackPayload) {
  if (typeof window === "undefined") return;
  const path = pagePath(payload.path);
  enqueue({
    session_id: sessionId(),
    event_type: payload.type,
    path,
    referrer_host: referrerHost(),
    locale: localeHint(),
    label: clip(payload.label, 120) || null,
    target: clip(payload.target, 160) || null,
    duration_sec:
      typeof payload.durationSec === "number" && Number.isFinite(payload.durationSec)
        ? Math.max(0, Math.min(86400, Math.round(payload.durationSec)))
        : null,
    meta: payload.meta && typeof payload.meta === "object" ? payload.meta : {},
  });
}

function markVisible() {
  if (document.visibilityState === "visible") {
    visibleSince = performance.now();
  }
}

function accumulateHidden() {
  if (visibleSince > 0) {
    activeMs += Math.max(0, performance.now() - visibleSince);
    visibleSince = 0;
  }
}

function emitDuration() {
  if (!currentPath || pathStartedAt <= 0) return;
  accumulateHidden();
  const sec = Math.round(activeMs / 1000);
  if (sec < 1) return;
  pushEvent({
    type: "duration",
    path: currentPath,
    durationSec: sec,
    label: "dwell",
  });
}

function startPath(path: string) {
  emitDuration();
  currentPath = path;
  pathStartedAt = performance.now();
  activeMs = 0;
  visibleSince = document.visibilityState === "visible" ? performance.now() : 0;
  pushEvent({ type: "page_view", path, label: "page" });
}

function actionLabelFromElement(el: Element | null) {
  if (!el) return null;
  const analytics = el.closest("[data-analytics]") as HTMLElement | null;
  if (analytics?.dataset.analytics) return clip(analytics.dataset.analytics, 120);
  const link = el.closest("a[href]") as HTMLAnchorElement | null;
  if (link?.href) {
    try {
      const url = new URL(link.href, window.location.origin);
      if (url.origin === window.location.origin) {
        return `nav:${url.pathname}`;
      }
      return `out:${url.hostname.replace(/^www\./, "")}`;
    } catch {
      return "link";
    }
  }
  const button = el.closest("button,[role='button']") as HTMLElement | null;
  if (button) {
    const named =
      clip(button.getAttribute("aria-label"), 80) ||
      clip(button.textContent, 60);
    return named ? `ui:${named}` : "ui:button";
  }
  return null;
}

function onClickCapture(event: MouseEvent) {
  const target = event.target as Element | null;
  const label = actionLabelFromElement(target);
  if (!label) return;
  const link = target?.closest("a[href]") as HTMLAnchorElement | null;
  pushEvent({
    type: "click",
    label,
    target: link ? clip(link.getAttribute("href"), 160) || undefined : undefined,
  });
}

function onVisibility() {
  if (document.visibilityState === "hidden") {
    accumulateHidden();
    emitDuration();
    void flush();
    pathStartedAt = performance.now();
    activeMs = 0;
  } else {
    markVisible();
  }
}

function onPageHide() {
  accumulateHidden();
  emitDuration();
  void flush();
}

/** Fire a named UI action (search, modal, filter). Never throws. */
export function trackAction(
  label: string,
  opts?: { target?: string; path?: string; meta?: Record<string, unknown> },
) {
  try {
    pushEvent({
      type: "action",
      label: clip(label, 120) || "action",
      target: clip(opts?.target, 160) || undefined,
      path: opts?.path,
      meta: opts?.meta,
    });
  } catch {
    // ignore
  }
}

/** Record inbound visits that arrived via a shared link (`?ref=share`). Once per path. */
let shareRefTrackedPath = "";
export function trackShareRefVisit() {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("ref") !== "share") return;
    const path = pagePath();
    if (shareRefTrackedPath === path) return;
    shareRefTrackedPath = path;
    trackAction("share_ref_visit", {
      path,
      meta: {
        ref: "share",
        query: clip(window.location.search, 160),
      },
    });
  } catch {
    // ignore
  }
}

/** Record a page view for the current (or given) path. */
export function trackPageView(path?: string) {
  try {
    startPath(pagePath(path));
  } catch {
    // ignore
  }
}

/** Flush remaining dwell time for the active path. */
export function trackDurationFlush() {
  try {
    emitDuration();
    void flush();
  } catch {
    // ignore
  }
}

/**
 * Start global listeners once. Safe to call repeatedly.
 * Skips the internal stats page so admin browsing stays out of the funnel.
 */
export function initAnalytics() {
  if (typeof window === "undefined" || started) return;
  if (window.location.pathname.startsWith("/intern-stats")) return;
  started = true;
  try {
    startPath(pagePath());
    document.addEventListener("click", onClickCapture, true);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
  } catch {
    started = false;
  }
}

/** Update the tracked path after client-side navigations. */
export function noteAnalyticsPath(path: string) {
  if (typeof window === "undefined" || !started) return;
  if (path.startsWith("/intern-stats")) return;
  const next = pagePath(path);
  if (next === currentPath) return;
  startPath(next);
}
