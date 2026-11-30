-- Track question authorship and transfer quizzes during account anonymization.
-- Existing questions remain unattributed; transfer ranking falls back to collaborator tenure.

BEGIN;

ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS created_by TEXT
  REFERENCES public.users(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION public.set_question_creator()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
BEGIN
  SELECT owner_id
  INTO NEW.created_by
  FROM public.quizzes
  WHERE id = NEW.quiz_id;

  IF NEW.created_by IS NULL THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS questions_set_creator ON public.questions;
CREATE TRIGGER questions_set_creator
  BEFORE INSERT ON public.questions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_question_creator();

CREATE INDEX IF NOT EXISTS questions_quiz_created_by_idx
  ON public.questions (quiz_id, created_by)
  WHERE created_by IS NOT NULL;

CREATE OR REPLACE FUNCTION public.anonymize_deleted_user(p_user_id TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_quiz_id UUID;
  v_successor_id TEXT;
BEGIN
  IF p_user_id IS NULL OR btrim(p_user_id) = '' THEN
    RAISE EXCEPTION 'User ID is required.';
  END IF;

  PERFORM 1 FROM public.users WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id AND role = 'Developer'
  ) THEN
    RAISE EXCEPTION 'Remove the Developer role before deleting this account.';
  END IF;

  -- Lock and process each owned quiz in a deterministic order. The most
  -- prolific existing collaborator receives ownership; legacy questions
  -- without author history contribute zero and fall back to joined_at.
  FOR v_quiz_id IN
    SELECT id
    FROM public.quizzes
    WHERE owner_id = p_user_id
    ORDER BY id
    FOR UPDATE
  LOOP
    v_successor_id := NULL;

    SELECT qc.user_id
    INTO v_successor_id
    FROM public.quiz_collaborators qc
    JOIN public.users u ON u.id = qc.user_id
    LEFT JOIN LATERAL (
      SELECT count(*)::BIGINT AS authored_count
      FROM public.questions q
      WHERE q.quiz_id = qc.quiz_id
        AND q.created_by = qc.user_id
    ) contribution ON TRUE
    WHERE qc.quiz_id = v_quiz_id
      AND qc.user_id <> p_user_id
      AND split_part(u.email, '@', 2) <> 'deleted.invalid'
    ORDER BY
      COALESCE(contribution.authored_count, 0) DESC,
      qc.joined_at ASC,
      qc.user_id ASC
    LIMIT 1;

    IF v_successor_id IS NOT NULL THEN
      -- Promote the recipient before removing the deleted owner's
      -- collaborator records. Both changes are part of this transaction.
      DELETE FROM public.quiz_collaborators
      WHERE quiz_id = v_quiz_id
        AND user_id = v_successor_id;

      UPDATE public.quizzes
      SET owner_id = v_successor_id
      WHERE id = v_quiz_id;

      UPDATE public.quiz_collaborators
      SET invited_by = v_successor_id
      WHERE quiz_id = v_quiz_id
        AND invited_by = p_user_id;
    END IF;
    -- With no eligible collaborator, leave owner_id pointing at the retained
    -- user row; its public creator identity is anonymized below.
  END LOOP;

  DELETE FROM public.quiz_collaborators WHERE user_id = p_user_id;

  UPDATE public.quiz_collaborators
  SET invited_by = user_id
  WHERE invited_by = p_user_id
    AND user_id <> p_user_id;

  DELETE FROM public.testing_allowlist WHERE user_id = p_user_id;
  DELETE FROM public.announcement_hearts WHERE user_id = p_user_id;
  DELETE FROM public.performance_record_events WHERE user_id = p_user_id;
  DELETE FROM public.performance_records WHERE user_id = p_user_id;

  UPDATE public.users
  SET
    email = 'deleted_' || md5(p_user_id) || '@deleted.invalid',
    username = 'del_' || substr(md5(p_user_id), 1, 26),
    display_name = 'Deleted Account',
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

NOTIFY pgrst, 'reload schema';

COMMIT;
