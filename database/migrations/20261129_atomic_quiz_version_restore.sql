-- Restore a complete quiz snapshot atomically, including question and choice rows.
DROP FUNCTION IF EXISTS public.restore_quiz_version(UUID, JSONB);

CREATE OR REPLACE FUNCTION public.restore_quiz_version(
  p_quiz_id UUID,
  p_snapshot JSONB,
  p_saved_by TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_status public.quiz_status;
  v_question JSONB;
  v_choice JSONB;
  v_language_id SMALLINT;
  v_question_ids UUID[] := ARRAY[]::UUID[];
  v_choice_ids UUID[];
  v_question_id UUID;
  v_choice_id UUID;
BEGIN
  SELECT status INTO v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_status = 'published' THEN
    RAISE EXCEPTION 'Unpublish the quiz before restoring a version.';
  END IF;

  IF p_snapshot IS NULL
     OR jsonb_typeof(p_snapshot->'quiz') <> 'object'
     OR jsonb_typeof(p_snapshot->'questions') <> 'array'
     OR jsonb_typeof(p_snapshot->'quiz'->'languageIds') <> 'array' THEN
    RAISE EXCEPTION 'The selected quiz version is invalid.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM jsonb_array_elements(p_snapshot->'questions') AS question(value)
    WHERE jsonb_typeof(question.value) <> 'object'
       OR jsonb_typeof(question.value->'choices') IS DISTINCT FROM 'array'
       OR question.value->>'id' IS NULL
  ) THEN
    RAISE EXCEPTION 'The selected quiz version contains an invalid question.';
  END IF;

  IF EXISTS (
    SELECT (question.value->>'id')::UUID
    FROM jsonb_array_elements(p_snapshot->'questions') AS question(value)
    GROUP BY (question.value->>'id')::UUID
    HAVING count(*) > 1
  ) OR EXISTS (
    SELECT (choice.value->>'id')::UUID
    FROM jsonb_array_elements(p_snapshot->'questions') AS question(value)
    CROSS JOIN LATERAL jsonb_array_elements(question.value->'choices') AS choice(value)
    GROUP BY (choice.value->>'id')::UUID
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'The selected quiz version contains duplicate question or choice IDs.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM jsonb_array_elements(p_snapshot->'questions') AS question(value)
    JOIN public.questions existing
      ON existing.id = (question.value->>'id')::UUID
    WHERE existing.quiz_id <> p_quiz_id
  ) THEN
    RAISE EXCEPTION 'The selected quiz version references a question now owned by another quiz.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM jsonb_array_elements(p_snapshot->'questions') AS question(value)
    CROSS JOIN LATERAL jsonb_array_elements(question.value->'choices') AS choice(value)
    JOIN public.answer_choices existing
      ON existing.id = (choice.value->>'id')::UUID
    WHERE existing.question_id <> (question.value->>'id')::UUID
  ) THEN
    RAISE EXCEPTION 'The selected quiz version references an answer choice now owned by another question.';
  END IF;

  -- Save the current state in the same transaction and under the same quiz
  -- row lock, so concurrent edits cannot slip between backup and restoration.
  PERFORM public.save_quiz_version(p_quiz_id, p_saved_by);

  -- Never cascade-delete question or choice records already referenced by
  -- historical game answers. Abort the whole restore instead.
  IF EXISTS (
    SELECT 1
    FROM public.game_answers ga
    JOIN public.questions q ON q.id = ga.question_id
    WHERE q.quiz_id = p_quiz_id
      AND NOT EXISTS (
        SELECT 1
        FROM jsonb_array_elements(p_snapshot->'questions') AS snap(question)
        WHERE (snap.question->>'id')::UUID = q.id
      )
  ) THEN
    RAISE EXCEPTION 'This version cannot be restored because newer questions already have game history.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.game_answers ga
    JOIN public.questions q ON q.id = ga.question_id
    WHERE q.quiz_id = p_quiz_id
      AND ga.selected_choice_id IS NOT NULL
      AND NOT EXISTS (
        SELECT 1
        FROM jsonb_array_elements(p_snapshot->'questions') AS snap(question)
        CROSS JOIN LATERAL jsonb_array_elements(snap.question->'choices') AS choice(value)
        WHERE (snap.question->>'id')::UUID = q.id
          AND (choice.value->>'id')::UUID = ga.selected_choice_id
      )
  ) THEN
    RAISE EXCEPTION 'This version cannot be restored because removed answer choices already have game history.';
  END IF;

  SET CONSTRAINTS questions_quiz_position_unique DEFERRED;
  SET CONSTRAINTS answer_choices_question_position_unique DEFERRED;

  UPDATE public.quizzes
  SET title = p_snapshot->'quiz'->>'title',
      description = p_snapshot->'quiz'->>'description',
      difficulty = p_snapshot->'quiz'->>'difficulty',
      subject_id = (p_snapshot->'quiz'->>'subjectId')::SMALLINT
  WHERE id = p_quiz_id;

  DELETE FROM public.quiz_languages WHERE quiz_id = p_quiz_id;
  FOR v_language_id IN
    SELECT value::SMALLINT
    FROM jsonb_array_elements_text(p_snapshot->'quiz'->'languageIds') AS language(value)
  LOOP
    INSERT INTO public.quiz_languages (quiz_id, language_id)
    VALUES (p_quiz_id, v_language_id);
  END LOOP;

  FOR v_question IN
    SELECT value FROM jsonb_array_elements(p_snapshot->'questions')
  LOOP
    v_question_id := (v_question->>'id')::UUID;
    v_question_ids := array_append(v_question_ids, v_question_id);

    INSERT INTO public.questions (id, quiz_id, text, explanation, difficulty, position, type)
    VALUES (
      v_question_id, p_quiz_id, v_question->>'text',
      v_question->>'explanation', v_question->>'difficulty',
      (v_question->>'position')::SMALLINT, 'multiple_choice'
    )
    ON CONFLICT (id) DO UPDATE SET
      quiz_id = EXCLUDED.quiz_id,
      text = EXCLUDED.text,
      explanation = EXCLUDED.explanation,
      difficulty = EXCLUDED.difficulty,
      position = EXCLUDED.position;

    v_choice_ids := ARRAY[]::UUID[];
    FOR v_choice IN
      SELECT value FROM jsonb_array_elements(v_question->'choices')
    LOOP
      v_choice_id := (v_choice->>'id')::UUID;
      v_choice_ids := array_append(v_choice_ids, v_choice_id);

      INSERT INTO public.answer_choices (id, question_id, text, is_correct, position)
      VALUES (
        v_choice_id, v_question_id, v_choice->>'text',
        (v_choice->>'isCorrect')::BOOLEAN,
        (v_choice->>'position')::SMALLINT
      )
      ON CONFLICT (id) DO UPDATE SET
        question_id = EXCLUDED.question_id,
        text = EXCLUDED.text,
        is_correct = EXCLUDED.is_correct,
        position = EXCLUDED.position;
    END LOOP;

    DELETE FROM public.answer_choices
    WHERE question_id = v_question_id
      AND NOT (id = ANY(v_choice_ids));
  END LOOP;

  DELETE FROM public.questions
  WHERE quiz_id = p_quiz_id
    AND NOT (id = ANY(v_question_ids));
END;
$$;

REVOKE ALL ON FUNCTION public.restore_quiz_version(UUID, JSONB, TEXT)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.restore_quiz_version(UUID, JSONB, TEXT)
TO service_role;

NOTIFY pgrst, 'reload schema';
