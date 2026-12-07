-- User-authored recall prompts scheduled with an adaptive, lightweight spaced interval.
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
