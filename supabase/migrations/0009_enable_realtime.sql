-- Realtime broadcasts (used by components/chat/ChatRoom.tsx to show new messages live)
-- require a table to be explicitly added to the `supabase_realtime` publication. RLS alone
-- does not enable this — it only gates who can see the change once broadcast.

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end
$$;
