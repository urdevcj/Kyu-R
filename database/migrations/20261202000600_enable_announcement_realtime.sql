-- Publish announcement row changes to the server-side Supabase Realtime relay.
-- Socket.IO sends only the announcement ID and change type; clients reload
-- through the authenticated API so audience and role filtering stays enforced.

ALTER TABLE public.announcements REPLICA IDENTITY FULL;
ALTER TABLE public.announcement_hearts REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'announcements'
  ) THEN
    ALTER PUBLICATION supabase_realtime
      ADD TABLE public.announcements;
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'announcement_hearts'
  ) THEN
    ALTER PUBLICATION supabase_realtime
      ADD TABLE public.announcement_hearts;
  END IF;
END;
$$;
