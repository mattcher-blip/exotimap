import {
  geoFromHeaders,
  insertAnalyticsEvents,
  normalizeAnalyticsEvent,
  type AnalyticsEventInput,
} from "@/lib/analytics-server";

const MAX_BATCH = 25;

export async function POST(request: Request) {
  try {
    const geo = geoFromHeaders(request.headers);
    const body = (await request.json().catch(() => null)) as {
      events?: unknown;
    } | null;
    const raw = Array.isArray(body?.events) ? body.events : [];
    const events: AnalyticsEventInput[] = [];

    for (const item of raw.slice(0, MAX_BATCH)) {
      const normalized = normalizeAnalyticsEvent(item);
      if (!normalized) continue;
      if (!normalized.country) normalized.country = geo.country;
      if (!normalized.region) normalized.region = geo.region;
      if (!normalized.referrer_host) {
        const ref = request.headers.get("referer");
        if (ref) {
          try {
            normalized.referrer_host = new URL(ref).hostname.replace(/^www\./, "");
          } catch {
            // ignore
          }
        }
      }
      events.push(normalized);
    }

    if (events.length === 0) {
      return new Response(null, { status: 204 });
    }

    await insertAnalyticsEvents(events);
    return new Response(null, { status: 204 });
  } catch {
    // Never fail the client experience because of analytics.
    return new Response(null, { status: 204 });
  }
}
