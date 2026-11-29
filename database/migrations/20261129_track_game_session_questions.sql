-- Persist the exact question set selected for every game session.
-- This covers manual multi-quiz and Smart Random sessions where game_sessions.quiz_id is null.

CREATE TABLE IF NOT EXISTS public.game_session_questions (
  session_id UUID NOT NULL REFERENCES public.game_sessions(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  position SMALLINT NOT NULL CHECK (position > 0),
  PRIMARY KEY (session_id, question_id),
  UNIQUE (session_id, position)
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

-- Extend deletion protection to every selected question, including questions
-- that a player timed out on or never reached.
CREATE OR REPLACE FUNCTION public.prevent_historical_quiz_content_deletion()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_quiz_id UUID;
  v_question_ids UUID[];
  v_has_history BOOLEAN;
BEGIN
  IF TG_TABLE_NAME = 'quizzes' THEN
    v_quiz_id := OLD.id;
    SELECT COALESCE(array_agg(id), ARRAY[]::UUID[])
    INTO v_question_ids
    FROM public.questions
    WHERE quiz_id = v_quiz_id;
  ELSIF TG_TABLE_NAME = 'questions' THEN
    v_quiz_id := OLD.quiz_id;
    v_question_ids := ARRAY[OLD.id];
  ELSE
    SELECT quiz_id INTO v_quiz_id
    FROM public.questions
    WHERE id = OLD.question_id;
    v_question_ids := ARRAY[OLD.question_id];
  END IF;

  PERFORM 1 FROM public.quizzes WHERE id = v_quiz_id FOR UPDATE;

  SELECT
    EXISTS (
      SELECT 1
      FROM public.game_sessions gs
      WHERE gs.quiz_id = v_quiz_id
        AND gs.status IN ('waiting', 'in_progress', 'completed')
        AND NOT EXISTS (
          SELECT 1 FROM public.game_session_questions gsq
          WHERE gsq.session_id = gs.id
        )
    )
    OR EXISTS (
      SELECT 1
      FROM public.game_results gr
      JOIN public.game_sessions gs ON gs.id = gr.session_id
      WHERE gs.quiz_id = v_quiz_id
        AND NOT EXISTS (
          SELECT 1 FROM public.game_session_questions gsq
          WHERE gsq.session_id = gs.id
        )
    )
    OR EXISTS (
      SELECT 1
      FROM public.game_answers ga
      JOIN public.questions q ON q.id = ga.question_id
      WHERE q.quiz_id = v_quiz_id
        AND q.id = ANY(v_question_ids)
    )
    OR CASE
      WHEN TG_TABLE_NAME IN ('questions', 'answer_choices') THEN EXISTS (
        SELECT 1
        FROM public.game_session_questions gsq
        JOIN public.game_sessions gs ON gs.id = gsq.session_id
        WHERE gsq.question_id = ANY(v_question_ids)
          AND (
            gs.status IN ('waiting', 'in_progress', 'completed')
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
            gs.status IN ('waiting', 'in_progress', 'completed')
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

DROP TRIGGER IF EXISTS quizzes_preserve_game_history ON public.quizzes;
CREATE TRIGGER quizzes_preserve_game_history
  BEFORE DELETE ON public.quizzes
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_historical_quiz_content_deletion();

DROP TRIGGER IF EXISTS questions_preserve_game_history ON public.questions;
CREATE TRIGGER questions_preserve_game_history
  BEFORE DELETE ON public.questions
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_historical_quiz_content_deletion();

DROP TRIGGER IF EXISTS answer_choices_preserve_game_history ON public.answer_choices;
CREATE TRIGGER answer_choices_preserve_game_history
  BEFORE DELETE ON public.answer_choices
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_historical_quiz_content_deletion();

-- Prevent edits from silently rewriting what players saw in completed games.
CREATE OR REPLACE FUNCTION public.prevent_historical_quiz_content_update()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_quiz_id UUID;
  v_question_ids UUID[];
  v_has_history BOOLEAN;
BEGIN
  IF TG_TABLE_NAME = 'quizzes' THEN
    IF ROW(OLD.title, OLD.subject_id, OLD.difficulty)
       IS NOT DISTINCT FROM ROW(NEW.title, NEW.subject_id, NEW.difficulty) THEN
      RETURN NEW;
    END IF;
    v_quiz_id := OLD.id;
  ELSIF TG_TABLE_NAME = 'questions' THEN
    IF ROW(OLD.quiz_id, OLD.text, OLD.explanation, OLD.difficulty, OLD.position)
       IS NOT DISTINCT FROM ROW(NEW.quiz_id, NEW.text, NEW.explanation, NEW.difficulty, NEW.position) THEN
      RETURN NEW;
    END IF;
    v_quiz_id := OLD.quiz_id;
    v_question_ids := ARRAY[OLD.id, NEW.id];
  ELSE
    IF ROW(OLD.question_id, OLD.text, OLD.is_correct, OLD.position)
       IS NOT DISTINCT FROM ROW(NEW.question_id, NEW.text, NEW.is_correct, NEW.position) THEN
      RETURN NEW;
    END IF;
    SELECT quiz_id INTO v_quiz_id
    FROM public.questions
    WHERE id = OLD.question_id;
    v_question_ids := ARRAY[OLD.question_id, NEW.question_id];
  END IF;

  PERFORM 1 FROM public.quizzes WHERE id = v_quiz_id FOR UPDATE;

  SELECT
    EXISTS (
      SELECT 1
      FROM public.game_sessions gs
      WHERE gs.quiz_id = v_quiz_id
        AND (
          TG_TABLE_NAME = 'quizzes'
          OR NOT EXISTS (
            SELECT 1 FROM public.game_session_questions gsq
            WHERE gsq.session_id = gs.id
          )
        )
        AND (
          gs.status IN ('waiting', 'in_progress', 'completed')
          OR EXISTS (
            SELECT 1 FROM public.game_results gr
            WHERE gr.session_id = gs.id
          )
        )
    )
    OR EXISTS (
      SELECT 1
      FROM public.game_session_questions gsq
      JOIN public.game_sessions gs ON gs.id = gsq.session_id
      WHERE (
        (TG_TABLE_NAME = 'quizzes' AND EXISTS (
          SELECT 1 FROM public.questions q
          WHERE q.id = gsq.question_id AND q.quiz_id = v_quiz_id
        ))
        OR (TG_TABLE_NAME <> 'quizzes' AND gsq.question_id = ANY(v_question_ids))
      )
      AND (
        gs.status IN ('waiting', 'in_progress', 'completed')
        OR EXISTS (
          SELECT 1 FROM public.game_results gr
          WHERE gr.session_id = gs.id
        )
      )
    )
    OR EXISTS (
      SELECT 1
      FROM public.game_answers ga
      JOIN public.questions q ON q.id = ga.question_id
      WHERE (TG_TABLE_NAME = 'quizzes' AND q.quiz_id = v_quiz_id)
         OR (TG_TABLE_NAME <> 'quizzes' AND ga.question_id = ANY(v_question_ids))
    )
    INTO v_has_history;

  IF v_has_history THEN
    RAISE EXCEPTION 'Cannot modify quiz content while active or historical game records depend on it.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS quizzes_preserve_game_history_update ON public.quizzes;
CREATE TRIGGER quizzes_preserve_game_history_update
  BEFORE UPDATE ON public.quizzes
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_historical_quiz_content_update();

DROP TRIGGER IF EXISTS questions_preserve_game_history_update ON public.questions;
CREATE TRIGGER questions_preserve_game_history_update
  BEFORE UPDATE ON public.questions
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_historical_quiz_content_update();

DROP TRIGGER IF EXISTS answer_choices_preserve_game_history_update ON public.answer_choices;
CREATE TRIGGER answer_choices_preserve_game_history_update
  BEFORE UPDATE ON public.answer_choices
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_historical_quiz_content_update();

-- Serialize child-row creation and language changes with version snapshots.
CREATE OR REPLACE FUNCTION public.lock_quiz_parent_before_child_write()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_quiz_ids UUID[];
BEGIN
  IF TG_TABLE_NAME = 'questions' THEN
    v_quiz_ids := ARRAY[NEW.quiz_id];
    IF TG_OP = 'UPDATE' AND OLD.quiz_id IS DISTINCT FROM NEW.quiz_id THEN
      v_quiz_ids := ARRAY[OLD.quiz_id, NEW.quiz_id];
    END IF;
  ELSIF TG_TABLE_NAME = 'quiz_languages' THEN
    IF TG_OP = 'DELETE' THEN
      v_quiz_ids := ARRAY[OLD.quiz_id];
    ELSIF TG_OP = 'UPDATE' AND OLD.quiz_id IS DISTINCT FROM NEW.quiz_id THEN
      v_quiz_ids := ARRAY[OLD.quiz_id, NEW.quiz_id];
    ELSE
      v_quiz_ids := ARRAY[NEW.quiz_id];
    END IF;
  ELSE
    IF TG_OP = 'UPDATE' THEN
      SELECT array_agg(DISTINCT quiz_id) INTO v_quiz_ids
      FROM public.questions
      WHERE id = ANY(ARRAY[OLD.question_id, NEW.question_id]);
    ELSE
      SELECT ARRAY[quiz_id] INTO v_quiz_ids
      FROM public.questions
      WHERE id = NEW.question_id;
    END IF;
  END IF;

  PERFORM id
  FROM public.quizzes
  WHERE id = ANY(v_quiz_ids)
  ORDER BY id
  FOR UPDATE;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS questions_lock_quiz_parent_write ON public.questions;
CREATE TRIGGER questions_lock_quiz_parent_write
  BEFORE INSERT OR UPDATE ON public.questions
  FOR EACH ROW
  EXECUTE FUNCTION public.lock_quiz_parent_before_child_write();

DROP TRIGGER IF EXISTS answer_choices_lock_quiz_parent_write ON public.answer_choices;
CREATE TRIGGER answer_choices_lock_quiz_parent_write
  BEFORE INSERT OR UPDATE ON public.answer_choices
  FOR EACH ROW
  EXECUTE FUNCTION public.lock_quiz_parent_before_child_write();

DROP TRIGGER IF EXISTS quiz_languages_lock_quiz_parent_write ON public.quiz_languages;
CREATE TRIGGER quiz_languages_lock_quiz_parent_write
  BEFORE INSERT OR UPDATE OR DELETE ON public.quiz_languages
  FOR EACH ROW
  EXECUTE FUNCTION public.lock_quiz_parent_before_child_write();

NOTIFY pgrst, 'reload schema';
