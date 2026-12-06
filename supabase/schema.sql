-- Hiraya V1 Supabase Postgres Schema
-- Run this in your Supabase SQL Editor when connecting live accounts & cloud sync.

create extension if not exists pgcrypto;

-- 1. User profiles (settings & unlock rules)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  language_pref text not null default 'both' check (language_pref in ('en', 'tl', 'both')),
  unlock_hour int not null default 6 check (unlock_hour >= 4 and unlock_hour <= 11),
  pending_unlock_hour int check (pending_unlock_hour >= 4 and pending_unlock_hour <= 11),
  unlock_time text not null default '06:00',
  pending_unlock_time text,
  pending_unlock_effective_date date,
  timezone text not null default 'Asia/Manila',
  first_seen_date date not null default current_date,
  sound_enabled boolean not null default true,
  ai_quotes_enabled boolean not null default true,
  push_subscription jsonb,
  last_notified_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Curated + Original Bilingual Quotes
create table if not exists public.quotes (
  id text primary key,
  text_en text not null,
  text_tl text not null,
  author text not null default '',
  source_type text not null check (source_type in ('proverb', 'classic', 'original', 'ai')),
  is_golden_eligible boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Daily Unlocks (one row per user per unlocked day; missing past days = "miss it, lose it")
create table if not exists public.daily_unlocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  unlock_date date not null,
  quote_id text not null references public.quotes (id),
  is_golden boolean not null default false,
  opened_at timestamptz not null default now(),
  is_favorited boolean not null default false,
  reflection text,
  unique (user_id, unlock_date)
);

-- 4. Letters to Future Me (body remains locked by RLS/app until unlock_date)
create table if not exists public.future_letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text,
  body text not null,
  unlock_date date not null,
  opened_at timestamptz,
  created_at timestamptz not null default now()
);

-- Server-time helper RPC so clients cannot cheat unlocks by changing device clock
create or replace function public.get_server_time()
returns timestamptz
language sql
stable
as $$
  select now();
$$;

grant execute on function public.get_server_time() to anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select on public.quotes to anon, authenticated;
grant insert, update on public.quotes to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.daily_unlocks to authenticated;
grant select, insert, update, delete on public.future_letters to authenticated;

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.quotes enable row level security;
alter table public.daily_unlocks enable row level security;
alter table public.future_letters enable row level security;

drop policy if exists "Users manage own profile" on public.profiles;
create policy "Users manage own profile"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Quotes are readable by everyone" on public.quotes;
create policy "Quotes are readable by everyone"
  on public.quotes for select
  using (true);

drop policy if exists "Authenticated users can insert quotes" on public.quotes;
create policy "Authenticated users can insert quotes"
  on public.quotes for insert
  to authenticated
  with check (true);

drop policy if exists "Users manage own daily unlocks" on public.daily_unlocks;
create policy "Users manage own daily unlocks"
  on public.daily_unlocks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own future letters" on public.future_letters;
create policy "Users manage own future letters"
  on public.future_letters for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles add column if not exists unlock_time text not null default '06:00';
alter table public.profiles add column if not exists pending_unlock_time text;
alter table public.profiles add column if not exists last_notified_date date;
