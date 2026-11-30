-- ============================================================
-- ELEVATEHER — Complete database schema (Supabase / PostgreSQL)
-- Run in Supabase SQL Editor (or via supabase migrations).
-- Idempotent where possible; safe to re-run with guards.
-- ============================================================

-- ---------- Extensions ----------
create extension if not exists "pgcrypto";

-- ---------- Profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  avatar_url text,
  role text not null default 'learner' check (role in ('learner','mentor','admin')),
  country text,
  location text,
  headline text,
  bio text,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile on signup; role is NOT user-settable here.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists profiles_updated on public.profiles;
create trigger profiles_updated before update on public.profiles
for each row execute function public.touch_updated_at();

-- ---------- Learner preferences ----------
create table if not exists public.learner_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  education_status text,
  interests text[] default '{}',
  skills text[] default '{}',
  experience_level text,
  learning_style text,
  career_goals text,
  weekly_hours numeric,
  pathway_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Mentor profiles & applications ----------
create table if not exists public.mentor_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  headline text not null default '',
  expertise text[] default '{}',
  background text not null default '',
  years_experience numeric,
  company text,
  availability text not null default '',
  is_approved boolean not null default false,
  is_accepting_mentees boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.mentor_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  full_name text not null,
  email text not null,
  headline text not null default '',
  expertise text[] default '{}',
  background text not null default '',
  years_experience numeric,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  review_notes text,
  created_at timestamptz not null default now()
);

-- ---------- Career pathways ----------
create table if not exists public.career_pathways (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  tagline text not null default '',
  description text not null default '',
  responsibilities jsonb default '[]',
  required_skills jsonb default '[]',
  roadmap jsonb default '[]',
  suggested_projects jsonb default '[]',
  tools jsonb default '[]',
  progression jsonb default '[]',
  job_roles jsonb default '[]',
  qualifications text default '',
  industry_insights text default '',
  salary_info text default '',
  category text not null default ''
);

-- ---------- Courses / modules / lessons ----------
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  category text not null,
  level text not null default 'beginner' check (level in ('beginner','intermediate','advanced')),
  estimated_hours numeric,
  cover_image_url text,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  position int not null default 0
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  content text not null default '',
  video_url text,
  resource_url text,
  resource_name text,
  position int not null default 0,
  estimated_minutes numeric,
  challenge text,
  quiz jsonb
);

-- ---------- Enrolment & progress ----------
create table if not exists public.course_enrolments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, course_id)
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create table if not exists public.learning_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,
  detail text,
  occurred_at timestamptz not null default now()
);
create index if not exists idx_learning_activity_user on public.learning_activity(user_id, occurred_at desc);

-- ---------- Challenges & assessments ----------
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses(id) on delete cascade,
  title text not null,
  prompt text not null,
  difficulty text not null default 'beginner',
  created_at timestamptz not null default now()
);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  pass_score int not null default 70
);

create table if not exists public.assessment_questions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  question text not null,
  options jsonb not null,
  answer int not null,
  position int not null default 0
);

create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  score int not null,
  passed boolean not null,
  answers jsonb not null default '[]',
  attempted_at timestamptz not null default now()
);

-- ---------- Certificates ----------
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  serial text not null unique default 'EH-' || upper(substr(md5(random()::text), 1, 12)),
  issued_at timestamptz not null default now(),
  unique (user_id, course_id)
);

-- ---------- Achievements ----------
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  icon text not null default 'award',
  tier text not null default 'bronze' check (tier in ('bronze','silver','gold'))
);

create table if not exists public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  earned_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

-- ---------- Mentorship ----------
create table if not exists public.mentorship_requests (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.profiles(id) on delete cascade,
  mentor_id uuid not null references public.mentor_profiles(id) on delete cascade,
  message text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  unique (learner_id, mentor_id)
);

