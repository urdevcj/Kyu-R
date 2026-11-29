-- Keep quiz ownership and collaborator membership changes in one transaction.
-- Run once in the Supabase SQL Editor.

CREATE OR REPLACE FUNCTION public.transfer_quiz_ownership(
  p_quiz_id UUID,
  p_current_owner_id TEXT,
  p_new_owner_id TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_owner_id TEXT;
BEGIN
  IF p_current_owner_id IS NULL OR p_new_owner_id IS NULL
     OR p_current_owner_id = p_new_owner_id THEN
    RAISE EXCEPTION 'A different existing collaborator must receive ownership.';
  END IF;

  SELECT owner_id
  INTO v_owner_id
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_owner_id <> p_current_owner_id THEN
    RAISE EXCEPTION 'Quiz ownership has changed. Refresh and try again.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.users
    WHERE id = p_new_owner_id
      AND split_part(email, '@', 2) = 'deleted.invalid'
  ) THEN
    RAISE EXCEPTION 'Deleted accounts cannot receive quiz ownership.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.quiz_collaborators
    WHERE quiz_id = p_quiz_id
      AND user_id = p_new_owner_id
  ) THEN
    RAISE EXCEPTION 'Ownership can only be transferred to an existing collaborator.';
  END IF;

  DELETE FROM public.quiz_collaborators
  WHERE quiz_id = p_quiz_id
    AND user_id = p_new_owner_id;

  UPDATE public.quizzes
  SET owner_id = p_new_owner_id
  WHERE id = p_quiz_id;

  UPDATE public.quiz_collaborators
  SET invited_by = p_new_owner_id
  WHERE quiz_id = p_quiz_id
    AND user_id = p_current_owner_id;

  IF NOT FOUND THEN
    INSERT INTO public.quiz_collaborators (quiz_id, user_id, invited_by)
    VALUES (p_quiz_id, p_current_owner_id, p_new_owner_id);
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.transfer_quiz_ownership(UUID, TEXT, TEXT)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.transfer_quiz_ownership(UUID, TEXT, TEXT)
TO service_role;

NOTIFY pgrst, 'reload schema';
