-- D2R Farming Tracker - Supabase Schema & RLS Policies
-- Run this script in your Supabase Project SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Characters
create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  d2_class text not null,
  build text not null default '',
  mf integer not null default 0 check (mf >= 0 and mf <= 2000),
  is_hardcore boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Farming Sessions
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  character_id uuid references public.characters(id) on delete set null,
  character_name text not null,
  character_class text not null,
  mf integer not null default 0,
  is_hardcore boolean not null default false,
  difficulty text not null default 'hell' check (difficulty in ('normal', 'nightmare', 'hell')),
  zone text not null,
  is_terror_zone boolean not null default false,
  player_count integer not null default 1 check (player_count between 1 and 8),
  status text not null default 'active' check (status in ('active', 'completed')),
  run_count integer not null default 0 check (run_count >= 0),
  total_duration_ms bigint not null default 0 check (total_duration_ms >= 0),
  notes text not null default '',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

-- 3. Individual Runs
create table if not exists public.runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  session_id uuid not null references public.sessions(id) on delete cascade,
  run_number integer not null check (run_number >= 1),
  duration_ms bigint not null default 0 check (duration_ms >= 0),
  completed_at timestamptz not null default now()
);

-- 4. Item Drops
create table if not exists public.drops (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  session_id uuid not null references public.sessions(id) on delete cascade,
  run_number integer not null default 1 check (run_number >= 0),
  item_name text not null,
  category text not null check (
    category in ('rune', 'unique', 'set', 'rare', 'magic', 'base', 'charm', 'jewel', 'key_essence', 'other')
  ),
  is_ethereal boolean not null default false,
  is_high_rune boolean not null default false,
  note text not null default '',
  image_path text,
  dropped_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_characters_user on public.characters (user_id, created_at desc);
create index if not exists idx_sessions_user_started on public.sessions (user_id, started_at desc);
create index if not exists idx_runs_session_number on public.runs (session_id, run_number);
create index if not exists idx_drops_user_dropped on public.drops (user_id, dropped_at desc);
create index if not exists idx_drops_session on public.drops (session_id, run_number);

-- Enable Row Level Security
alter table public.characters enable row level security;
alter table public.sessions enable row level security;
alter table public.runs enable row level security;
alter table public.drops enable row level security;

-- Characters RLS Policies
drop policy if exists "characters_select_own" on public.characters;
create policy "characters_select_own" on public.characters
  for select using (auth.uid() = user_id);

drop policy if exists "characters_insert_own" on public.characters;
create policy "characters_insert_own" on public.characters
  for insert with check (auth.uid() = user_id);

drop policy if exists "characters_update_own" on public.characters;
create policy "characters_update_own" on public.characters
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "characters_delete_own" on public.characters;
create policy "characters_delete_own" on public.characters
  for delete using (auth.uid() = user_id);

-- Sessions RLS Policies
drop policy if exists "sessions_select_own" on public.sessions;
create policy "sessions_select_own" on public.sessions
  for select using (auth.uid() = user_id);

drop policy if exists "sessions_insert_own" on public.sessions;
create policy "sessions_insert_own" on public.sessions
  for insert with check (auth.uid() = user_id);

drop policy if exists "sessions_update_own" on public.sessions;
create policy "sessions_update_own" on public.sessions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "sessions_delete_own" on public.sessions;
create policy "sessions_delete_own" on public.sessions
  for delete using (auth.uid() = user_id);

-- Runs RLS Policies
drop policy if exists "runs_select_own" on public.runs;
create policy "runs_select_own" on public.runs
  for select using (auth.uid() = user_id);

drop policy if exists "runs_insert_own" on public.runs;
create policy "runs_insert_own" on public.runs
  for insert with check (auth.uid() = user_id);

drop policy if exists "runs_update_own" on public.runs;
create policy "runs_update_own" on public.runs
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "runs_delete_own" on public.runs;
create policy "runs_delete_own" on public.runs
  for delete using (auth.uid() = user_id);

-- Drops RLS Policies
drop policy if exists "drops_select_own" on public.drops;
create policy "drops_select_own" on public.drops
  for select using (auth.uid() = user_id);

drop policy if exists "drops_insert_own" on public.drops;
create policy "drops_insert_own" on public.drops
  for insert with check (auth.uid() = user_id);

drop policy if exists "drops_update_own" on public.drops;
create policy "drops_update_own" on public.drops
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "drops_delete_own" on public.drops;
create policy "drops_delete_own" on public.drops
  for delete using (auth.uid() = user_id);

-- Private Storage Bucket for Drop Screenshots
insert into storage.buckets (id, name, public)
values ('drop-screenshots', 'drop-screenshots', false)
on conflict (id) do nothing;

-- Storage RLS Policies (path format: {user_id}/{session_id}/{filename})
drop policy if exists "drop_screenshots_select_own" on storage.objects;
create policy "drop_screenshots_select_own" on storage.objects
  for select using (
    bucket_id = 'drop-screenshots'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "drop_screenshots_insert_own" on storage.objects;
create policy "drop_screenshots_insert_own" on storage.objects
  for insert with check (
    bucket_id = 'drop-screenshots'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "drop_screenshots_delete_own" on storage.objects;
create policy "drop_screenshots_delete_own" on storage.objects
  for delete using (
    bucket_id = 'drop-screenshots'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Safe migrations for existing databases (idempotent)
alter table public.characters
  add column if not exists is_hardcore boolean not null default false;

alter table public.sessions
  add column if not exists is_hardcore boolean not null default false;

alter table public.sessions
  add column if not exists difficulty text not null default 'hell'
  check (difficulty in ('normal', 'nightmare', 'hell'));
