/**
 * Server helpers for anonymous site analytics.
 * Uses the Supabase REST API with the service role key — no extra npm package.
 */

export type AnalyticsEventType = "page_view" | "duration" | "click" | "action";

export type AnalyticsEventInput = {
  session_id: string;
  event_type: AnalyticsEventType;
  path?: string;
  referrer_host?: string | null;
  country?: string | null;
  region?: string | null;
  locale?: string | null;
  label?: string | null;
  target?: string | null;
  duration_sec?: number | null;
  meta?: Record<string, unknown> | null;
};

export type AnalyticsSummary = {
  configured: boolean;
  rangeDays: number;
  totals: {
    events: number;
    pageViews: number;
    sessions: number;
    durationEvents: number;
    totalDurationSec: number;
    avgDurationSec: number;
  };
  byCountry: { key: string; count: number }[];
  byReferrer: { key: string; count: number }[];
  topPages: { key: string; count: number }[];
  topActions: { key: string; count: number }[];
};

const EVENT_TYPES = new Set<AnalyticsEventType>([
  "page_view",
  "duration",
  "click",
  "action",
]);

function clip(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function cleanMeta(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, unknown> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    const safeKey = clip(key, 40);
    if (!safeKey) continue;
    if (typeof raw === "string") out[safeKey] = clip(raw, 120);
    else if (typeof raw === "number" && Number.isFinite(raw)) {
      out[safeKey] = Math.round(raw * 1000) / 1000;
    } else if (typeof raw === "boolean") out[safeKey] = raw;
  }
  return out;
}

export function normalizeAnalyticsEvent(
  raw: unknown,
): AnalyticsEventInput | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const session_id = clip(row.session_id, 80);
  const event_type = clip(row.event_type, 32) as AnalyticsEventType;
  if (!session_id || !EVENT_TYPES.has(event_type)) return null;

  let duration_sec: number | null = null;
  if (row.duration_sec != null && row.duration_sec !== "") {
    const n = Number(row.duration_sec);
    if (Number.isFinite(n)) {
      duration_sec = Math.max(0, Math.min(86400, Math.round(n)));
    }
  }

  return {
    session_id,
    event_type,
    path: clip(row.path, 240) || "/",
    referrer_host: clip(row.referrer_host, 120) || null,
    country: clip(row.country, 64) || null,
    region: clip(row.region, 64) || null,
    locale: clip(row.locale, 16) || null,
    label: clip(row.label, 120) || null,
    target: clip(row.target, 160) || null,
    duration_sec,
    meta: cleanMeta(row.meta),
  };
}

export function analyticsConfigured() {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  ).trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ""
  ).trim();
  return Boolean(url && key);
}

function supabaseConfig() {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  )
    .trim()
    .replace(/\/$/, "");
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ""
  ).trim();
  if (!url || !key) return null;
  return { url, key };
}

export function geoFromHeaders(headers: Headers): {
  country: string;
  region: string;
} {
  const country =
    clip(headers.get("x-vercel-ip-country"), 64) ||
    clip(headers.get("cf-ipcountry"), 64) ||
    clip(headers.get("x-country-code"), 64) ||
    "unknown";
  const region =
    clip(headers.get("x-vercel-ip-country-region"), 64) ||
    clip(headers.get("x-vercel-ip-city"), 64) ||
    clip(headers.get("cf-region"), 64) ||
    "unknown";
  return {
    country: country === "XX" ? "unknown" : country.toLowerCase(),
    region: region.toLowerCase() || "unknown",
  };
}

export function adminStatsKeyOk(provided: string | null | undefined) {
  const expected = process.env.ADMIN_STATS_KEY?.trim() || "";
  if (!expected) return false;
  const got = String(provided || "").trim();
  if (!got || got.length !== expected.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expected.length; i += 1) {
    mismatch |= expected.charCodeAt(i) ^ got.charCodeAt(i);
  }
  return mismatch === 0;
}

