-- Permanently remove deleted comments once they no longer have surviving descendants.
-- A deleted comment remains as a tombstone only while it is needed to anchor replies.
-- The operation is transactional so concurrent deletes in the same announcement cannot
-- leave stale tombstones or detach surviving replies.

CREATE OR REPLACE FUNCTION public.delete_announcement_comment_and_prune(
  p_announcement_id uuid,
  p_comment_id uuid,
  p_deleted_by text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_parent_id uuid;
  v_next_parent_id uuid;
  v_parent_deleted_at timestamptz;
  v_batch_ids uuid[];
  v_deleted_ids uuid[] := ARRAY[]::uuid[];
  v_retained boolean := false;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(p_announcement_id::text, 0));

  SELECT parent_comment_id
    INTO v_parent_id
  FROM public.announcement_comments
  WHERE id = p_comment_id
    AND announcement_id = p_announcement_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'deleted_ids', to_jsonb(v_deleted_ids),
      'retained_comment', false
    );
  END IF;

  UPDATE public.announcement_comments
  SET deleted_at = COALESCE(deleted_at, now()),
      deleted_by = COALESCE(deleted_by, p_deleted_by)
  WHERE id = p_comment_id
    AND announcement_id = p_announcement_id;

  -- Repeatedly remove deleted leaves inside the selected thread. Active comments
  -- are never removed, and a deleted ancestor remains while any child still exists.
  LOOP
    WITH RECURSIVE subtree(id) AS (
      SELECT p_comment_id
      UNION ALL
      SELECT child.id
      FROM public.announcement_comments child
      JOIN subtree parent ON child.parent_comment_id = parent.id
      WHERE child.announcement_id = p_announcement_id
    ),
    removed AS (
      DELETE FROM public.announcement_comments comment
      USING subtree
      WHERE comment.id = subtree.id
        AND comment.announcement_id = p_announcement_id
        AND comment.deleted_at IS NOT NULL
        AND NOT EXISTS (
          SELECT 1
          FROM public.announcement_comments child
          WHERE child.parent_comment_id = comment.id
        )
      RETURNING comment.id
    )
    SELECT COALESCE(array_agg(id), ARRAY[]::uuid[])
      INTO v_batch_ids
    FROM removed;

    EXIT WHEN COALESCE(cardinality(v_batch_ids), 0) = 0;
    v_deleted_ids := v_deleted_ids || v_batch_ids;
  END LOOP;

  -- If the selected comment was the final surviving child of a deleted parent,
  -- remove that now-unneeded ancestor too, continuing upward as appropriate.
  WHILE v_parent_id IS NOT NULL LOOP
    SELECT parent_comment_id, deleted_at
      INTO v_next_parent_id, v_parent_deleted_at
    FROM public.announcement_comments
    WHERE id = v_parent_id
      AND announcement_id = p_announcement_id
    FOR UPDATE;

    EXIT WHEN NOT FOUND OR v_parent_deleted_at IS NULL;

    IF EXISTS (
      SELECT 1
      FROM public.announcement_comments
      WHERE parent_comment_id = v_parent_id
    ) THEN
      EXIT;
    END IF;

    DELETE FROM public.announcement_comments
    WHERE id = v_parent_id
      AND announcement_id = p_announcement_id;

    v_deleted_ids := array_append(v_deleted_ids, v_parent_id);
    v_parent_id := v_next_parent_id;
  END LOOP;

  SELECT EXISTS (
    SELECT 1
    FROM public.announcement_comments
    WHERE id = p_comment_id
      AND announcement_id = p_announcement_id
  )
  INTO v_retained;

  RETURN jsonb_build_object(
    'deleted_ids', to_jsonb(v_deleted_ids),
    'retained_comment', v_retained
  );
END;
$$;

REVOKE ALL ON FUNCTION public.delete_announcement_comment_and_prune(uuid, uuid, text)
  FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_announcement_comment_and_prune(uuid, uuid, text)
  TO service_role;
