-- Social aggregates for CALL IT.
-- No accounts, no identifiers: only counts per card and per day.

create table if not exists public.card_tallies (
  date text not null,
  card_id text not null,
  choice text not null check (choice in ('follow', 'fade')),
  n integer not null default 0,
  primary key (date, card_id, choice)
);

create table if not exists public.day_scores (
  id bigint generated always as identity primary key,
  date text not null,
  score integer not null,
  created_at timestamptz not null default now()
);

create index if not exists day_scores_date_idx on public.day_scores (date);

create or replace function public.tally_card(p_date text, p_card_id text, p_choice text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_choice not in ('follow', 'fade') then
    raise exception 'bad choice';
  end if;
  insert into public.card_tallies (date, card_id, choice, n)
  values (p_date, p_card_id, p_choice, 1)
  on conflict (date, card_id, choice) do update set n = card_tallies.n + 1;
end;
$$;

create or replace function public.day_stats(p_date text, p_score integer)
returns table (players bigint, median numeric, better_pct numeric)
language sql
stable
as $$
  with s as (select score from public.day_scores where date = p_date)
  select count(*)::bigint,
         percentile_cont(0.5) within group (order by score),
         coalesce(round(100.0 * (select count(*) from s where score < p_score) / nullif(count(*), 0)), 0)
  from s;
$$;

alter table public.card_tallies enable row level security;
alter table public.day_scores enable row level security;

revoke all on public.card_tallies from anon, authenticated, public;
revoke all on public.day_scores from anon, authenticated, public;
revoke all on function public.tally_card(text, text, text) from anon, authenticated, public;
revoke all on function public.day_stats(text, integer) from anon, authenticated, public;
