-- Preserve selected question content for sessions that started and were later abandoned.
-- Apply after 20261129_track_game_session_questions.sql.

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
        AND (gs.status IN ('waiting', 'in_progress', 'completed') OR (gs.status = 'abandoned' AND gs.started_at IS NOT NULL))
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
            (gs.status IN ('waiting', 'in_progress', 'completed') OR (gs.status = 'abandoned' AND gs.started_at IS NOT NULL))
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
            (gs.status IN ('waiting', 'in_progress', 'completed') OR (gs.status = 'abandoned' AND gs.started_at IS NOT NULL))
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
          (gs.status IN ('waiting', 'in_progress', 'completed') OR (gs.status = 'abandoned' AND gs.started_at IS NOT NULL))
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
        (gs.status IN ('waiting', 'in_progress', 'completed') OR (gs.status = 'abandoned' AND gs.started_at IS NOT NULL))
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

NOTIFY pgrst, 'reload schema';
