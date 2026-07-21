-- Same reasoning as 0009: shared_files now streams into the same live feed as messages
-- (components/chat/ChatRoom.tsx), so it needs to be in the realtime publication too.

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'shared_files'
  ) then
    alter publication supabase_realtime add table public.shared_files;
  end if;
end
$$;
