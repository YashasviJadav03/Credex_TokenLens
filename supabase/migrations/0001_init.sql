-- TokenLens initial schema: reports, leads, events
-- Public report data and personal lead data live in separate tables.
-- Raw plain-English workload descriptions are NEVER stored.

create extension if not exists pgcrypto;

create table if not exists public.reports (
  id text primary key check (char_length(id) = 21),
  input_snapshot jsonb not null,
  result_snapshot jsonb not null,
  catalog_version text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company text,
  role text,
  spend_band text,
  kind text not null check (kind in ('report', 'price_alert')),
  consent boolean not null default false,
  report_id text references public.reports(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_leads_report_id on public.leads(report_id);
create index if not exists idx_leads_created_at on public.leads(created_at desc);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_events_name_created on public.events(name, created_at desc);

-- Row Level Security: enabled with NO anon/authenticated policies.
-- Only the server-side service_role key may read or write these tables.
alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.events enable row level security;
