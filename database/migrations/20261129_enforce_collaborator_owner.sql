-- Close the ownership TOCTOU gap on collaborator invitations and removals.
-- Apply after 20261129_serialize_quiz_collaborator_cap.sql.

CREATE OR REPLACE FUNCTION public.enforce_collaborator_cap()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  collaborator_count INTEGER;
  current_owner_id TEXT;
BEGIN
  SELECT owner_id
  INTO current_owner_id
  FROM public.quizzes
  WHERE id = NEW.quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF current_owner_id IS DISTINCT FROM NEW.invited_by THEN
    RAISE EXCEPTION 'Only the current quiz owner can invite collaborators.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.users
    WHERE id = NEW.user_id
      AND split_part(email, '@', 2) = 'deleted.invalid'
  ) THEN
    RAISE EXCEPTION 'Deleted accounts cannot be collaborators.';
  END IF;

  SELECT count(*)
  INTO collaborator_count
  FROM public.quiz_collaborators
  WHERE quiz_id = NEW.quiz_id;

  IF collaborator_count >= 7 THEN
    RAISE EXCEPTION 'Collaborator cap reached. A quiz can have at most 7 collaborators.';
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.remove_quiz_collaborator(
  p_quiz_id UUID,
  p_user_id TEXT,
  p_owner_id TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_owner_id TEXT;
  v_deleted INTEGER;
BEGIN
  SELECT owner_id
  INTO v_owner_id
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_owner_id IS DISTINCT FROM p_owner_id THEN
    RAISE EXCEPTION 'Quiz ownership has changed. Refresh and try again.';
  END IF;

  DELETE FROM public.quiz_collaborators
  WHERE quiz_id = p_quiz_id
    AND user_id = p_user_id;

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted > 0;
END;
$$;

REVOKE ALL ON FUNCTION public.remove_quiz_collaborator(UUID, TEXT, TEXT)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.remove_quiz_collaborator(UUID, TEXT, TEXT)
TO service_role;


NOTIFY pgrst, 'reload schema';
