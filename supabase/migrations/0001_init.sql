-- AlgoMentor AI — initial schema
-- Run this in the Supabase SQL editor (or via `supabase db push`).

create extension if not exists pgcrypto;

-- ─────────────────────────────────────────────────────────────────────────
-- profiles
-- ─────────────────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  target_role text default 'Software Engineer',
  preferred_language text not null default 'python',
  created_at timestamptz not null default now()
);

-- Auto-create a profile whenever a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────────────────────────────────
-- problems
-- ─────────────────────────────────────────────────────────────────────────
create table public.problems (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  tags text[] not null default '{}',
  statement text not null,
  examples jsonb not null default '[]',
  constraints text not null default '',
  starter_code jsonb not null default '{}',
  expected_approach text not null default '',
  expected_time_complexity text not null default '',
  expected_space_complexity text not null default '',
  common_mistakes text[] not null default '{}',
  follow_up_questions text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- sessions
-- ─────────────────────────────────────────────────────────────────────────
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  problem_id uuid not null references public.problems (id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'completed')),
  mode text not null default 'interview',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  final_score int,
  hints_used int not null default 0,
  solution_revealed boolean not null default false,
  report jsonb
);

create index sessions_user_idx on public.sessions (user_id, started_at desc);
create index sessions_problem_idx on public.sessions (problem_id);

-- ─────────────────────────────────────────────────────────────────────────
-- messages
-- ─────────────────────────────────────────────────────────────────────────
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions (id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamptz not null default now()
);

create index messages_session_idx on public.messages (session_id, created_at);

-- ─────────────────────────────────────────────────────────────────────────
-- submissions
-- ─────────────────────────────────────────────────────────────────────────
create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions (id) on delete cascade,
  language text not null,
  code text not null,
  ai_feedback jsonb,
  correctness_score int,
  complexity_score int,
  communication_score int,
  created_at timestamptz not null default now()
);

create index submissions_session_idx on public.submissions (session_id, created_at);

-- ─────────────────────────────────────────────────────────────────────────
-- user_progress  (one row per user × problem × topic)
-- ─────────────────────────────────────────────────────────────────────────
create table public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  problem_id uuid not null references public.problems (id) on delete cascade,
  topic text not null,
  mastery_score int not null default 0,
  attempts int not null default 0,
  solved boolean not null default false,
  last_seen timestamptz not null default now(),
  unique (user_id, problem_id, topic)
);

create index user_progress_user_idx on public.user_progress (user_id);
create index user_progress_topic_idx on public.user_progress (user_id, topic);

-- ─────────────────────────────────────────────────────────────────────────
-- Row Level Security
-- ─────────────────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.problems enable row level security;
alter table public.sessions enable row level security;
alter table public.messages enable row level security;
alter table public.submissions enable row level security;
alter table public.user_progress enable row level security;

-- profiles: users manage their own row
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- problems: readable by any signed-in user (writes only via service role)
create policy "problems_select_authenticated" on public.problems
  for select to authenticated using (true);

-- sessions: users manage their own sessions
create policy "sessions_select_own" on public.sessions
  for select using (auth.uid() = user_id);
create policy "sessions_insert_own" on public.sessions
  for insert with check (auth.uid() = user_id);
create policy "sessions_update_own" on public.sessions
  for update using (auth.uid() = user_id);

-- messages: scoped through the owning session
create policy "messages_select_own" on public.messages
  for select using (
    exists (
      select 1 from public.sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );
create policy "messages_insert_own" on public.messages
  for insert with check (
    exists (
      select 1 from public.sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );

-- submissions: scoped through the owning session
create policy "submissions_select_own" on public.submissions
  for select using (
    exists (
      select 1 from public.sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );
create policy "submissions_insert_own" on public.submissions
  for insert with check (
    exists (
      select 1 from public.sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );

-- user_progress: users manage their own rows
create policy "progress_select_own" on public.user_progress
  for select using (auth.uid() = user_id);
create policy "progress_insert_own" on public.user_progress
  for insert with check (auth.uid() = user_id);
create policy "progress_update_own" on public.user_progress
  for update using (auth.uid() = user_id);