create table if not exists public.mentorship_sessions (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.mentorship_requests(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  mentor_id uuid not null references public.mentor_profiles(id) on delete cascade,
  title text not null,
  scheduled_at timestamptz not null,
  meeting_url text,
  notes text,
  notes_visibility text not null default 'shared' check (notes_visibility in ('shared','private')),
  status text not null default 'scheduled' check (status in ('scheduled','completed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.mentorship_goals (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.mentorship_requests(id) on delete cascade,
  title text not null,
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.session_feedback (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.mentorship_sessions(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

-- ---------- Community ----------
create table if not exists public.community_groups (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  is_announcement_group boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.community_memberships (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.community_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (group_id, user_id)
);

create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references public.community_groups(id) on delete set null,
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text,
  content text not null,
  category text,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_posts_created on public.community_posts(created_at desc);

create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  parent_id uuid references public.community_comments(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.post_reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'heart',
  created_at timestamptz not null default now(),
  unique (post_id, user_id, kind)
);

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid references public.community_posts(id) on delete cascade,
  comment_id uuid references public.community_comments(id) on delete cascade,
  reason text not null,
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  starts_at timestamptz not null,
  location text,
  is_virtual boolean not null default true,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Career centre ----------
create table if not exists public.cv_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('cv','cover_letter')),
  title text not null,
  content text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.interview_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  question text not null,
  answer text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, question)
);

-- ---------- Portfolio ----------
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  technologies text[] default '{}',
  image_url text,
  github_url text,
  live_url text,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Opportunities ----------
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organisation text not null,
  description text not null,
  requirements text,
  opportunity_type text not null,
  location text,
  country text,
  work_mode text not null default 'remote' check (work_mode in ('remote','hybrid','on-site')),
  experience_level text,
  technology_category text,
  closing_date date,
  application_url text not null,
  source text not null default 'Admin',
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.saved_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid references public.opportunities(id) on delete set null,
  title text not null,
  organisation text not null,
  status text not null default 'saved' check (status in ('saved','applied','interviewing','offer','rejected','closed')),
  notes text,
  applied_at timestamptz,
  updated_at timestamptz not null default now()
);

-- ---------- Bookmarks & notifications ----------
create table if not exists public.user_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  item_type text not null,
  item_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on public.notifications(user_id, created_at desc);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles enable row level security;
alter table public.learner_preferences enable row level security;
alter table public.mentor_profiles enable row level security;
alter table public.mentor_applications enable row level security;
alter table public.career_pathways enable row level security;
alter table public.courses enable row level security;
alter table public.course_modules enable row level security;
alter table public.lessons enable row level security;
alter table public.course_enrolments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.learning_activity enable row level security;
alter table public.challenges enable row level security;
alter table public.assessments enable row level security;
alter table public.assessment_questions enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.certificates enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.mentorship_requests enable row level security;
alter table public.mentorship_sessions enable row level security;
alter table public.mentorship_goals enable row level security;
alter table public.session_feedback enable row level security;
alter table public.community_groups enable row level security;
alter table public.community_memberships enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.post_reactions enable row level security;
alter table public.content_reports enable row level security;
alter table public.events enable row level security;
alter table public.announcements enable row level security;
alter table public.cv_documents enable row level security;
alter table public.interview_answers enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.opportunities enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.job_applications enable row level security;
alter table public.user_bookmarks enable row level security;
alter table public.notifications enable row level security;

-- Helper: does an achievement/cert belong to a user with a public portfolio?
create or replace function public.is_public_achievement(target_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.portfolio_projects pp
    where pp.user_id = target_user and pp.is_public
  ) or exists (
    select 1 from public.profiles pr where pr.id = target_user and pr.role = 'admin'
  );
$$;

-- Helper: current role
create or replace function public.current_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ---------- profiles ----------
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select using (true);
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));
drop policy if exists "profiles admin update role" on public.profiles;
create policy "profiles admin update role" on public.profiles for update
  using (public.current_role() = 'admin');
drop policy if exists "profiles admin insert" on public.profiles;
create policy "profiles admin insert" on public.profiles for insert with check (public.current_role() = 'admin');

-- ---------- generic: user owns row ----------
drop policy if exists "learner prefs own" on public.learner_preferences;
create policy "learner prefs own" on public.learner_preferences for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "learning activity own" on public.learning_activity;
create policy "learning activity own" on public.learning_activity for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "cv docs own" on public.cv_documents;
create policy "cv docs own" on public.cv_documents for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "interview answers own" on public.interview_answers;
create policy "interview answers own" on public.interview_answers for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "bookmarks own" on public.user_bookmarks;
create policy "bookmarks own" on public.user_bookmarks for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "notifications own" on public.notifications;
create policy "notifications own" on public.notifications for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "saved opps own" on public.saved_opportunities;
create policy "saved opps own" on public.saved_opportunities for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "job apps own" on public.job_applications;
create policy "job apps own" on public.job_applications for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "attempts own" on public.assessment_attempts;
create policy "attempts own" on public.assessment_attempts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- mentor profiles ----------
drop policy if exists "mentor profiles read approved" on public.mentor_profiles;
create policy "mentor profiles read approved" on public.mentor_profiles for select
  using (is_approved or auth.uid() = user_id or public.current_role() = 'admin');
drop policy if exists "mentor profiles write own" on public.mentor_profiles;
create policy "mentor profiles write own" on public.mentor_profiles for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- mentor applications: user creates own + reads own; admin manages
drop policy if exists "mentor apps insert own" on public.mentor_applications;
create policy "mentor apps insert own" on public.mentor_applications for insert
  with check (auth.uid() = user_id);
drop policy if exists "mentor apps read own/admin" on public.mentor_applications;
create policy "mentor apps read own/admin" on public.mentor_applications for select
  using (auth.uid() = user_id or public.current_role() = 'admin');
drop policy if exists "mentor apps admin update" on public.mentor_applications;
create policy "mentor apps admin update" on public.mentor_applications for update
  using (public.current_role() = 'admin');
drop policy if exists "mentor apps admin delete" on public.mentor_applications;
create policy "mentor apps admin delete" on public.mentor_applications for delete
  using (public.current_role() = 'admin');

-- ---------- course content: published readable by authenticated, admin writes ----------
drop policy if exists "courses read" on public.courses;
create policy "courses read" on public.courses for select
  using (is_published or public.current_role() = 'admin');
drop policy if exists "courses admin write" on public.courses;
create policy "courses admin write" on public.courses for all
  using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

drop policy if exists "modules read" on public.course_modules;
create policy "modules read" on public.course_modules for select using (true);
drop policy if exists "modules admin write" on public.course_modules;
create policy "modules admin write" on public.course_modules for all
  using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

drop policy if exists "lessons read" on public.lessons;
create policy "lessons read" on public.lessons for select using (true);
drop policy if exists "lessons admin write" on public.lessons;
create policy "lessons admin write" on public.lessons for all
  using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

drop policy if exists "pathways read" on public.career_pathways;
create policy "pathways read" on public.career_pathways for select using (true);
drop policy if exists "pathways admin write" on public.career_pathways;
create policy "pathways admin write" on public.career_pathways for all
  using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

drop policy if exists "achievements read" on public.achievements;
create policy "achievements read" on public.achievements for select using (true);
drop policy if exists "achievements admin write" on public.achievements;
create policy "achievements admin write" on public.achievements for all
  using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

drop policy if exists "user achievements own read" on public.user_achievements;
create policy "user achievements own read" on public.user_achievements for select
  using (auth.uid() = user_id or is_public_achievement(user_id));
drop policy if exists "user achievements insert" on public.user_achievements;
create policy "user achievements insert" on public.user_achievements for insert
  with check (auth.uid() = user_id);

drop policy if exists "certs read own" on public.certificates;
create policy "certs read own" on public.certificates for select
  using (auth.uid() = user_id or is_public_achievement(user_id));
drop policy if exists "certs insert own" on public.certificates;
create policy "certs insert own" on public.certificates for insert
  with check (auth.uid() = user_id);
drop policy if exists "certs admin delete" on public.certificates;
create policy "certs admin delete" on public.certificates for delete
  using (public.current_role() = 'admin');

-- ---------- enrolments & progress ----------
drop policy if exists "enrolments own" on public.course_enrolments;
create policy "enrolments own" on public.course_enrolments for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "lesson progress own" on public.lesson_progress;
create policy "lesson progress own" on public.lesson_progress for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- challenges / assessments ----------
drop policy if exists "challenges read" on public.challenges;
create policy "challenges read" on public.challenges for select using (true);
drop policy if exists "challenges admin write" on public.challenges;
create policy "challenges admin write" on public.challenges for all
  using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

drop policy if exists "assessments read" on public.assessments;
create policy "assessments read" on public.assessments for select using (true);
drop policy if exists "assessments admin write" on public.assessments;
create policy "assessments admin write" on public.assessments for all
  using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

drop policy if exists "assessment questions read" on public.assessment_questions;
create policy "assessment questions read" on public.assessment_questions for select using (true);
drop policy if exists "assessment questions admin write" on public.assessment_questions;
create policy "assessment questions admin write" on public.assessment_questions for all
  using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

-- ---------- mentorship ----------
drop policy if exists "mreq read participants" on public.mentorship_requests;
create policy "mreq read participants" on public.mentorship_requests for select
  using (
    auth.uid() = learner_id
    or exists (select 1 from public.mentor_profiles mp where mp.id = mentor_id and mp.user_id = auth.uid())
    or public.current_role() = 'admin'
  );
drop policy if exists "mreq insert learner" on public.mentorship_requests;
create policy "mreq insert learner" on public.mentorship_requests for insert
  with check (auth.uid() = learner_id);
drop policy if exists "mreq mentor update" on public.mentorship_requests;
create policy "mreq mentor update" on public.mentorship_requests for update
  using (
    exists (select 1 from public.mentor_profiles mp where mp.id = mentor_id and mp.user_id = auth.uid())
    or public.current_role() = 'admin'
  );

drop policy if exists "msessions read participants" on public.mentorship_sessions;
create policy "msessions read participants" on public.mentorship_sessions for select
  using (
    auth.uid() = learner_id
    or exists (select 1 from public.mentor_profiles mp where mp.id = mentor_id and mp.user_id = auth.uid())
    or public.current_role() = 'admin'
  );
drop policy if exists "msessions write participants" on public.mentorship_sessions;
create policy "msessions write participants" on public.mentorship_sessions for all
  using (
    auth.uid() = learner_id
    or exists (select 1 from public.mentor_profiles mp where mp.id = mentor_id and mp.user_id = auth.uid())
    or public.current_role() = 'admin'
  ) with check (
    auth.uid() = learner_id
    or exists (select 1 from public.mentor_profiles mp where mp.id = mentor_id and mp.user_id = auth.uid())
    or public.current_role() = 'admin'
  );

drop policy if exists "mgoals read participants" on public.mentorship_goals;
create policy "mgoals read participants" on public.mentorship_goals for select
  using (
    exists (
      select 1 from public.mentorship_requests r
      where r.id = request_id
        and (r.learner_id = auth.uid()
          or exists (select 1 from public.mentor_profiles mp where mp.id = r.mentor_id and mp.user_id = auth.uid())
          or public.current_role() = 'admin')
    )
  );
drop policy if exists "mgoals write participants" on public.mentorship_goals;
create policy "mgoals write participants" on public.mentorship_goals for all
  using (
    exists (
      select 1 from public.mentorship_requests r
      where r.id = request_id
        and (r.learner_id = auth.uid()
          or exists (select 1 from public.mentor_profiles mp where mp.id = r.mentor_id and mp.user_id = auth.uid())
          or public.current_role() = 'admin')
    )
  ) with check (
    exists (
      select 1 from public.mentorship_requests r
      where r.id = request_id
        and (r.learner_id = auth.uid()
          or exists (select 1 from public.mentor_profiles mp where mp.id = r.mentor_id and mp.user_id = auth.uid())
          or public.current_role() = 'admin')
    )
  );

drop policy if exists "feedback read participants" on public.session_feedback;
create policy "feedback read participants" on public.session_feedback for select
  using (
    author_id = auth.uid()
    or exists (
      select 1 from public.mentorship_sessions s
      where s.id = session_id
        and (s.learner_id = auth.uid()
          or exists (select 1 from public.mentor_profiles mp where mp.id = s.mentor_id and mp.user_id = auth.uid())
          or public.current_role() = 'admin')
    )
  );
drop policy if exists "feedback write participants" on public.session_feedback;
create policy "feedback write participants" on public.session_feedback for all
  using (
    author_id = auth.uid()
    or exists (
      select 1 from public.mentorship_sessions s
      where s.id = session_id
        and (s.learner_id = auth.uid()
          or exists (select 1 from public.mentor_profiles mp where mp.id = s.mentor_id and mp.user_id = auth.uid())
          or public.current_role() = 'admin')
    )
  ) with check (author_id = auth.uid());

-- ---------- community ----------
drop policy if exists "groups read" on public.community_groups;
create policy "groups read" on public.community_groups for select using (true);
drop policy if exists "groups admin write" on public.community_groups;
create policy "groups admin write" on public.community_groups for all
  using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

drop policy if exists "memberships read" on public.community_memberships;
create policy "memberships read" on public.community_memberships for select using (true);
drop policy if exists "memberships own write" on public.community_memberships;
create policy "memberships own write" on public.community_memberships for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "posts read visible" on public.community_posts;
create policy "posts read visible" on public.community_posts for select
  using (is_visible or author_id = auth.uid() or public.current_role() = 'admin');
drop policy if exists "posts write own" on public.community_posts;
create policy "posts write own" on public.community_posts for all
  using (auth.uid() = author_id) with check (auth.uid() = author_id);
drop policy if exists "posts admin moderate" on public.community_posts;
create policy "posts admin moderate" on public.community_posts for update
  using (public.current_role() = 'admin');
drop policy if exists "posts admin delete" on public.community_posts;
create policy "posts admin delete" on public.community_posts for delete
  using (public.current_role() = 'admin');

drop policy if exists "comments read" on public.community_comments;
create policy "comments read" on public.community_comments for select
  using (
    exists (select 1 from public.community_posts p where p.id = post_id and (p.is_visible or p.author_id = auth.uid() or public.current_role() = 'admin'))
  );
drop policy if exists "comments write own" on public.community_comments;
create policy "comments write own" on public.community_comments for all
  using (auth.uid() = author_id) with check (auth.uid() = author_id);
drop policy if exists "comments admin" on public.community_comments;
create policy "comments admin" on public.community_comments for all
  using (public.current_role() = 'admin');

drop policy if exists "reactions read" on public.post_reactions;
create policy "reactions read" on public.post_reactions for select using (true);
drop policy if exists "reactions own write" on public.post_reactions;
create policy "reactions own write" on public.post_reactions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "reports insert own" on public.content_reports;
create policy "reports insert own" on public.content_reports for insert
  with check (auth.uid() = reporter_id);
drop policy if exists "reports read admin" on public.content_reports;
create policy "reports read admin" on public.content_reports for select
  using (auth.uid() = reporter_id or public.current_role() = 'admin');
drop policy if exists "reports admin update" on public.content_reports;
create policy "reports admin update" on public.content_reports for update
  using (public.current_role() = 'admin');

-- ---------- events & announcements ----------
drop policy if exists "events read" on public.events;
create policy "events read" on public.events for select using (is_published or public.current_role() = 'admin');
drop policy if exists "events admin write" on public.events;
create policy "events admin write" on public.events for all
  using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

drop policy if exists "announcements read" on public.announcements;
create policy "announcements read" on public.announcements for select using (is_published or public.current_role() = 'admin');
drop policy if exists "announcements admin write" on public.announcements;
create policy "announcements admin write" on public.announcements for all
  using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

-- ---------- portfolio ----------
drop policy if exists "portfolio read public or own" on public.portfolio_projects;
create policy "portfolio read public or own" on public.portfolio_projects for select
  using (is_public or auth.uid() = user_id or public.current_role() = 'admin');
drop policy if exists "portfolio write own" on public.portfolio_projects;
create policy "portfolio write own" on public.portfolio_projects for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- opportunities ----------
drop policy if exists "opps read published" on public.opportunities;
create policy "opps read published" on public.opportunities for select
  using (is_published or public.current_role() = 'admin');
drop policy if exists "opps admin write" on public.opportunities;
create policy "opps admin write" on public.opportunities for all
  using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

-- ============================================================
-- SEED CONTENT
-- ============================================================
insert into public.community_groups (slug, name, description) values
  ('women-learning-to-code','Women Learning to Code','Supportive space for first-time coders'),
  ('women-in-ai','Women in Artificial Intelligence','Discuss ML, AI careers and research'),
  ('cybersecurity-community','Cybersecurity Community','Security beginners to professionals'),
  ('data-and-analytics','Data and Analytics','Data science, analytics and visualisation'),
  ('software-development','Software Development','General engineering discussion'),
  ('women-in-design','Women in Design','UI/UX and product design'),
  ('career-changers','Career Changers','Transitioning into technology'),
  ('tech-entrepreneurship','Tech Entrepreneurship','Founders and aspiring founders')
on conflict (slug) do nothing;

insert into public.career_pathways (slug, title, tagline, description, responsibilities, required_skills, roadmap, suggested_projects, tools, progression, job_roles, qualifications, industry_insights, salary_info, category) values
('frontend-developer','Frontend Developer','Build the interfaces users love.',
 'Frontend developers create the visual and interactive parts of websites and applications — everything a user sees, clicks and touches.',
 '["Build responsive user interfaces","Implement designs from Figma","Optimise performance and accessibility","Collaborate with designers and backend engineers","Write reusable component code","Debug cross-browser issues"]'::jsonb,
 '["HTML & CSS","JavaScript (ES6+)","React","TypeScript","Responsive design","Git & GitHub","Accessibility (WCAG)","Testing basics"]'::jsonb,
 '[{"phase":"Phase 1 — Foundations","focus":"Web basics","items":["HTML semantics","Modern CSS and Flexbox/Grid","JavaScript fundamentals","Git & GitHub basics"]},{"phase":"Phase 2 — Frameworks","focus":"React ecosystem","items":["React components & hooks","State management","Routing with Next.js","Consuming APIs"]},{"phase":"Phase 3 — Professional","focus":"Ship real work","items":["TypeScript","Testing with Vitest/Playwright","Performance & accessibility","Portfolio of 3 deployed projects"]}]'::jsonb,
 '["Personal portfolio site","Recipe app with API","Kanban board with drag-and-drop","E-commerce product page","Dashboard with charts"]'::jsonb,
 '["VS Code","React","Next.js","Tailwind CSS","Figma","Git","Vercel"]'::jsonb,
 '["Junior Frontend Developer","Frontend Developer","Senior Frontend Developer","Lead Engineer","Engineering Manager"]'::jsonb,
 '["Junior Developer","Frontend Developer","UI Engineer","Design Engineer"]'::jsonb,
 'No formal degree is required — a strong portfolio of deployed projects often matters more than qualifications.',
 'Frontend remains the most common entry point into software careers. Employers value deployed, responsive, accessible projects on GitHub.',
 'Entry-level frontend salaries range widely by country; in South Africa typically R15k–R30k/month junior, R40k–R70k/month mid-level, and significantly higher remotely for international companies.',
 'Software Development'),
('backend-developer','Backend Developer','Power systems behind the scenes.',
 'Backend developers design the servers, APIs and databases that make applications work reliably and securely.',
 '["Design and build APIs","Model and manage databases","Implement authentication and authorisation","Write secure, tested server code","Optimise queries and infrastructure","Monitor and maintain services"]'::jsonb,
 '["One backend language (Node.js, Python or C#)","SQL & PostgreSQL","REST API design","Authentication & authorisation","Git","Basic cloud & deployment","Testing","Security fundamentals"]'::jsonb,
 '[{"phase":"Phase 1 — Foundations","focus":"Programming & databases","items":["Pick one language and go deep","SQL and relational databases","HTTP and REST fundamentals","Git workflows"]},{"phase":"Phase 2 — APIs & services","focus":"Real server work","items":["Build CRUD REST APIs","Authentication with JWT/sessions","Relational modelling & migrations","Testing APIs"]},{"phase":"Phase 3 — Professional","focus":"Scale & secure","items":["Caching and performance","Cloud deployment (Supabase, Railway, AWS)","Security hardening & OWASP basics","Distributed systems concepts"]}]'::jsonb,
 '["Blog API with authentication","Inventory system with PostgreSQL","Payment webhook service","URL shortener with rate limiting","Multi-tenant SaaS starter"]'::jsonb,
 '["Node.js","PostgreSQL","Supabase","Docker","Postman","Git","Linux"]'::jsonb,
 '["Junior Backend Developer","Backend Developer","Senior Backend Developer","Staff Engineer","Principal Engineer"]'::jsonb,
 '["Backend Developer","API Engineer","Platform Engineer","Database Developer"]'::jsonb,
 'A computer science degree helps but is not mandatory; demonstrated API and database projects are what interviewers probe.',
 'Backend roles usually pay slightly more than frontend at the same level and lead into platform, DevOps and architecture tracks.',
 'In South Africa junior backend salaries typically range R18k–R35k/month, mid-level R45k–R80k/month; remote international roles can exceed R100k/month.',
 'Software Development'),
('data-analyst','Data Analyst','Turn data into decisions.',
 'Data analysts collect, clean and interpret data so organisations can make evidence-based decisions.',
 '["Write SQL queries to extract data","Clean and prepare datasets","Build dashboards and reports","Analyse trends and anomalies","Present findings to stakeholders","Define and track metrics"]'::jsonb,
 '["SQL","Excel / Google Sheets","Python or R basics","Data visualisation (Power BI/Tableau)","Statistics fundamentals","Business communication"]'::jsonb,
 '[{"phase":"Phase 1 — Foundations","focus":"Data literacy","items":["Excel mastery","SQL from scratch","Descriptive statistics","Storytelling with data"]},{"phase":"Phase 2 — Tools","focus":"Analytics tooling","items":["Power BI or Tableau","Python (pandas, matplotlib)","Dashboard design principles","Case-study practice"]},{"phase":"Phase 3 — Professional","focus":"Business impact","items":["A/B testing basics","Domain knowledge (fintech, retail, health)","Portfolio of 3 dashboards","Stakeholder communication"]}]'::jsonb,
 '["Sales dashboard in Power BI","Cohort retention analysis in SQL","A/B test analysis in Python","Public-data exploration report","KPI tracker for a small business"]'::jsonb,
 '["SQL","Excel","Power BI","Tableau","Python","Jupyter"]'::jsonb,
 '["Junior Data Analyst","Data Analyst","Senior Data Analyst","Analytics Lead","Head of Data"]'::jsonb,
 '["Data Analyst","Business Intelligence Analyst","Insights Analyst","Reporting Analyst"]'::jsonb,
 'Degrees help but bootcamp-plus-portfolio candidates succeed, especially with public datasets and dashboards on display.',
 'Data analysis is one of the fastest routes into tech for career changers — many analysts start in finance, marketing or operations.',
 'In South Africa junior data analysts typically earn R15k–R28k/month, mid-level R35k–R60k/month, with strong remote demand.',
 'Data Science and Analytics'),
('data-scientist','Data Scientist','Model the future.',
 'Data scientists use statistics and machine learning to build predictive models and uncover deep insights.',
 '["Frame business problems as data problems","Build and evaluate ML models","Engineer features from raw data","Validate models statistically","Deploy models into production","Communicate results"]'::jsonb,
 '["Python","pandas & NumPy","scikit-learn","Statistics & probability","SQL","Deep learning basics","Experiment design","Model deployment"]'::jsonb,
 '[{"phase":"Phase 1 — Foundations","focus":"Maths & Python","items":["Python fluency","Statistics and probability","pandas data wrangling","Visualisation"]},{"phase":"Phase 2 — Machine learning","focus":"Classical ML","items":["Regression & classification","Model evaluation","Feature engineering","Cross-validation"]},{"phase":"Phase 3 — Specialisation","focus":"Advanced & production","items":["Deep learning fundamentals","MLOps basics","Kaggle competitions","End-to-end project portfolio"]}]'::jsonb,
 '["Predictive churn model","House price regressor","NLP sentiment analyser","Time-series forecaster","End-to-end deployed ML API"]'::jsonb,
 '["Python","Jupyter","scikit-learn","PyTorch","SQL","MLflow"]'::jsonb,
 '["Junior Data Scientist","Data Scientist","Senior Data Scientist","Lead Data Scientist","Principal Scientist"]'::jsonb,
 '["Data Scientist","ML Analyst","Applied Scientist","Quantitative Analyst"]'::jsonb,
 'Most data scientists hold degrees in quantitative fields, but strong Kaggle results and open-source work can substitute.',
 'Expect strong maths screening. Start with statistics fundamentals before deep learning.',
 'South African junior data scientists typically earn R25k–R45k/month; experienced specialists can exceed R90k/month.',
 'Data Science and Analytics'),
('ai-engineer','AI Engineer','Ship intelligent products.',
 'AI engineers integrate machine learning and large language models into working products and APIs.',
 '["Design AI-powered features","Build with LLM APIs and SDKs","Fine-tune and evaluate models","Build retrieval-augmented systems","Manage AI safety and cost","Monitor model quality"]'::jsonb,
 '["Python","LLM APIs & prompt engineering","Embeddings & vector search","RAG architecture","Evaluation frameworks","API development","Cloud basics"]'::jsonb,
 '[{"phase":"Phase 1 — Foundations","focus":"ML + Python","items":["Python & statistics","Classical ML basics","Working with APIs","Vector databases"]},{"phase":"Phase 2 — LLM engineering","focus":"Generative AI","items":["Prompt engineering","RAG pipelines","Fine-tuning concepts","Evaluation & guardrails"]},{"phase":"Phase 3 — Production","focus":"Ship AI products","items":["Streaming & agents","Cost and latency optimisation","Safety and bias testing","AI product portfolio"]}]'::jsonb,
 '["RAG chatbot over your own documents","AI CV reviewer","Semantic search over a blog","Agent that automates a workflow","Fine-tuned classifier"]'::jsonb,
 '["Python","OpenAI/Gemini APIs","LangChain","Pinecone/pgvector","FastAPI"]'::jsonb,
 '["Junior AI Engineer","AI Engineer","Senior AI Engineer","AI Architect","Head of AI"]'::jsonb,
 '["AI Engineer","ML Engineer","GenAI Developer","NLP Engineer"]'::jsonb,
 'A fast-moving field — portfolio projects with live demos matter more than certificates.',
 'AI engineering grew from a niche into a core hiring category; demand for LLM-application skills currently exceeds supply.',
 'South African AI engineer roles typically range R35k–R75k/month, and remote global roles frequently exceed R120k/month.',
 'Artificial Intelligence'),
('cybersecurity-analyst','Cybersecurity Analyst','Defend systems and people.',
 'Cybersecurity analysts monitor, detect and respond to threats, and help organisations build secure systems.',
 '["Monitor alerts and logs","Investigate incidents","Perform vulnerability assessments","Harden systems","Document and report threats","Support security awareness training"]'::jsonb,
 '["Networking (TCP/IP)","Linux fundamentals","Security tools (Wireshark, Nmap)","SIEM basics","Scripting (Python/Bash)","Risk frameworks","Incident response"]'::jsonb,
 '[{"phase":"Phase 1 — Foundations","focus":"IT basics","items":["Networking fundamentals","Linux command line","Windows administration basics","Security principles (CIA triad)"]},{"phase":"Phase 2 — Defensive skills","focus":"Blue team","items":["Log analysis","SIEM tools (Splunk/Wazuh)","Vulnerability scanning","Incident response playbooks"]},{"phase":"Phase 3 — Professional","focus":"Certify & practise","items":["CompTIA Security+ or equivalent","Home lab detection projects","CTF challenges","Entry-level SOC applications"]}]'::jsonb,
 '["Home SOC lab with Wazuh","Phishing email analyser","Network packet forensics write-up","Password-audit tool","CTF competition writeups"]'::jsonb,
 '["Wireshark","Nmap","Wazuh","Splunk","Kali Linux","Python"]'::jsonb,
 '["SOC Analyst Tier 1","Security Analyst","Senior Security Analyst","Security Engineer","Security Manager"]'::jsonb,
 '["SOC Analyst","Security Analyst","Vulnerability Analyst","Junior Penetration Tester"]'::jsonb,
 'Certifications (Security+, CySA+) carry more weight here than in software roles; labs and CTF writeups matter.',
 'Cybersecurity has a global skills shortage; junior SOC roles are the most accessible entry point and provide rapid growth.',
 'South African SOC analysts typically start at R20k–R35k/month, rising to R50k–R90k/month with specialisation.',
 'Cybersecurity'),
('ux-ui-designer','UX/UI Designer','Design experiences people trust.',
 'UX/UI designers research user needs and design intuitive, beautiful interfaces for digital products.',
 '["Conduct user research","Create wireframes and prototypes","Design high-fidelity UI","Run usability tests","Build and maintain design systems","Collaborate with developers"]'::jsonb,
 '["Figma","Design principles","User research methods","Prototyping","Design systems","Accessibility basics","Basic HTML/CSS understanding","Portfolio storytelling"]'::jsonb,
 '[{"phase":"Phase 1 — Foundations","focus":"Design thinking","items":["Design principles & typography","Colour & layout systems","Figma fundamentals","Wireframing"]},{"phase":"Phase 2 — Process","focus":"Research & testing","items":["User interviews","Personas & journey maps","Usability testing","Design handoff"]},{"phase":"Phase 3 — Professional","focus":"Real work","items":["Design system project","3 strong case studies","Developer collaboration","Portfolio site"]}]'::jsonb,
 '["Redesign a popular app (case study)","Design system for a SaaS product","Mobile booking app prototype","Accessible dashboard redesign","Portfolio website"]'::jsonb,
 '["Figma","Framer","Notion","Maze","Adobe CC"]'::jsonb,
 '["Junior Designer","Product Designer","Senior Product Designer","Design Lead","Head of Design"]'::jsonb,
 '["Junior Product Designer","UI Designer","UX Designer","Visual Designer"]'::jsonb,
 'No degree needed — a portfolio with clear process and outcomes is the deciding factor in design hiring.',
 'Design hiring emphasises case studies over tools. Show how research changed a decision, not just pretty screens.',
 'South African junior designers typically earn R14k–R25k/month, mid-level R30k–R55k/month; strong freelance demand exists.',
 'UI/UX Design'),
('cloud-engineer','Cloud Engineer','Run reliable infrastructure.',
 'Cloud engineers deploy, automate and maintain infrastructure on AWS, Azure or Google Cloud.',
 '["Provision cloud infrastructure","Automate deployments","Manage containers and services","Monitor uptime and costs","Implement backups and disaster recovery","Follow cloud security best practice"]'::jsonb,
 '["Linux","Networking basics","One cloud platform (AWS/Azure/GCP)","Docker & containers","Infrastructure as Code (Terraform)","CI/CD","Monitoring","Security groups & IAM"]'::jsonb,
 '[{"phase":"Phase 1 — Foundations","focus":"Ops basics","items":["Linux administration","Networking fundamentals","Scripting with Bash/Python","Git"]},{"phase":"Phase 2 — Cloud & containers","focus":"Modern infra","items":["AWS or Azure core services","Docker","Terraform basics","CI/CD pipelines"]},{"phase":"Phase 3 — Professional","focus":"Reliability & scale","items":["Kubernetes fundamentals","Monitoring with Prometheus/Grafana","Cost optimisation","Cloud certification"]}]'::jsonb,
 '["Deploy a 3-tier app on AWS with Terraform","CI/CD pipeline for a web app","Kubernetes home lab","Cost-optimised static site hosting","Monitoring stack for a demo service"]'::jsonb,
 '["AWS","Docker","Terraform","Kubernetes","GitHub Actions","Grafana"]'::jsonb,
 '["Junior Cloud Engineer","Cloud Engineer","Senior Cloud Engineer","DevOps Lead","Cloud Architect"]'::jsonb,
 '["Cloud Support Engineer","Junior DevOps Engineer","Cloud Engineer","Infrastructure Engineer"]'::jsonb,
 'Cloud certifications (AWS Solutions Architect Associate, Azure AZ-104) are strong hiring signals.',
 'Cloud and DevOps roles are consistently in the top 10 highest-paid tech positions and increasingly remote-friendly.',
 'South African cloud engineers typically earn R30k–R60k/month, with senior and remote roles exceeding R100k/month.',
 'Cloud Computing'),
('product-manager','Product Manager','Own the product vision.',
 'Product managers define what gets built and why — connecting users, business goals and engineering.',
 '["Discover and validate user problems","Write specs and requirements","Prioritise the roadmap","Work with engineering and design","Analyse product metrics","Communicate with stakeholders"]'::jsonb,
 '["Product discovery","Roadmapping","User research","Analytics & metrics","Agile & scrum","Stakeholder communication","Basic technical literacy","Business modelling"]'::jsonb,
 '[{"phase":"Phase 1 — Foundations","focus":"Product thinking","items":["Product management fundamentals","User research basics","Metrics & analytics","Agile ceremonies"]},{"phase":"Phase 2 — Practice","focus":"Real product work","items":["Write PRDs & user stories","Run discovery interviews","Build a product teardown portfolio","Prioritisation frameworks"]},{"phase":"Phase 3 — Professional","focus":"Ship & lead","items":["Lead a feature end-to-end","Data-driven experiments","Cross-functional leadership","Associate PM applications"]}]'::jsonb,
 '["Product teardown of a popular app","Full PRD for a feature","Discovery interview summary","Roadmap for a side project","Metrics dashboard for a product"]'::jsonb,
 '["Jira","Notion","Figma","Amplitude","Miro"]'::jsonb,
 '["Associate Product Manager","Product Manager","Senior Product Manager","Group PM","Director of Product"]'::jsonb,
 '["Associate Product Manager","Product Owner","Junior Product Manager","Business Analyst"]'::jsonb,
 'Product roles often prefer 2-3 years of domain experience; internal transfers and APM programmes are common routes.',
 'Product management is a strong second-career destination for women from business, marketing and analyst backgrounds.',
 'South African product managers typically earn R35k–R70k/month, and remote international PM roles often exceed R120k/month.',
 'Product Management')
on conflict (slug) do nothing;

insert into public.achievements (slug, title, description, icon, tier) values
  ('first-lesson','First Steps','Complete your first lesson.','book-open','bronze'),
  ('first-course','Course Conqueror','Complete your first full course.','graduation-cap','silver'),
  ('first-challenge','Challenge Accepted','Submit your first coding challenge.','code','bronze'),
  ('first-project','Project Builder','Publish your first portfolio project.','folder-git-2','silver'),
  ('pathway-selected','Pathfinder','Choose your career pathway.','compass','bronze'),
  ('mentor-connected','Mentored','Get a mentorship request approved.','users','gold'),
  ('first-session','Mentorship Graduate','Complete your first mentorship session.','heart-handshake','gold'),
  ('community-voice','Community Voice','Make your first community post.','message-circle','bronze'),
  ('helpful-comment','Helpful Hand','Leave your first comment.','hand-heart','bronze'),
  ('streak-7','Seven-Day Spark','Learn on 7 different days.','flame','silver'),
  ('streak-30','Thirty-Day Fire','Learn on 30 different days.','zap','gold'),
  ('first-opportunity','Opportunity Hunter','Track your first job application.','target','bronze'),
  ('cv-ready','CV Ready','Create your first CV document.','file-text','bronze'),
  ('three-courses','Learning Machine','Complete three courses.','rocket','gold')
on conflict (slug) do nothing;

-- Demo courses (admins can edit/publish). Content is genuine starter material, not fake user stats.
insert into public.courses (slug, title, description, category, level, estimated_hours, is_published) values
  ('web-foundations','Web Foundations: HTML, CSS & JavaScript','Learn the building blocks of the web. Structure pages with semantic HTML, style them with modern CSS, and add interactivity with JavaScript. No prior experience required.','Software Development','beginner',20,true),
  ('sql-for-data','SQL for Data Analysis','Query real databases, join tables, aggregate results and answer business questions with SQL — the most requested skill in data hiring.','Data Science and Analytics','beginner',14,true),
  ('python-basics','Python Fundamentals','Write your first Python programs, work with data structures, and automate everyday tasks.','Software Development','beginner',16,true),
  ('intro-cybersecurity','Introduction to Cybersecurity','Understand security principles, common threats, and how defenders protect systems and people.','Cybersecurity','beginner',12,true),
  ('figma-to-product','Figma to Product: UI Design Essentials','Design clean, accessible interfaces in Figma and hand them off to developers.','UI/UX Design','beginner',15,true)
on conflict (slug) do nothing;

-- Modules + lessons for Web Foundations
do $$
declare course_id uuid; m1 uuid; m2 uuid; m3 uuid;
begin
  select id into course_id from public.courses where slug='web-foundations';
  if course_id is not null then
    insert into public.course_modules (course_id, title, position) values (course_id,'HTML — Structuring the Web',0) returning id into m1;
    insert into public.course_modules (course_id, title, position) values (course_id,'CSS — Styling and Layout',1) returning id into m2;
    insert into public.course_modules (course_id, title, position) values (course_id,'JavaScript — Making Pages Interactive',2) returning id into m3;

    insert into public.lessons (module_id, course_id, title, content, position, estimated_minutes, challenge) values
    (m1, course_id, 'What is HTML?', 'HTML (HyperText Markup Language) is the skeleton of every web page. It describes the **structure** of content using elements like headings, paragraphs, links and images.

## Key ideas
- Elements are written with tags: `<h1>`, `<p>`, `<a>`, `<img>`
- Semantic HTML (`<header>`, `<nav>`, `<main>`, `<footer>`) describes meaning, not appearance
- Every page should have exactly one `<h1>`

## Try it
Create a file called `index.html` and open it in your browser:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>My first page</title>
  </head>
  <body>
    <h1>Hello, world</h1>
    <p>This is my first web page.</p>
  </body>
</html>
```', 0, 25, 'Build a personal profile page about yourself using: one h1, a paragraph, an image, a link and a list of three skills.');

    insert into public.lessons (module_id, course_id, title, content, position, estimated_minutes) values
    (m1, course_id, 'Semantic HTML & Accessibility', 'Semantic elements communicate meaning to browsers, search engines and screen readers.

## Core semantic elements
- `<header>` — top of the page, logo and navigation
- `<nav>` — site navigation links
- `<main>` — the primary content (one per page)
- `<article>` — self-contained content
- `<section>` — thematic grouping with a heading
- `<footer>` — bottom of the page

## Accessibility basics
- Always use `alt` text on meaningful images
- Label every form input
- Keep headings in logical order (h1 → h2 → h3)', 1, 30);

    insert into public.lessons (module_id, course_id, title, content, position, estimated_minutes, challenge) values
    (m2, course_id, 'CSS Selectors & the Box Model', 'CSS controls how HTML looks. Every element is a box with **content, padding, border and margin**.

## Selectors
```css
p { color: #382044; }          /* element */
.card { border-radius: 12px; } /* class */
#header { padding: 16px; }     /* id */
nav a:hover { color: #7047EB; }/* descendant + pseudo */
```

## Box model
`padding` is inside the border, `margin` is outside. Use `box-sizing: border-box` so widths behave predictably:

```css
*, *::before, *::after { box-sizing: border-box; }
```', 0, 30, 'Style your profile page: give it a max-width of 600px, centred, with rounded cards and a purple heading colour (#7047EB).');

    insert into public.lessons (module_id, course_id, title, content, position, estimated_minutes) values
    (m2, course_id, 'Flexbox & Responsive Layout', 'Flexbox arranges elements in rows or columns and distributes space.

```css
.nav { display: flex; gap: 16px; align-items: center; }
.cards { display: flex; flex-wrap: wrap; gap: 24px; }
```

## Responsive design
Media queries change styles at screen sizes:

```css
@media (max-width: 640px) {
  .cards { flex-direction: column; }
}
```

Design mobile-first: write the small-screen styles first, then add queries for larger screens.', 1, 35);

    insert into public.lessons (module_id, course_id, title, content, position, estimated_minutes, challenge, quiz) values
    (m3, course_id, 'JavaScript Fundamentals', 'JavaScript makes pages respond to users.

## Variables & functions
```js
const name = "Naledi";
function greet(person) {
  return `Welcome, ${person}!`;
}
console.log(greet(name));
```

## The DOM
The DOM is the page as JavaScript sees it:

```js
const button = document.querySelector("#like");
button.addEventListener("click", () => {
  button.textContent = "Liked ♥";
});
```', 0, 40,
 'Add a button to your profile page that changes the heading text when clicked.',
 '[{"question":"Which keyword declares a block-scoped variable that cannot be reassigned?","options":["var","let","const","static"],"answer":2},{"question":"What does the DOM represent?","options":["The server database","The page as a tree of objects","A CSS framework","A browser setting"],"answer":1}]');
  end if;
end $$;

-- ============================================================
-- STORAGE BUCKETS (run once; harmless if they exist)
-- ============================================================
insert into storage.buckets (id, name, public) values ('avatars','avatars',true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('project-images','project-images',true) on conflict (id) do nothing;

-- Storage policies
drop policy if exists "avatar public read" on storage.objects;
create policy "avatar public read" on storage.objects for select using (bucket_id in ('avatars','project-images'));
drop policy if exists "avatar user upload" on storage.objects;
create policy "avatar user upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatar user update" on storage.objects;
create policy "avatar user update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatar user delete" on storage.objects;
create policy "avatar user delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "project images upload" on storage.objects;
create policy "project images upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'project-images' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "project images delete" on storage.objects;
create policy "project images delete" on storage.objects for delete to authenticated
  using (bucket_id = 'project-images' and (storage.foldername(name))[1] = auth.uid()::text);
