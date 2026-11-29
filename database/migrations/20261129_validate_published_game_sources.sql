-- Verify every selected question still belongs to a published quiz at the
-- transaction boundary, and lock both question and quiz rows against races.
-- Apply after 20261129_track_game_session_questions.sql.

CREATE OR REPLACE FUNCTION public.create_game_session_with_questions(
  p_room_code TEXT,
  p_host_id TEXT,
  p_quiz_id UUID,
  p_mode public.game_mode,
  p_is_public BOOLEAN,
  p_player_limit SMALLINT,
  p_question_ids UUID[]
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_session_id UUID;
  v_question_count INTEGER;
  v_question_count_found INTEGER;
BEGIN
  IF p_question_ids IS NULL OR cardinality(p_question_ids) = 0 THEN
    RAISE EXCEPTION 'A game session must contain at least one question.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM unnest(p_question_ids) AS selected(question_id)
    GROUP BY selected.question_id
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'A game session cannot contain duplicate questions.';
  END IF;

  v_question_count := cardinality(p_question_ids);

  -- Lock the selected question rows so content cannot change between room
  -- creation and insertion of the durable session-question references.
  PERFORM 1
  FROM public.questions q
  JOIN public.quizzes quiz ON quiz.id = q.quiz_id
  WHERE q.id = ANY(p_question_ids)
    AND quiz.status = 'published'
  ORDER BY q.id
  FOR SHARE OF q, quiz;
  GET DIAGNOSTICS v_question_count_found = ROW_COUNT;

  IF v_question_count_found <> v_question_count THEN
    RAISE EXCEPTION 'One or more selected questions are unavailable or their quizzes are unpublished.';
  END IF;

  IF p_quiz_id IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.questions
    WHERE id = ANY(p_question_ids)
      AND quiz_id <> p_quiz_id
  ) THEN
    RAISE EXCEPTION 'The selected questions do not belong to the specified quiz.';
  END IF;

  IF v_question_count > 32767 THEN
    RAISE EXCEPTION 'The game session contains too many questions.';
  END IF;

  INSERT INTO public.game_sessions (
    room_code,
    host_id,
    quiz_id,
    mode,
    status,
    is_public,
    player_limit,
    question_count
  )
  VALUES (
    p_room_code,
    p_host_id,
    p_quiz_id,
    p_mode,
    'waiting',
    p_is_public,
    p_player_limit,
    v_question_count::SMALLINT
  )
  RETURNING id INTO v_session_id;

  INSERT INTO public.game_session_questions (session_id, question_id, position)
  SELECT v_session_id, selected.question_id, selected.position::SMALLINT
  FROM unnest(p_question_ids) WITH ORDINALITY AS selected(question_id, position);

  RETURN v_session_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_game_session_with_questions(TEXT, TEXT, UUID, public.game_mode, BOOLEAN, SMALLINT, UUID[])
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_game_session_with_questions(TEXT, TEXT, UUID, public.game_mode, BOOLEAN, SMALLINT, UUID[])
TO service_role;

NOTIFY pgrst, 'reload schema';
