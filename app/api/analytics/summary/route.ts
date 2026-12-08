import {
  adminStatsKeyOk,
  analyticsConfigured,
  loadAnalyticsSummary,
} from "@/lib/analytics-server";

function keyFromRequest(request: Request, body: Record<string, unknown> | null) {
  return (
    request.headers.get("x-admin-stats-key") ||
    (typeof body?.key === "string" ? body.key : "") ||
    ""
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!adminStatsKeyOk(keyFromRequest(request, body))) {
      return Response.json({ error: "unauthorized" }, { status: 401 });
    }
    if (!process.env.ADMIN_STATS_KEY?.trim()) {
      return Response.json(
        { error: "ADMIN_STATS_KEY is not configured" },
        { status: 503 },
      );
    }

    const daysRaw = Number(body?.days ?? 30);
    const days = Number.isFinite(daysRaw) ? Math.max(1, Math.min(90, daysRaw)) : 30;
    const summary = await loadAnalyticsSummary(days);
    return Response.json({
      ...summary,
      configured: analyticsConfigured(),
    });
  } catch {
    return Response.json({ error: "summary_failed" }, { status: 500 });
  }
}
