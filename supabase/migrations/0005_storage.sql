-- Private bucket for group chat file sharing. Objects are stored under `{group_id}/{filename}`;
-- access is gated by the same is_group_member() check used on the shared_files table, keyed off
-- the first path segment of the object name.

insert into storage.buckets (id, name, public)
values ('shared-files', 'shared-files', false)
on conflict (id) do nothing;

drop policy if exists "shared_files_storage_select_member" on storage.objects;
create policy "shared_files_storage_select_member" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'shared-files'
    and public.is_group_member(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "shared_files_storage_insert_member" on storage.objects;
create policy "shared_files_storage_insert_member" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'shared-files'
    and public.is_group_member(((storage.foldername(name))[1])::uuid)
  );
