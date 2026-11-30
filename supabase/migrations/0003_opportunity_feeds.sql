alter table public.opportunities
  add column if not exists source_id text,
  add column if not exists feed_last_seen_at timestamptz;

create unique index if not exists idx_opportunities_source_source_id
  on public.opportunities (source, source_id);

alter table public.opportunities
  drop constraint if exists opportunities_work_mode_check;

alter table public.opportunities
  add constraint opportunities_work_mode_check
  check (work_mode in ('remote', 'hybrid', 'on-site', 'unspecified'));
