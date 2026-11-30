-- Completely remove the saved-quizzes feature and its persisted data.
-- Apply once in the Supabase SQL Editor after deploying the matching server code.

BEGIN;

-- Keep account anonymization functional after saved_quizzes is removed.
CREATE OR REPLACE FUNCTION public.anonymize_deleted_user(p_user_id TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
BEGIN
  IF p_user_id IS NULL OR btrim(p_user_id) = '' THEN
    RAISE EXCEPTION 'User ID is required.';
  END IF;

  PERFORM 1 FROM public.users WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.quizzes WHERE owner_id = p_user_id) THEN
    RAISE EXCEPTION 'Transfer ownership or delete all quizzes before deleting this account.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id AND role = 'Developer'
  ) THEN
    RAISE EXCEPTION 'Remove the Developer role before deleting this account.';
  END IF;

  DELETE FROM public.quiz_collaborators WHERE user_id = p_user_id;
  DELETE FROM public.testing_allowlist WHERE user_id = p_user_id;
  DELETE FROM public.announcement_hearts WHERE user_id = p_user_id;
  DELETE FROM public.performance_record_events WHERE user_id = p_user_id;
  DELETE FROM public.performance_records WHERE user_id = p_user_id;

  UPDATE public.users
  SET
    email = 'deleted_' || md5(p_user_id) || '@deleted.invalid',
    username = 'del_' || substr(md5(p_user_id), 1, 26),
    display_name = 'Deleted User',
    avatar_url = NULL,
    bio = NULL
  WHERE id = p_user_id;

  DELETE FROM public.user_roles WHERE user_id = p_user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.anonymize_deleted_user(TEXT)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.anonymize_deleted_user(TEXT)
TO service_role;

DROP TABLE IF EXISTS public.saved_quizzes;

NOTIFY pgrst, 'reload schema';

COMMIT;
