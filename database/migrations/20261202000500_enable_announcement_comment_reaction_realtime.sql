-- Ensure DELETE events carry the announcement/comment identifiers needed by
-- the server-side Socket.IO relay, and publish comment-heart changes as well.
ALTER TABLE public.announcement_comments REPLICA IDENTITY FULL;
ALTER TABLE public.announcement_comment_hearts REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'announcement_comment_hearts'
  ) THEN
    ALTER PUBLICATION supabase_realtime
      ADD TABLE public.announcement_comment_hearts;
  END IF;
END;
$$;
