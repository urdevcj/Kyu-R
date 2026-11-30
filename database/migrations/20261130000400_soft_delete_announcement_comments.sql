-- Preserve announcement discussion structure when a comment is deleted.
-- The original row remains as a tombstone so all replies keep their parent links.

ALTER TABLE public.announcement_comments
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS deleted_by text REFERENCES public.users(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION public.get_announcement_social_summary(
  p_announcement_ids uuid[],
  p_user_id text
)
RETURNS TABLE (
  announcement_id uuid,
  heart_count bigint,
  comment_count bigint,
  has_hearted boolean
)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT
    target.id,
    count(DISTINCT hearts.user_id)::bigint,
    count(DISTINCT comments.id) FILTER (WHERE comments.deleted_at IS NULL)::bigint,
    coalesce(bool_or(hearts.user_id = p_user_id), false)
  FROM unnest(p_announcement_ids) AS target(id)
  LEFT JOIN public.announcement_hearts hearts
    ON hearts.announcement_id = target.id
  LEFT JOIN public.announcement_comments comments
    ON comments.announcement_id = target.id
  GROUP BY target.id;
$$;

REVOKE ALL ON FUNCTION public.get_announcement_social_summary(uuid[], text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_announcement_social_summary(uuid[], text) TO service_role;
