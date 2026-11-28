-- Prevent deleting quiz content that is needed to reconstruct historical games.
-- This protects both API RPCs and direct SQL deletes from cascading away answer history.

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

  SELECT EXISTS (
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

NOTIFY pgrst, 'reload schema';
