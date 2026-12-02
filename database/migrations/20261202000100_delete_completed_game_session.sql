BEGIN;

CREATE OR REPLACE FUNCTION public.delete_completed_game_session(p_session_id UUID)
RETURNS TABLE (
  deleted_session_id UUID,
  deleted_participant_count INTEGER,
  deleted_result_count INTEGER,
  deleted_history_count INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_status public.session_status;
  v_participant_count INTEGER;
  v_result_count INTEGER;
  v_history_count INTEGER;
  v_user_id TEXT;
  v_subject_id SMALLINT;
  v_total_answered INTEGER;
  v_total_correct INTEGER;
  v_total_incorrect INTEGER;
  v_last_played_at TIMESTAMPTZ;
BEGIN
  IF p_session_id IS NULL THEN
    RAISE EXCEPTION 'A game session ID is required.';
  END IF;

  SELECT status
  INTO v_status
  FROM public.game_sessions
  WHERE id = p_session_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Game session not found.';
  END IF;

  IF v_status <> 'completed' THEN
    RAISE EXCEPTION 'Only completed game sessions can be deleted from history.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.quiz_history WHERE session_id = p_session_id
  ) THEN
    RAISE EXCEPTION 'This game session is not present in quiz history.';
  END IF;

  CREATE TEMP TABLE affected_session_performance
  ON COMMIT DROP
  AS
  SELECT DISTINCT user_id, subject_id
  FROM public.performance_record_events
  WHERE session_id = p_session_id;

  SELECT count(DISTINCT user_id)::INTEGER
  INTO v_participant_count
  FROM public.game_results
  WHERE session_id = p_session_id;

  SELECT count(*)::INTEGER
  INTO v_result_count
  FROM public.game_results
  WHERE session_id = p_session_id;

  SELECT count(*)::INTEGER
  INTO v_history_count
  FROM public.quiz_history
  WHERE session_id = p_session_id;

  -- Serialize aggregate recalculation with concurrent session finalization.
  PERFORM pr.id
  FROM public.performance_records pr
  JOIN pg_temp.affected_session_performance affected
    ON affected.user_id = pr.user_id
   AND affected.subject_id = pr.subject_id
  ORDER BY pr.user_id, pr.subject_id
  FOR UPDATE OF pr;

  -- Session foreign keys cascade to results, answers, history, question order,
  -- selected questions, and per-session performance events.
  DELETE FROM public.game_sessions
  WHERE id = p_session_id;

  -- Keep lifetime performance totals accurate after removing this session.
  FOR v_user_id, v_subject_id IN
    SELECT user_id, subject_id FROM pg_temp.affected_session_performance
  LOOP
    SELECT
      COALESCE(sum(correct_count + incorrect_count), 0)::INTEGER,
      COALESCE(sum(correct_count), 0)::INTEGER,
      COALESCE(sum(incorrect_count), 0)::INTEGER,
      max(created_at)
    INTO
      v_total_answered,
      v_total_correct,
      v_total_incorrect,
      v_last_played_at
    FROM public.performance_record_events
    WHERE user_id = v_user_id
      AND subject_id = v_subject_id;

    IF v_total_answered = 0 THEN
      DELETE FROM public.performance_records
      WHERE user_id = v_user_id
        AND subject_id = v_subject_id;
    ELSE
      UPDATE public.performance_records
      SET
        total_answered = v_total_answered,
        total_correct = v_total_correct,
        total_incorrect = v_total_incorrect,
        last_played_at = v_last_played_at,
        updated_at = now()
      WHERE user_id = v_user_id
        AND subject_id = v_subject_id;
    END IF;
  END LOOP;

  RETURN QUERY
  SELECT p_session_id, v_participant_count, v_result_count, v_history_count;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_completed_game_session(UUID)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_completed_game_session(UUID)
TO service_role;

NOTIFY pgrst, 'reload schema';

COMMIT;
