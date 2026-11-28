-- Persist the exact question set selected for every game session.
-- This covers manual multi-quiz and Smart Random sessions where game_sessions.quiz_id is null.

CREATE TABLE IF NOT EXISTS public.game_session_questions (
  session_id UUID NOT NULL REFERENCES public.game_sessions(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE RESTRICT,
  PRIMARY KEY (session_id, question_id)
);

CREATE INDEX IF NOT EXISTS game_session_questions_question_id_idx
  ON public.game_session_questions (question_id);

ALTER TABLE public.game_session_questions ENABLE ROW LEVEL SECURITY;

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

  INSERT INTO public.game_session_questions (session_id, question_id)
  SELECT v_session_id, selected.question_id
  FROM unnest(p_question_ids) AS selected(question_id);

  RETURN v_session_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_game_session_with_questions(TEXT, TEXT, UUID, public.game_mode, BOOLEAN, SMALLINT, UUID[])
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_game_session_with_questions(TEXT, TEXT, UUID, public.game_mode, BOOLEAN, SMALLINT, UUID[])
TO service_role;

-- Extend deletion protection to every selected question, including questions
-- that a player timed out on or never reached.
CREATE OR REPLACE FUNCTION public.prevent_historical_quiz_content_deletion()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_quiz_id UUID;
  v_has_history BOOLEAN;
BEGIN
  IF TG_TABLE_NAME = 'quizzes' THEN
    v_quiz_id := OLD.id;
  ELSE
    v_quiz_id := OLD.quiz_id;
  END IF;

  SELECT
    EXISTS (
      SELECT 1
      FROM public.game_sessions gs
      WHERE gs.quiz_id = v_quiz_id
        AND gs.status IN ('waiting', 'in_progress')
    )
    OR EXISTS (
      SELECT 1
      FROM public.game_results gr
      JOIN public.game_sessions gs ON gs.id = gr.session_id
      WHERE gs.quiz_id = v_quiz_id
    )
    OR EXISTS (
      SELECT 1
      FROM public.game_answers ga
      JOIN public.questions q ON q.id = ga.question_id
      WHERE q.quiz_id = v_quiz_id
    )
    OR CASE
      WHEN TG_TABLE_NAME = 'questions' THEN EXISTS (
        SELECT 1
        FROM public.game_session_questions gsq
        JOIN public.game_sessions gs ON gs.id = gsq.session_id
        WHERE gsq.question_id = OLD.id
          AND (
            gs.status IN ('waiting', 'in_progress')
            OR EXISTS (
              SELECT 1 FROM public.game_results gr
              WHERE gr.session_id = gs.id
            )
          )
      )
      ELSE EXISTS (
        SELECT 1
        FROM public.game_session_questions gsq
        JOIN public.questions q ON q.id = gsq.question_id
        JOIN public.game_sessions gs ON gs.id = gsq.session_id
        WHERE q.quiz_id = v_quiz_id
          AND (
            gs.status IN ('waiting', 'in_progress')
            OR EXISTS (
              SELECT 1 FROM public.game_results gr
              WHERE gr.session_id = gs.id
            )
          )
      )
    END
  INTO v_has_history;

  IF v_has_history THEN
    RAISE EXCEPTION 'Cannot delete quiz content while active or historical game records depend on it.';
  END IF;

  RETURN OLD;
END;
$$;

NOTIFY pgrst, 'reload schema';
