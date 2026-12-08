-- Privacy-friendly site analytics for exotimap.
-- No cleartext IP. Session IDs are random client tokens, not user accounts.
-- Apply in the Supabase SQL editor (or via CLI) before enabling live ingest.

create table if not exists public.site_analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  event_type text not null
    check (event_type in ('page_view', 'duration', 'click', 'action')),
  path text not null default '/',
  referrer_host text,
  country text,
  region text,
  locale text,
  label text,
  target text,
  duration_sec integer
    check (duration_sec is null or (duration_sec >= 0 and duration_sec <= 86400)),
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists site_analytics_events_created_at_idx
  on public.site_analytics_events (created_at desc);

create index if not exists site_analytics_events_session_id_idx
  on public.site_analytics_events (session_id);

create index if not exists site_analytics_events_type_created_idx
  on public.site_analytics_events (event_type, created_at desc);

create index if not exists site_analytics_events_path_created_idx
  on public.site_analytics_events (path, created_at desc);

alter table public.site_analytics_events enable row level security;

-- Public clients never read or write directly. The Next.js API uses the
-- service role key, which bypasses RLS.
drop policy if exists site_analytics_events_no_public on public.site_analytics_events;
create policy site_analytics_events_no_public
  on public.site_analytics_events
  for all
  to anon, authenticated
  using (false)
  with check (false);

comment on table public.site_analytics_events is
  'Anonymous session analytics for exotimap (page views, dwell time, UI actions).';
