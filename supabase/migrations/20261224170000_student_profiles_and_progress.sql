-- ============================================================================
-- MedGlass Student Profiles & Synced Study Progress (Strict Per-User RLS)
-- ============================================================================

-- 1. Student Profiles Table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon;
grant select, insert, update on public.profiles to authenticated;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile row when a new student registers in Supabase Auth
create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when excluded.full_name <> '' then excluded.full_name
          else public.profiles.full_name
        end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.handle_new_user_profile();

revoke all on function public.handle_new_user_profile() from public, anon, authenticated;

-- Backfill profiles for any pre-existing auth users
insert into public.profiles (id, email, full_name)
select
  u.id,
  coalesce(u.email, ''),
  coalesce(u.raw_user_meta_data ->> 'full_name', 'MedGlass Admin')
from auth.users u
on conflict (id) do nothing;

-- 2. Per-User Synced Lecture & MCQ Study Progress Table
create table if not exists public.user_lecture_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lecture_id text not null references public.lectures(id) on delete cascade,
  watched boolean not null default false,
  last_position_seconds integer not null default 0,
  quiz_answers jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, lecture_id)
);

create index if not exists idx_user_lecture_progress_user_updated
  on public.user_lecture_progress (user_id, updated_at desc);

alter table public.user_lecture_progress enable row level security;
revoke all on public.user_lecture_progress from anon;
grant select, insert, update, delete on public.user_lecture_progress to authenticated;

drop policy if exists "progress_select_own" on public.user_lecture_progress;
create policy "progress_select_own"
  on public.user_lecture_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "progress_insert_own" on public.user_lecture_progress;
create policy "progress_insert_own"
  on public.user_lecture_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "progress_update_own" on public.user_lecture_progress;
create policy "progress_update_own"
  on public.user_lecture_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "progress_delete_own" on public.user_lecture_progress;
create policy "progress_delete_own"
  on public.user_lecture_progress
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop trigger if exists trg_user_lecture_progress_updated_at on public.user_lecture_progress;
create trigger trg_user_lecture_progress_updated_at
  before update on public.user_lecture_progress
  for each row execute function public.set_updated_at();
