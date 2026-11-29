-- Automatically capture the pre-edit quiz snapshot in the same transaction
-- as every content mutation. The save RPC sets a transaction-local marker so
-- multi-row edits (question + choices, reorder, language replacement) save once.

CREATE OR REPLACE FUNCTION public.auto_save_quiz_version_before_write()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_quiz_id UUID;
  v_owner_id TEXT;
  v_should_save BOOLEAN := FALSE;
BEGIN
  IF TG_TABLE_NAME = 'quizzes' THEN
    IF TG_OP <> 'UPDATE' THEN
      RETURN NEW;
    END IF;

    IF ROW(OLD.title, OLD.description, OLD.subject_id, OLD.difficulty)
       IS NOT DISTINCT FROM ROW(NEW.title, NEW.description, NEW.subject_id, NEW.difficulty) THEN
      RETURN NEW;
    END IF;

    v_quiz_id := OLD.id;
    v_should_save := TRUE;
  ELSIF TG_TABLE_NAME = 'questions' THEN
    IF TG_OP = 'INSERT' THEN
      v_quiz_id := NEW.quiz_id;
      v_should_save := EXISTS (
        SELECT 1 FROM public.quiz_versions WHERE quiz_id = v_quiz_id
      ) OR EXISTS (
        SELECT 1 FROM public.questions WHERE quiz_id = v_quiz_id
      );
    ELSE
      v_quiz_id := OLD.quiz_id;
      v_should_save := TRUE;
    END IF;
  ELSIF TG_TABLE_NAME = 'answer_choices' THEN
    IF TG_OP = 'INSERT' THEN
      IF EXISTS (
        SELECT 1
        FROM public.game_answers ga
        WHERE ga.question_id = NEW.question_id
      ) OR EXISTS (
        SELECT 1
        FROM public.game_session_questions gsq
        JOIN public.game_sessions gs ON gs.id = gsq.session_id
        WHERE gsq.question_id = NEW.question_id
          AND gs.status IN ('waiting', 'in_progress', 'completed')
      ) OR EXISTS (
        SELECT 1
        FROM public.questions q
        JOIN public.game_sessions gs ON gs.quiz_id = q.quiz_id
        WHERE q.id = NEW.question_id
          AND gs.status IN ('waiting', 'in_progress', 'completed')
          AND NOT EXISTS (
            SELECT 1 FROM public.game_session_questions gsq
            WHERE gsq.session_id = gs.id
          )
      ) THEN
        RAISE EXCEPTION 'Cannot add answer choices to a question referenced by active or historical game records.';
      END IF;

      SELECT quiz_id INTO v_quiz_id
      FROM public.questions
      WHERE id = NEW.question_id;
      v_should_save := EXISTS (
        SELECT 1 FROM public.quiz_versions WHERE quiz_id = v_quiz_id
      ) OR EXISTS (
        SELECT 1 FROM public.answer_choices WHERE question_id = NEW.question_id
      );
    ELSE
      SELECT quiz_id INTO v_quiz_id
      FROM public.questions
      WHERE id = OLD.question_id;
      v_should_save := TRUE;
    END IF;
  ELSIF TG_TABLE_NAME = 'quiz_languages' THEN
    IF TG_OP = 'INSERT' THEN
      v_quiz_id := NEW.quiz_id;
      v_should_save := EXISTS (
        SELECT 1 FROM public.quiz_versions WHERE quiz_id = v_quiz_id
      ) OR EXISTS (
        SELECT 1 FROM public.questions WHERE quiz_id = v_quiz_id
      );
    ELSIF TG_OP = 'DELETE' THEN
      v_quiz_id := OLD.quiz_id;
      v_should_save := TRUE;
    ELSE
      v_quiz_id := OLD.quiz_id;
      v_should_save := TRUE;
    END IF;
  END IF;

  IF NOT v_should_save OR v_quiz_id IS NULL THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
  END IF;

  IF current_setting('kyur.version_saved_quiz_id', TRUE) = v_quiz_id::TEXT THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
  END IF;

  SELECT owner_id INTO v_owner_id
  FROM public.quizzes
  WHERE id = v_quiz_id
  FOR UPDATE;

  -- Cascaded child deletes during quiz deletion have no remaining parent row.
  IF NOT FOUND THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
  END IF;

  PERFORM public.save_quiz_version(v_quiz_id, v_owner_id);

  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS quizzes_auto_save_version ON public.quizzes;
CREATE TRIGGER quizzes_auto_save_version
  BEFORE UPDATE ON public.quizzes
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_save_quiz_version_before_write();

DROP TRIGGER IF EXISTS questions_auto_save_version ON public.questions;
CREATE TRIGGER questions_auto_save_version
  BEFORE INSERT OR UPDATE OR DELETE ON public.questions
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_save_quiz_version_before_write();

DROP TRIGGER IF EXISTS answer_choices_auto_save_version ON public.answer_choices;
CREATE TRIGGER answer_choices_auto_save_version
  BEFORE INSERT OR UPDATE OR DELETE ON public.answer_choices
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_save_quiz_version_before_write();

DROP TRIGGER IF EXISTS quiz_languages_auto_save_version ON public.quiz_languages;
CREATE TRIGGER quiz_languages_auto_save_version
  BEFORE INSERT OR UPDATE OR DELETE ON public.quiz_languages
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_save_quiz_version_before_write();

NOTIFY pgrst, 'reload schema';
