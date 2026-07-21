-- Helper + trigger functions. Created before the policies/triggers that reference them.
-- security definer + explicit search_path on every function to avoid search-path injection
-- and (for is_group_member/is_group_creator) to let RLS policies query memberships/study_groups
-- without recursing back into the same RLS-protected table.

create or replace function public.is_group_member(p_group_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.memberships
    where group_id = p_group_id and user_id = auth.uid()
  );
$$;

create or replace function public.is_group_creator(p_group_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.study_groups
    where id = p_group_id and created_by = auth.uid()
  );
$$;

-- Creates a profiles row whenever a new auth.users row is created.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

-- Notifies the group creator when someone joins their group (skips the creator's own auto-join).
create or replace function public.notify_group_creator_on_join()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_creator_id uuid;
  v_group_name text;
  v_joiner_name text;
begin
  select created_by, name into v_creator_id, v_group_name
  from public.study_groups where id = new.group_id;

  if v_creator_id is null or v_creator_id = new.user_id then
    return new;
  end if;

  select display_name into v_joiner_name from public.profiles where id = new.user_id;

  insert into public.notifications (user_id, message, link_path)
  values (
    v_creator_id,
    coalesce(v_joiner_name, 'Someone') || ' joined your group "' || v_group_name || '"',
    '/groups/' || new.group_id
  );

  return new;
end;
$$;

-- Notifies other group members when a new message is posted.
create or replace function public.notify_members_on_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_group_name text;
  v_sender_name text;
begin
  select name into v_group_name from public.study_groups where id = new.group_id;
  select display_name into v_sender_name from public.profiles where id = new.user_id;

  insert into public.notifications (user_id, message, link_path)
  select
    m.user_id,
    coalesce(v_sender_name, 'Someone') || ' sent a message in "' || v_group_name || '"',
    '/groups/' || new.group_id || '/chat'
  from public.memberships m
  where m.group_id = new.group_id and m.user_id <> new.user_id;

  return new;
end;
$$;
