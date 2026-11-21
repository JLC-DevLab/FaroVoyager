-- Faro Voyager · Supabase PostgreSQL foundation (draft for review before applying)
-- PostgreSQL 15+; not yet deployed. Public access to echoes MUST go through server API.
create table if not exists public.echoes (
  echo_id uuid primary key,
  schema_version text not null default 'FV-RECEIPT-1',
  message text not null check (char_length(message) between 1 and 140),
  created_at_utc timestamptz not null,
  source_observed_at_utc timestamptz not null,
  distance_km_snapshot double precision not null check (distance_km_snapshot > 0),
  light_seconds_approx double precision not null check (light_seconds_approx > 0),
  estimated_completion_utc timestamptz not null,
  propagation_model text not null,
  checksum_crc32 char(8) not null,
  sha256 char(64) not null unique,
  visibility text not null default 'private' check (visibility in ('private','public')),
  moderation_state text not null default 'pending' check (moderation_state in ('pending','approved','rejected')),
  receipt_json jsonb not null,
  stored_at timestamptz not null default now(),
  constraint completion_after_creation check (estimated_completion_utc > created_at_utc)
);
create index if not exists idx_echoes_created_desc on public.echoes (created_at_utc desc);
create index if not exists idx_echoes_public_approved on public.echoes (created_at_utc desc)
  where visibility='public' and moderation_state='approved';
alter table public.echoes enable row level security;
-- No anon/authenticated RLS policies: database access denied by default.
-- Server API must use a privileged service role ONLY in server-side code, never in the browser.
-- Future: separate moderation credentials, distributed anti-spam, deletion/retention schedule.
