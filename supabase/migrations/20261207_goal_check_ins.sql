-- Adds configurable in-app check-ins to existing LifeOS goals.
alter table public.goals
  add column if not exists check_in_interval_days smallint not null default 7;

alter table public.goals
  add column if not exists next_check_in_at timestamptz default (now() + interval '7 days');

alter table public.goals
  add column if not exists last_check_in_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'goals_check_in_interval_days_check'
      and conrelid = 'public.goals'::regclass
  ) then
    alter table public.goals add constraint goals_check_in_interval_days_check
      check (check_in_interval_days between 1 and 365);
  end if;
end;
$$;

create index if not exists goals_user_next_check_in_idx
  on public.goals(user_id, next_check_in_at)
  where status = 'active';
