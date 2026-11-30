-- Preserve a comment's replies when the comment itself is deleted.
-- Direct replies are promoted to the deleted comment's parent; deeper nesting stays intact.

ALTER TABLE public.announcement_comments
  DROP CONSTRAINT IF EXISTS announcement_comments_parent_comment_id_fkey;

ALTER TABLE public.announcement_comments
  ADD CONSTRAINT announcement_comments_parent_comment_id_fkey
  FOREIGN KEY (parent_comment_id)
  REFERENCES public.announcement_comments(id)
  ON DELETE SET NULL;
