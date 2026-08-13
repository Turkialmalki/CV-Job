create extension if not exists pgcrypto;

create table if not exists public.cv_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  candidate_email text,
  language text not null check (language in ('en','ar','mixed')),
  overall_score int not null check (overall_score between 0 and 100),
  ats_score int not null check (ats_score between 0 and 100),
  quality_score int not null check (quality_score between 0 and 100),
  job_match_score int check (job_match_score between 0 and 100),
  verdict text not null,
  source_text text not null,
  job_description text,
  result_json jsonb not null,
  unlocked boolean not null default false,
  access_token uuid not null default gen_random_uuid()
);

create index if not exists cv_reports_created_at_idx on public.cv_reports(created_at desc);
create unique index if not exists cv_reports_access_token_idx on public.cv_reports(access_token);

create table if not exists public.cv_review_feedback (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.cv_reports(id) on delete cascade,
  created_at timestamptz not null default now(),
  finding_id text,
  verdict text check (verdict in ('accepted','rejected','edited')),
  human_score int check (human_score between 0 and 100),
  human_note text,
  corrected_recommendation text
);

create table if not exists public.cv_unlocks (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.cv_reports(id) on delete cascade,
  created_at timestamptz not null default now(),
  provider text,
  provider_reference text,
  amount_minor int,
  currency text default 'SAR',
  status text not null default 'pending'
);

alter table public.cv_reports enable row level security;
alter table public.cv_review_feedback enable row level security;
alter table public.cv_unlocks enable row level security;

-- The app's server uses the Supabase service-role key. No public read policy is
-- created intentionally; candidate-facing access should go through a tokenized
-- server route rather than exposing raw resume data via the anon key.
