-- Same rationale as group_member_counts() (0006): study_session_ratings RLS restricts
-- individual reviews to group members, but the aggregate average/count should be visible to
-- anyone browsing groups to decide whether to join.

create or replace function public.group_average_ratings()
returns table (group_id uuid, average_rating numeric, rating_count bigint)
language sql
security definer
set search_path = public
stable
as $$
  select group_id, round(avg(rating), 1) as average_rating, count(*) as rating_count
  from public.study_session_ratings
  group by group_id;
$$;

grant execute on function public.group_average_ratings() to authenticated;
