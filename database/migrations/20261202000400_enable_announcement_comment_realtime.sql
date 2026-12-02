-- Enable server-side Realtime delivery for announcement discussion changes.
-- Socket.IO broadcasts only the announcement identifier; clients reload the
-- authorized discussion through the existing authenticated API.
do $$
begin
  if exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) and not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'announcement_comments'
  ) then
    alter publication supabase_realtime add table public.announcement_comments;
  end if;
end;
$$;
