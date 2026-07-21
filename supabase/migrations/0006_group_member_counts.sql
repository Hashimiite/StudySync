-- The memberships table's RLS (0004_rls.sql) intentionally restricts row visibility to a
-- group's own members, to keep the roster private from non-members. But the groups list page
-- needs to show accurate member counts to everyone browsing (to decide which group to join),
-- which a plain embedded select against `memberships` can't do for non-members. This function
-- exposes only the aggregate counts (no user identities) to any authenticated user.

create or replace function public.group_member_counts()
returns table (group_id uuid, member_count bigint)
language sql
security definer
set search_path = public
stable
as $$
  select group_id, count(*) as member_count
  from public.memberships
  group by group_id;
$$;

grant execute on function public.group_member_counts() to authenticated;
grant execute on function public.is_group_member(uuid) to authenticated;
grant execute on function public.is_group_creator(uuid) to authenticated;
