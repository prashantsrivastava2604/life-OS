-- LifeOS V1.0 schema and upgrades. Safe to re-run in the Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.development_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  color text not null default '#a78bfa' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  score smallint not null default 0 check (score between 0 and 100),
  sort_order smallint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category_id uuid references public.development_categories(id) on delete set null,
  title text not null check (char_length(title) between 1 and 200),
  progress smallint not null default 0 check (progress between 0 and 100),
  due_on date,
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  check_in_interval_days smallint not null default 7 check (check_in_interval_days between 1 and 365),
  next_check_in_at timestamptz default (now() + interval '7 days'),
  last_check_in_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Upgrade goals created before check-in reminders were added.
alter table public.goals add column if not exists check_in_interval_days smallint not null default 7;
alter table public.goals add column if not exists next_check_in_at timestamptz default (now() + interval '7 days');
alter table public.goals add column if not exists last_check_in_at timestamptz;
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

create table if not exists public.activity_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category_id uuid references public.development_categories(id) on delete set null,
  title text not null check (char_length(title) between 1 and 200),
  detail text not null default '' check (char_length(detail) <= 500),
  duration_minutes integer check (duration_minutes is null or duration_minutes between 0 and 1440),
  happened_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists development_categories_user_order_idx on public.development_categories(user_id, sort_order);
create index if not exists goals_user_status_due_idx on public.goals(user_id, status, due_on);
create index if not exists goals_user_next_check_in_idx on public.goals(user_id, next_check_in_at) where status = 'active';
create index if not exists activity_entries_user_happened_idx on public.activity_entries(user_id, happened_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists development_categories_set_updated_at on public.development_categories;
create trigger development_categories_set_updated_at before update on public.development_categories
for each row execute function public.set_updated_at();
drop trigger if exists goals_set_updated_at on public.goals;
create trigger goals_set_updated_at before update on public.goals
for each row execute function public.set_updated_at();

create or replace function public.ensure_category_owner()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.category_id is not null and not exists (
    select 1 from public.development_categories c
    where c.id = new.category_id and c.user_id = new.user_id
  ) then
    raise exception 'Category must belong to the same user';
  end if;
  return new;
end;
$$;

drop trigger if exists goals_category_owner_check on public.goals;
create trigger goals_category_owner_check before insert or update of category_id, user_id on public.goals
for each row execute function public.ensure_category_owner();
drop trigger if exists activity_category_owner_check on public.activity_entries;
create trigger activity_category_owner_check before insert or update of category_id, user_id on public.activity_entries
for each row execute function public.ensure_category_owner();

alter table public.development_categories enable row level security;
alter table public.goals enable row level security;
alter table public.activity_entries enable row level security;

drop policy if exists "Users manage their own development categories" on public.development_categories;
create policy "Users manage their own development categories" on public.development_categories
for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users manage their own goals" on public.goals;
create policy "Users manage their own goals" on public.goals
for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users manage their own activity entries" on public.activity_entries;
create policy "Users manage their own activity entries" on public.activity_entries
for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.development_categories to authenticated;
grant select, insert, update, delete on public.goals to authenticated;
grant select, insert, update, delete on public.activity_entries to authenticated;

-- Device subscriptions for web push reminders.
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (endpoint like 'https://%')
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions(user_id);
alter table public.push_subscriptions enable row level security;
drop policy if exists "Users manage their own push subscriptions" on public.push_subscriptions;
create policy "Users manage their own push subscriptions" on public.push_subscriptions
for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.push_subscriptions to authenticated;

create table if not exists public.push_deliveries (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  subscription_id uuid not null references public.push_subscriptions(id) on delete cascade,
  due_at timestamptz not null,
  sent_at timestamptz not null default now(),
  unique (goal_id, subscription_id, due_at)
);
alter table public.push_deliveries enable row level security;

create table if not exists public.knowledge_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  prompt text not null check (char_length(prompt) between 1 and 500),
  answer text not null check (char_length(answer) between 1 and 5000),
  interval_days smallint not null default 1 check (interval_days between 1 and 3650),
  repetition_count integer not null default 0 check (repetition_count >= 0),
  next_review_at timestamptz not null default (now() + interval '1 day'),
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists knowledge_items_user_review_idx on public.knowledge_items(user_id, next_review_at);
alter table public.knowledge_items enable row level security;
drop policy if exists "Users manage their own knowledge items" on public.knowledge_items;
create policy "Users manage their own knowledge items" on public.knowledge_items
for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.knowledge_items to authenticated;

create table if not exists public.knowledge_push_deliveries (
  id uuid primary key default gen_random_uuid(),
  knowledge_item_id uuid not null references public.knowledge_items(id) on delete cascade,
  subscription_id uuid not null references public.push_subscriptions(id) on delete cascade,
  due_at timestamptz not null,
  sent_at timestamptz not null default now(),
  unique (knowledge_item_id, subscription_id, due_at)
);
alter table public.knowledge_push_deliveries enable row level security;

-- Seed a starter set of categories for new users.
create or replace function public.create_default_lifeos_categories()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.development_categories (user_id, name, color, sort_order)
  values
    (new.id, 'Mind', '#a78bfa', 0),
    (new.id, 'Body', '#38bdf8', 1),
    (new.id, 'Career', '#34d399', 2),
    (new.id, 'Relationships', '#fb923c', 3),
    (new.id, 'Finance', '#f472b6', 4),
    (new.id, 'Creativity', '#facc15', 5)
  on conflict (user_id, name) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_lifeos_categories on auth.users;
create trigger on_auth_user_created_lifeos_categories after insert on auth.users
for each row execute function public.create_default_lifeos_categories();

-- Seed users who existed before this schema was applied.
insert into public.development_categories (user_id, name, color, sort_order)
select users.id, seed.name, seed.color, seed.sort_order
from auth.users users
cross join (values
  ('Mind', '#a78bfa', 0),
  ('Body', '#38bdf8', 1),
  ('Career', '#34d399', 2),
  ('Relationships', '#fb923c', 3),
  ('Finance', '#f472b6', 4),
  ('Creativity', '#facc15', 5)
) as seed(name, color, sort_order)
on conflict (user_id, name) do nothing;
