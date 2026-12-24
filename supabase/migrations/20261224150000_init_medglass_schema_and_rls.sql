-- ============================================================================
-- MedGlass Platform Schema, Indexes, Triggers & Strict Row Level Security
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Dedicated Admin Allowlist (RBAC without user_metadata or SECURITY DEFINER)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

revoke all on public.admin_users from anon;
grant select on public.admin_users to authenticated;

drop policy if exists "admin_users_select_self" on public.admin_users;
create policy "admin_users_select_self"
  on public.admin_users
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 2. Subjects Table
create table if not exists public.subjects (
  id text primary key,
  name text not null,
  short_name text not null,
  accent_hex text not null,
  accent_rgb text not null,
  light_accent_hex text not null,
  light_accent_rgb text not null,
  subtitle text not null,
  description text not null,
  exam_weight text not null,
  mcq_pool_count integer not null default 0,
  icon_key text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.subjects enable row level security;

grant select on public.subjects to anon, authenticated;
grant insert, update, delete on public.subjects to authenticated;

drop policy if exists "subjects_public_read" on public.subjects;
create policy "subjects_public_read"
  on public.subjects
  for select
  to anon, authenticated
  using (true);

drop policy if exists "subjects_admin_insert" on public.subjects;
create policy "subjects_admin_insert"
  on public.subjects
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "subjects_admin_update" on public.subjects;
create policy "subjects_admin_update"
  on public.subjects
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "subjects_admin_delete" on public.subjects;
create policy "subjects_admin_delete"
  on public.subjects
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

-- 3. Lectures Table
create table if not exists public.lectures (
  id text primary key,
  module_id text not null default 'module-103',
  subject_id text not null references public.subjects(id) on delete cascade,
  lecture_number integer not null default 1,
  lecture_code text not null default 'L01',
  title text not null,
  subtitle text not null default '',
  instructor text not null default 'Module 103 Faculty',
  duration_label text not null default '30:00',
  duration_seconds integer not null default 1800,
  video_url text not null default '',
  thumbnail_url text not null default '',
  notes_light_url text not null default '',
  notes_dark_url text not null default '',
  notes_page_count text not null default '',
  mcq_light_url text not null default '',
  mcq_dark_url text not null default '',
  mcq_count_label text not null default '',
  high_yield_summary jsonb not null default '[]'::jsonb,
  chapters jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  sort_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_lectures_subject_sort
  on public.lectures (subject_id, sort_order, lecture_number);

create index if not exists idx_lectures_module_published_sort
  on public.lectures (module_id, published, sort_order);

alter table public.lectures enable row level security;

grant select on public.lectures to anon, authenticated;
grant insert, update, delete on public.lectures to authenticated;

drop policy if exists "lectures_anon_read_published" on public.lectures;
create policy "lectures_anon_read_published"
  on public.lectures
  for select
  to anon
  using (published = true);

drop policy if exists "lectures_auth_read" on public.lectures;
create policy "lectures_auth_read"
  on public.lectures
  for select
  to authenticated
  using (
    published = true
    or exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "lectures_admin_insert" on public.lectures;
create policy "lectures_admin_insert"
  on public.lectures
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "lectures_admin_update" on public.lectures;
create policy "lectures_admin_update"
  on public.lectures
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "lectures_admin_delete" on public.lectures;
create policy "lectures_admin_delete"
  on public.lectures
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

-- 4. MCQs Table
create table if not exists public.mcqs (
  id text primary key default ('mcq-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  lecture_id text not null references public.lectures(id) on delete cascade,
  tag text not null check (tag in ('TRAP', 'HIGH-YIELD', 'HIGH LEVEL', 'WRITTEN KEY', 'CORE')),
  question text not null,
  options jsonb not null,
  correct_index integer not null check (correct_index >= 0 and correct_index <= 5),
  explanation text not null,
  sort_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_mcqs_lecture_sort
  on public.mcqs (lecture_id, sort_order);

alter table public.mcqs enable row level security;

grant select on public.mcqs to anon, authenticated;
grant insert, update, delete on public.mcqs to authenticated;

drop policy if exists "mcqs_anon_read_published" on public.mcqs;
create policy "mcqs_anon_read_published"
  on public.mcqs
  for select
  to anon
  using (
    exists (
      select 1 from public.lectures l
      where l.id = lecture_id and l.published = true
    )
  );

drop policy if exists "mcqs_auth_read" on public.mcqs;
create policy "mcqs_auth_read"
  on public.mcqs
  for select
  to authenticated
  using (
    exists (
      select 1 from public.lectures l
      where l.id = lecture_id and l.published = true
    )
    or exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "mcqs_admin_insert" on public.mcqs;
create policy "mcqs_admin_insert"
  on public.mcqs
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "mcqs_admin_update" on public.mcqs;
create policy "mcqs_admin_update"
  on public.mcqs
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "mcqs_admin_delete" on public.mcqs;
create policy "mcqs_admin_delete"
  on public.mcqs
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where a.user_id = (select auth.uid())
    )
  );

-- 5. Safe updated_at Trigger Function (fixed search_path)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_subjects_updated_at on public.subjects;
create trigger trg_subjects_updated_at
  before update on public.subjects
  for each row execute function public.set_updated_at();

drop trigger if exists trg_lectures_updated_at on public.lectures;
create trigger trg_lectures_updated_at
  before update on public.lectures
  for each row execute function public.set_updated_at();

drop trigger if exists trg_mcqs_updated_at on public.mcqs;
create trigger trg_mcqs_updated_at
  before update on public.mcqs
  for each row execute function public.set_updated_at();
