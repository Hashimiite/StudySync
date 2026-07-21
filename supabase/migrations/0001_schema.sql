-- StudySync schema
-- Fixed vocabularies for preferred_study_times / learning_style are a deliberate choice:
-- they make compatibility scoring (Stage 8) computable via array overlap instead of fuzzy
-- string matching on old free-text fields.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  preferred_study_times text[] not null default '{}',
  learning_style text,
  strengths text not null default '',
  location text not null default '',
  created_at timestamptz not null default now(),
  constraint profiles_learning_style_check check (
    learning_style is null
    or learning_style in ('visual', 'auditory', 'kinesthetic', 'reading_writing')
  ),
  constraint profiles_study_times_check check (
    preferred_study_times <@ array['morning', 'afternoon', 'evening', 'night', 'weekday', 'weekend']::text[]
  )
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null
);

create table if not exists public.user_courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  schedule text not null default '',
  unique (user_id, course_id)
);

create table if not exists public.study_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  course_id uuid references public.courses (id) on delete set null,
  description text not null default '',
  schedule text not null default '',
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  group_id uuid not null references public.study_groups (id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (user_id, group_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  content text not null check (char_length(trim(content)) > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.shared_files (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  message text not null,
  link_path text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.study_session_ratings (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  review text not null default '',
  created_at timestamptz not null default now(),
  unique (group_id, user_id)
);

create index if not exists memberships_group_id_idx on public.memberships (group_id);
create index if not exists memberships_user_id_idx on public.memberships (user_id);
create index if not exists messages_group_id_idx on public.messages (group_id, created_at);
create index if not exists shared_files_group_id_idx on public.shared_files (group_id, created_at);
create index if not exists notifications_user_id_idx on public.notifications (user_id, read);
create index if not exists user_courses_user_id_idx on public.user_courses (user_id);
create index if not exists study_session_ratings_group_id_idx on public.study_session_ratings (group_id);
