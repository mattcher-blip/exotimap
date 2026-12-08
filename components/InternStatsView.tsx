"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "exotimap.internStats.key";

type AnalyticsSummary = {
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

type LoadState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: AnalyticsSummary };

function formatDuration(sec: number) {
  if (!Number.isFinite(sec) || sec <= 0) return "0 s";
  if (sec < 60) return `${sec} s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m < 60) return `${m} min ${s} s`;
  const h = Math.floor(m / 60);
  return `${h} h ${m % 60} min`;
}

function RankList({
  title,
  rows,
  empty,
}: {
  title: string;
  rows: { key: string; count: number }[];
  empty: string;
}) {
  return (
    <section className="rounded-3xl border border-line/80 bg-paper/70 p-5 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">
        {title}
      </h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{empty}</p>
      ) : (
        <ol className="mt-4 space-y-2">
          {rows.map((row) => (
            <li
              key={`${title}-${row.key}`}
              className="flex items-baseline justify-between gap-3 border-b border-line/50 pb-2 text-sm last:border-0"
            >
              <span className="min-w-0 truncate text-ink">{row.key}</span>
              <span className="shrink-0 tabular-nums font-semibold text-leaf">
                {row.count}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export function InternStatsView() {
  const [key, setKey] = useState("");
  const [days, setDays] = useState(30);
  const [state, setState] = useState<LoadState>({ status: "idle" });

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY) || "";
      if (stored) setKey(stored);
    } catch {
      // ignore
    }
  }, []);

  const unlocked = state.status === "ready";

  async function load(nextKey: string, nextDays: number) {
    setState({ status: "loading" });
    try {
      const response = await fetch("/api/analytics/summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-stats-key": nextKey,
        },
        body: JSON.stringify({ key: nextKey, days: nextDays }),
        cache: "no-store",
      });
      if (response.status === 401) {
        setState({ status: "error", message: "Zugang verweigert — Schlüssel prüfen." });
        return;
      }
      if (!response.ok) {
        setState({
          status: "error",
          message: "Zusammenfassung konnte nicht geladen werden.",
        });
        return;
      }
      const data = (await response.json()) as AnalyticsSummary;
      try {
        sessionStorage.setItem(STORAGE_KEY, nextKey);
      } catch {
        // ignore
      }
      setState({ status: "ready", data });
    } catch {
      setState({
        status: "error",
        message: "Netzwerkfehler — bitte später erneut versuchen.",
      });
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const clean = key.trim();
    if (!clean) {
      setState({ status: "error", message: "Bitte den Admin-Schlüssel eingeben." });
      return;
    }
    void load(clean, days);
  }

  const cards = useMemo(() => {
    if (state.status !== "ready") return [];
    const t = state.data.totals;
    return [
      { label: "Seitenaufrufe", value: String(t.pageViews) },
      { label: "Sessions", value: String(t.sessions) },
      { label: "Events gesamt", value: String(t.events) },
      {
        label: "Ø Verweildauer",
        value: formatDuration(t.avgDurationSec),
      },
      {
        label: "Summe Verweildauer",
        value: formatDuration(t.totalDurationSec),
      },
      {
        label: "Duration-Events",
        value: String(t.durationEvents),
      },
    ];
  }, [state]);

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-leaf">
            Intern · noindex
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Besucherstatistik
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted">
            Anonyme Session-Kennzahlen für exotimap. Keine Klartext-IPs, kein
            öffentlicher Nav-Link. Zugang nur mit{" "}
            <code className="rounded bg-paper px-1.5 py-0.5 text-leaf">
              ADMIN_STATS_KEY
            </code>
            .
          </p>
        </header>

        <form
          onSubmit={onSubmit}
          className="flex flex-col gap-3 rounded-3xl border border-line/80 bg-paper/70 p-5 sm:flex-row sm:items-end"
        >
          <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm">
            <span className="font-medium text-muted">Admin-Schlüssel</span>
            <input
              type="password"
              autoComplete="current-password"
              value={key}
              onChange={(event) => setKey(event.target.value)}
              className="h-11 rounded-2xl border border-line bg-cream px-3 text-ink outline-none focus:border-leaf"
              placeholder="ADMIN_STATS_KEY"
            />
          </label>
          <label className="flex w-full flex-col gap-1.5 text-sm sm:w-36">
            <span className="font-medium text-muted">Zeitraum</span>
            <select
              value={days}
              onChange={(event) => setDays(Number(event.target.value))}
              className="h-11 rounded-2xl border border-line bg-cream px-3 text-ink outline-none focus:border-leaf"
            >
              <option value={7}>7 Tage</option>
              <option value={30}>30 Tage</option>
              <option value={90}>90 Tage</option>
            </select>
          </label>
          <button
            type="submit"
            className="h-11 rounded-2xl bg-forest px-5 text-sm font-semibold text-paper hover:bg-forest-mid"
          >
            {state.status === "loading" ? "Lade…" : unlocked ? "Aktualisieren" : "Entsperren"}
          </button>
        </form>

        {state.status === "error" ? (
          <p className="rounded-2xl border border-danger-ink/30 bg-danger-bg px-4 py-3 text-sm text-danger-ink">
            {state.message}
          </p>
        ) : null}

        {state.status === "ready" ? (
          <>
            {!state.data.configured ? (
              <p className="rounded-2xl border border-line/80 bg-paper/70 px-4 py-3 text-sm text-muted">
                Supabase ist noch nicht konfiguriert (
                <code>SUPABASE_URL</code> +{" "}
                <code>SUPABASE_SERVICE_ROLE_KEY</code>). Die Migration unter{" "}
                <code>supabase/migrations/</code> anwenden, dann erscheinen
                Live-Zahlen hier.
              </p>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((card) => (
                <div
                  key={card.label}
                  className="rounded-3xl border border-line/80 bg-paper/70 p-5"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                    {card.label}
                  </p>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">
                    {card.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <RankList
                title="Herkunft (Land)"
                rows={state.data.byCountry}
                empty="Noch keine Herkunftsdaten."
              />
              <RankList
                title="Referrer"
                rows={state.data.byReferrer}
                empty="Noch keine Referrer."
              />
              <RankList
                title="Top-Seiten"
                rows={state.data.topPages}
                empty="Noch keine Seitenaufrufe."
              />
              <RankList
                title="Klicks & Aktionen"
                rows={state.data.topActions}
                empty="Noch keine UI-Aktionen."
              />
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
