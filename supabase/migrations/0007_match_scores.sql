-- Deterministic, rule-based compatibility score (0-100) between the given user and every other
-- profile: shared courses 50%, study-time overlap 30%, learning-style match 20%. No ML — just
-- weighted overlap over data already captured in profiles/user_courses.
--
-- Shared-course and study-time terms are both scaled by the *viewer's* count (fraction of the
-- viewer's own courses/times the candidate also has), so a candidate matching 1 of the viewer's
-- 1 selected course scores full marks on that term, while 1-of-5 scores partial credit.

create or replace function public.compute_match_scores(p_user_id uuid)
returns table (
  candidate_id uuid,
  display_name text,
  score numeric,
  shared_course_count int,
  shared_courses text[],
  study_time_overlap_count int,
  learning_style_match boolean
)
language sql
security definer
set search_path = public
stable
as $$
  with viewer as (
    select
      coalesce(preferred_study_times, '{}'::text[]) as study_times,
      learning_style
    from public.profiles
    where id = p_user_id
  ),
  viewer_courses as (
    select course_id from public.user_courses where user_id = p_user_id
  ),
  viewer_course_count as (
    select greatest(count(*), 1)::numeric as n from viewer_courses
  ),
  candidate_courses as (
    select uc.user_id as candidate_id, array_agg(c.code order by c.code) as codes, count(*) as shared_count
    from public.user_courses uc
    join viewer_courses vc on vc.course_id = uc.course_id
    join public.courses c on c.id = uc.course_id
    group by uc.user_id
  )
  select
    p.id as candidate_id,
    p.display_name,
    round(
      (50.0 * coalesce(cc.shared_count, 0) / (select n from viewer_course_count))
      + (30.0 * cardinality(array(
          select unnest(p.preferred_study_times) intersect select unnest((select study_times from viewer))
        ))::numeric / greatest(cardinality((select study_times from viewer)), 1))
      + (20.0 * case when p.learning_style is not null and p.learning_style = (select learning_style from viewer) then 1 else 0 end)
    , 0) as score,
    coalesce(cc.shared_count, 0)::int as shared_course_count,
    coalesce(cc.codes, array[]::text[]) as shared_courses,
    cardinality(array(
      select unnest(p.preferred_study_times) intersect select unnest((select study_times from viewer))
    ))::int as study_time_overlap_count,
    (p.learning_style is not null and p.learning_style = (select learning_style from viewer)) as learning_style_match
  from public.profiles p
  left join candidate_courses cc on cc.candidate_id = p.id
  where p.id <> p_user_id
  order by score desc, p.display_name;
$$;

grant execute on function public.compute_match_scores(uuid) to authenticated;