export async function insertAnalyticsEvents(
  events: AnalyticsEventInput[],
): Promise<{ ok: boolean; skipped?: boolean }> {
  if (events.length === 0) return { ok: true };
  const cfg = supabaseConfig();
  if (!cfg) return { ok: true, skipped: true };

  const rows = events.map((event) => ({
    session_id: event.session_id,
    event_type: event.event_type,
    path: event.path || "/",
    referrer_host: event.referrer_host || null,
    country: event.country || "unknown",
    region: event.region || "unknown",
    locale: event.locale || null,
    label: event.label || null,
    target: event.target || null,
    duration_sec: event.duration_sec ?? null,
    meta: event.meta || {},
  }));

  try {
    const response = await fetch(`${cfg.url}/rest/v1/site_analytics_events`, {
      method: "POST",
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(rows),
      cache: "no-store",
    });
    if (!response.ok) return { ok: false };
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

type RawRow = {
  session_id: string;
  event_type: string;
  path: string | null;
  referrer_host: string | null;
  country: string | null;
  label: string | null;
  target: string | null;
  duration_sec: number | null;
};

function topCounts(
  rows: string[],
  limit = 12,
): { key: string; count: number }[] {
  const map = new Map<string, number>();
  for (const key of rows) {
    const clean = key.trim() || "unknown";
    map.set(clean, (map.get(clean) || 0) + 1);
  }
  return [...map.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))
    .slice(0, limit);
}

export async function loadAnalyticsSummary(
  rangeDays = 30,
): Promise<AnalyticsSummary> {
  const empty: AnalyticsSummary = {
    configured: analyticsConfigured(),
    rangeDays,
    totals: {
      events: 0,
      pageViews: 0,
      sessions: 0,
      durationEvents: 0,
      totalDurationSec: 0,
      avgDurationSec: 0,
    },
    byCountry: [],
    byReferrer: [],
    topPages: [],
    topActions: [],
  };

  const cfg = supabaseConfig();
  if (!cfg) return empty;

  const since = new Date(
    Date.now() - Math.max(1, Math.min(90, rangeDays)) * 24 * 60 * 60 * 1000,
  ).toISOString();

  try {
    const url = new URL(`${cfg.url}/rest/v1/site_analytics_events`);
    url.searchParams.set(
      "select",
      "session_id,event_type,path,referrer_host,country,label,target,duration_sec",
    );
    url.searchParams.set("created_at", `gte.${since}`);
    url.searchParams.set("order", "created_at.desc");
    url.searchParams.set("limit", "5000");

    const response = await fetch(url, {
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
      },
      cache: "no-store",
    });
    if (!response.ok) return empty;
    const rows = (await response.json()) as RawRow[];
    if (!Array.isArray(rows)) return empty;

    const sessions = new Set<string>();
    let pageViews = 0;
    let durationEvents = 0;
    let totalDurationSec = 0;
    const countries: string[] = [];
    const referrers: string[] = [];
    const pages: string[] = [];
    const actions: string[] = [];

    for (const row of rows) {
      if (row.session_id) sessions.add(row.session_id);
      if (row.event_type === "page_view") {
        pageViews += 1;
        pages.push(row.path || "/");
        countries.push(row.country || "unknown");
        referrers.push(row.referrer_host || "direct");
      } else if (row.event_type === "duration") {
        durationEvents += 1;
        totalDurationSec += Math.max(0, Number(row.duration_sec) || 0);
      } else if (row.event_type === "click" || row.event_type === "action") {
        const label = row.label || row.target || row.event_type;
        actions.push(label);
      }
    }

    return {
      configured: true,
      rangeDays,
      totals: {
        events: rows.length,
        pageViews,
        sessions: sessions.size,
        durationEvents,
        totalDurationSec,
        avgDurationSec:
          durationEvents > 0
            ? Math.round(totalDurationSec / durationEvents)
            : 0,
      },
      byCountry: topCounts(countries),
      byReferrer: topCounts(referrers),
      topPages: topCounts(pages),
      topActions: topCounts(actions),
    };
  } catch {
    return empty;
  }
}
