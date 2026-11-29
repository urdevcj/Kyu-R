-- Final account-deletion and collaboration cleanup rules.
-- Apply after the game-finalization, collaborator, and ownership-transfer migrations.

BEGIN;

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
  DELETE FROM public.saved_quizzes WHERE user_id = p_user_id;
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

create or replace function public.apply_session_performance_record(
  p_session_id uuid,
  p_user_id text,
  p_subject_id smallint,
  p_correct integer,
  p_incorrect integer
)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  inserted_count integer;
begin
  if p_session_id is null or p_user_id is null or p_subject_id is null
    or p_correct is null or p_incorrect is null
    or p_correct < 0 or p_incorrect < 0
    or p_correct + p_incorrect <= 0 then
    raise exception 'Invalid session performance payload.';
  end if;

  -- Historical results remain, but deleted accounts no longer accumulate
  -- profile performance records when a delayed game finalization retries.
  if exists (
    select 1 from public.users
    where id = p_user_id
      and split_part(email, '@', 2) = 'deleted.invalid'
  ) then
    return false;
  end if;

  insert into public.performance_record_events (
    session_id, user_id, subject_id, correct_count, incorrect_count
  )
  values (
    p_session_id, p_user_id, p_subject_id, p_correct, p_incorrect
  )
  on conflict (session_id, user_id, subject_id) do nothing;

  get diagnostics inserted_count = row_count;

  if inserted_count = 0 then
    return false;
  end if;

  insert into public.performance_records (
    user_id, subject_id, total_answered, total_correct, total_incorrect, last_played_at
  )
  values (
    p_user_id, p_subject_id, p_correct + p_incorrect, p_correct, p_incorrect, now()
  )
  on conflict (user_id, subject_id)
  do update set
    total_answered = public.performance_records.total_answered + excluded.total_answered,
    total_correct = public.performance_records.total_correct + excluded.total_correct,
    total_incorrect = public.performance_records.total_incorrect + excluded.total_incorrect,
    last_played_at = now();

  return true;
end;
$$;


REVOKE ALL ON FUNCTION public.anonymize_deleted_user(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.anonymize_deleted_user(TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.transfer_quiz_ownership(UUID, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.transfer_quiz_ownership(UUID, TEXT, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.apply_session_performance_record(UUID, TEXT, SMALLINT, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_session_performance_record(UUID, TEXT, SMALLINT, INTEGER, INTEGER) TO service_role;


NOTIFY pgrst, 'reload schema';

COMMIT;
