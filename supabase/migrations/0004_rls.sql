-- Row Level Security. Enabled on every table, no exceptions.

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.user_courses enable row level security;
alter table public.study_groups enable row level security;
alter table public.memberships enable row level security;
alter table public.messages enable row level security;
alter table public.shared_files enable row level security;
alter table public.notifications enable row level security;
alter table public.study_session_ratings enable row level security;

-- profiles: readable by any signed-in user (needed for matches/member lists), editable only by owner.
-- Row creation happens via the handle_new_user trigger (security definer), not client inserts.
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- courses: shared catalog, readable by all, any signed-in user can add one (mirrors old
-- get-or-create-on-group-creation behavior).
drop policy if exists "courses_select_authenticated" on public.courses;
create policy "courses_select_authenticated" on public.courses
  for select to authenticated using (true);

drop policy if exists "courses_insert_authenticated" on public.courses;
create policy "courses_insert_authenticated" on public.courses
  for insert to authenticated with check (true);

-- user_courses: a user manages only their own course list.
drop policy if exists "user_courses_select_own" on public.user_courses;
create policy "user_courses_select_own" on public.user_courses
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "user_courses_insert_own" on public.user_courses;
create policy "user_courses_insert_own" on public.user_courses
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "user_courses_delete_own" on public.user_courses;
create policy "user_courses_delete_own" on public.user_courses
  for delete to authenticated using (user_id = auth.uid());

-- study_groups: discoverable/joinable by anyone signed in; only the creator can edit/delete.
drop policy if exists "study_groups_select_authenticated" on public.study_groups;
create policy "study_groups_select_authenticated" on public.study_groups
  for select to authenticated using (true);

drop policy if exists "study_groups_insert_own" on public.study_groups;
create policy "study_groups_insert_own" on public.study_groups
  for insert to authenticated with check (created_by = auth.uid());

drop policy if exists "study_groups_update_creator" on public.study_groups;
create policy "study_groups_update_creator" on public.study_groups
  for update to authenticated using (public.is_group_creator(id)) with check (public.is_group_creator(id));

drop policy if exists "study_groups_delete_creator" on public.study_groups;
create policy "study_groups_delete_creator" on public.study_groups
  for delete to authenticated using (public.is_group_creator(id));

-- memberships: users see their own membership rows or rows in groups they belong to; users
-- join/leave themselves only. (is_group_member is security definer, so this doesn't recurse.)
drop policy if exists "memberships_select_member" on public.memberships;
create policy "memberships_select_member" on public.memberships
  for select to authenticated using (user_id = auth.uid() or public.is_group_member(group_id));

drop policy if exists "memberships_insert_own" on public.memberships;
create policy "memberships_insert_own" on public.memberships
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "memberships_delete_own" on public.memberships;
create policy "memberships_delete_own" on public.memberships
  for delete to authenticated using (user_id = auth.uid());

-- messages: only group members can read/post.
drop policy if exists "messages_select_member" on public.messages;
create policy "messages_select_member" on public.messages
  for select to authenticated using (public.is_group_member(group_id));

drop policy if exists "messages_insert_member" on public.messages;
create policy "messages_insert_member" on public.messages
  for insert to authenticated with check (public.is_group_member(group_id) and user_id = auth.uid());

-- shared_files: only group members can read/upload metadata.
drop policy if exists "shared_files_select_member" on public.shared_files;
create policy "shared_files_select_member" on public.shared_files
  for select to authenticated using (public.is_group_member(group_id));

drop policy if exists "shared_files_insert_member" on public.shared_files;
create policy "shared_files_insert_member" on public.shared_files
  for insert to authenticated with check (public.is_group_member(group_id) and user_id = auth.uid());

-- notifications: users only ever see/update their own. Inserts happen via security definer
-- trigger functions only — no client insert policy.
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own" on public.notifications
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- study_session_ratings: group members can read all ratings for their group, rate once, edit
-- only their own rating (the unique(group_id, user_id) constraint plus this policy give upsert
-- semantics: re-rating updates rather than duplicates).
drop policy if exists "ratings_select_member" on public.study_session_ratings;
create policy "ratings_select_member" on public.study_session_ratings
  for select to authenticated using (public.is_group_member(group_id));

drop policy if exists "ratings_insert_member" on public.study_session_ratings;
create policy "ratings_insert_member" on public.study_session_ratings
  for insert to authenticated with check (public.is_group_member(group_id) and user_id = auth.uid());

drop policy if exists "ratings_update_own" on public.study_session_ratings;
create policy "ratings_update_own" on public.study_session_ratings
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
