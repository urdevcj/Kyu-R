-- Atomic quiz, question, answer-choice, ordering, and publishing operations.
-- Run once in the Supabase SQL Editor.

-- Position swaps must be allowed inside one transaction without transient
-- unique-key collisions.
DROP INDEX IF EXISTS public.questions_quiz_position_idx;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.questions'::regclass
      AND conname = 'questions_quiz_position_unique'
  ) THEN
    ALTER TABLE public.questions
      ADD CONSTRAINT questions_quiz_position_unique
      UNIQUE (quiz_id, position)
      DEFERRABLE INITIALLY IMMEDIATE;
  END IF;

  SET CONSTRAINTS questions_quiz_position_unique DEFERRED;

  WITH ranked_questions AS (
    SELECT id, row_number() OVER (PARTITION BY quiz_id ORDER BY position, id) AS new_position
    FROM public.questions
  )
  UPDATE public.questions q
  SET position = ranked_questions.new_position::SMALLINT
  FROM ranked_questions
  WHERE q.id = ranked_questions.id;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_quiz_with_languages(
  p_owner_id TEXT,
  p_subject_id SMALLINT,
  p_title TEXT,
  p_description TEXT,
  p_difficulty TEXT,
  p_language_ids SMALLINT[]
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_quiz_id UUID;
BEGIN
  IF p_language_ids IS NULL OR cardinality(p_language_ids) = 0 THEN
    RAISE EXCEPTION 'At least one language is required.';
  END IF;

  IF cardinality(p_language_ids) <> (
    SELECT count(DISTINCT language_id)
    FROM unnest(p_language_ids) AS selected(language_id)
  ) THEN
    RAISE EXCEPTION 'Duplicate language IDs are not allowed.';
  END IF;

  INSERT INTO public.quizzes (
    owner_id, subject_id, title, description, difficulty
  )
  VALUES (
    p_owner_id, p_subject_id, p_title, p_description, p_difficulty
  )
  RETURNING id INTO v_quiz_id;

  INSERT INTO public.quiz_languages (quiz_id, language_id)
  SELECT v_quiz_id, selected.language_id
  FROM unnest(p_language_ids) AS selected(language_id);

  RETURN v_quiz_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_quiz_with_languages(
  p_quiz_id UUID,
  p_updates JSONB,
  p_language_ids SMALLINT[]
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_status public.quiz_status;
BEGIN
  SELECT status INTO v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_status = 'published' THEN
    RAISE EXCEPTION 'Unpublish the quiz before editing it.';
  END IF;

  UPDATE public.quizzes
  SET
    title = CASE WHEN p_updates ? 'title' THEN p_updates->>'title' ELSE title END,
    description = CASE WHEN p_updates ? 'description' THEN p_updates->>'description' ELSE description END,
    subject_id = CASE WHEN p_updates ? 'subject_id' THEN (p_updates->>'subject_id')::SMALLINT ELSE subject_id END,
    difficulty = CASE WHEN p_updates ? 'difficulty' THEN p_updates->>'difficulty' ELSE difficulty END
  WHERE id = p_quiz_id;

  IF p_language_ids IS NOT NULL THEN
    IF cardinality(p_language_ids) = 0 THEN
      RAISE EXCEPTION 'At least one language is required.';
    END IF;

    IF cardinality(p_language_ids) <> (
      SELECT count(DISTINCT language_id)
      FROM unnest(p_language_ids) AS selected(language_id)
    ) THEN
      RAISE EXCEPTION 'Duplicate language IDs are not allowed.';
    END IF;

    DELETE FROM public.quiz_languages
    WHERE quiz_id = p_quiz_id
      AND NOT (language_id = ANY(p_language_ids));

    INSERT INTO public.quiz_languages (quiz_id, language_id)
    SELECT p_quiz_id, selected.language_id
    FROM unnest(p_language_ids) AS selected(language_id)
    ON CONFLICT (quiz_id, language_id) DO NOTHING;
  END IF;

  RETURN p_quiz_id;
END;
$$;

DROP FUNCTION IF EXISTS public.save_quiz_question(UUID, UUID, TEXT, TEXT, TEXT, SMALLINT, JSONB);

DROP INDEX IF EXISTS public.answer_choices_question_position_idx;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.answer_choices'::regclass
      AND conname = 'answer_choices_question_position_unique'
  ) THEN
    ALTER TABLE public.answer_choices
      ADD CONSTRAINT answer_choices_question_position_unique
      UNIQUE (question_id, position)
      DEFERRABLE INITIALLY IMMEDIATE;
  END IF;

  SET CONSTRAINTS answer_choices_question_position_unique DEFERRED;

  WITH ranked_choices AS (
    SELECT id, row_number() OVER (PARTITION BY question_id ORDER BY position, id) AS new_position
    FROM public.answer_choices
  )
  UPDATE public.answer_choices ac
  SET position = ranked_choices.new_position::SMALLINT
  FROM ranked_choices
  WHERE ac.id = ranked_choices.id;
END;
$$;

CREATE OR REPLACE FUNCTION public.save_quiz_question(
  p_quiz_id UUID,
  p_question_id UUID,
  p_text TEXT,
  p_explanation TEXT,
  p_difficulty TEXT,
  p_position SMALLINT,
  p_choices JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_status public.quiz_status;
  v_question_id UUID;
  v_choice_id UUID;
  v_choice JSONB;
  v_keep_choice_ids UUID[] := ARRAY[]::UUID[];
  v_correct_count INTEGER;
  v_result JSONB;
BEGIN
  SELECT status INTO v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_status = 'published' THEN
    RAISE EXCEPTION 'Unpublish the quiz before editing its questions.';
  END IF;

  IF p_choices IS NULL OR jsonb_typeof(p_choices) <> 'array' OR jsonb_array_length(p_choices) < 2 THEN
    RAISE EXCEPTION 'A question must have at least two answer choices.';
  END IF;

  SELECT count(*) FILTER (WHERE (choice->>'isCorrect')::BOOLEAN)
  INTO v_correct_count
  FROM jsonb_array_elements(p_choices) AS choices(choice);

  IF v_correct_count <> 1 THEN
    RAISE EXCEPTION 'Exactly one answer choice must be marked as correct.';
  END IF;

  IF p_question_id IS NULL THEN
    INSERT INTO public.questions (
      quiz_id, text, explanation, difficulty, position, type
    )
    VALUES (
      p_quiz_id, p_text, p_explanation, p_difficulty, p_position, 'multiple_choice'
    )
    RETURNING id INTO v_question_id;
  ELSE
    UPDATE public.questions
    SET
      text = p_text,
      explanation = p_explanation,
      difficulty = p_difficulty,
      position = p_position
    WHERE id = p_question_id
      AND quiz_id = p_quiz_id
    RETURNING id INTO v_question_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Question not found.';
    END IF;

    UPDATE public.answer_choices
    SET is_correct = FALSE
    WHERE question_id = v_question_id;
  END IF;

  SET CONSTRAINTS answer_choices_question_position_unique DEFERRED;

  FOR v_choice IN
    SELECT choice
    FROM jsonb_array_elements(p_choices) AS choices(choice)
  LOOP
    v_choice_id := NULLIF(v_choice->>'id', '')::UUID;

    IF v_choice_id IS NOT NULL AND EXISTS (
      SELECT 1
      FROM public.answer_choices
      WHERE id = v_choice_id
        AND question_id = v_question_id
    ) THEN
      UPDATE public.answer_choices
      SET
        text = v_choice->>'text',
        is_correct = (v_choice->>'isCorrect')::BOOLEAN,
        position = (v_choice->>'position')::SMALLINT
      WHERE id = v_choice_id
        AND question_id = v_question_id;
    ELSE
      INSERT INTO public.answer_choices (
        question_id, text, is_correct, position
      )
      VALUES (
        v_question_id,
        v_choice->>'text',
        (v_choice->>'isCorrect')::BOOLEAN,
        (v_choice->>'position')::SMALLINT
      )
      RETURNING id INTO v_choice_id;
    END IF;

    v_keep_choice_ids := array_append(v_keep_choice_ids, v_choice_id);
  END LOOP;

  DELETE FROM public.answer_choices
  WHERE question_id = v_question_id
    AND NOT (id = ANY(v_keep_choice_ids));

  SELECT jsonb_build_object(
    'id', q.id,
    'quiz_id', q.quiz_id,
    'type', q.type,
    'text', q.text,
    'explanation', q.explanation,
    'difficulty', q.difficulty,
    'position', q.position,
    'answer_choices', COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', ac.id,
          'text', ac.text,
          'is_correct', ac.is_correct,
          'position', ac.position
        ) ORDER BY ac.position
      ) FILTER (WHERE ac.id IS NOT NULL),
      '[]'::JSONB
    )
  )
  INTO v_result
  FROM public.questions q
  LEFT JOIN public.answer_choices ac ON ac.question_id = q.id
  WHERE q.id = v_question_id
  GROUP BY q.id;

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION public.reorder_quiz_questions(
  p_quiz_id UUID,
  p_question_ids UUID[]
)
RETURNS SETOF public.questions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_status public.quiz_status;
  v_question_count INTEGER;
BEGIN
  SELECT status INTO v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_status = 'published' THEN
    RAISE EXCEPTION 'Unpublish the quiz before reordering questions.';
  END IF;

  SELECT count(*) INTO v_question_count
  FROM public.questions
  WHERE quiz_id = p_quiz_id;

  IF p_question_ids IS NULL
     OR cardinality(p_question_ids) <> v_question_count
     OR cardinality(p_question_ids) > 32767 THEN
    RAISE EXCEPTION 'The question order does not match the quiz.';
  END IF;

  IF cardinality(p_question_ids) <> (
    SELECT count(DISTINCT question_id)
    FROM unnest(p_question_ids) AS submitted(question_id)
  ) THEN
    RAISE EXCEPTION 'A question cannot appear more than once in the order.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM unnest(p_question_ids) AS submitted(submitted_id)
    LEFT JOIN public.questions q
      ON q.id = submitted.submitted_id
     AND q.quiz_id = p_quiz_id
    WHERE q.id IS NULL
  ) THEN
    RAISE EXCEPTION 'The question order contains a question from another quiz.';
  END IF;

  SET CONSTRAINTS questions_quiz_position_unique DEFERRED;

  UPDATE public.questions AS q
  SET position = ordered.ordinality::SMALLINT
  FROM unnest(p_question_ids) WITH ORDINALITY AS ordered(question_id, ordinality)
  WHERE q.id = ordered.question_id
    AND q.quiz_id = p_quiz_id;

  RETURN QUERY
  SELECT *
  FROM public.questions
  WHERE quiz_id = p_quiz_id
  ORDER BY position;
END;
$$;


CREATE OR REPLACE FUNCTION public.delete_quiz_question(
  p_quiz_id UUID,
  p_question_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_status public.quiz_status;
BEGIN
  SELECT status INTO v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_status = 'published' THEN
    RAISE EXCEPTION 'Unpublish the quiz before deleting its questions.';
  END IF;

  DELETE FROM public.questions
  WHERE id = p_question_id
    AND quiz_id = p_quiz_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Question not found.';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.publish_quiz(
  p_quiz_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_question_count INTEGER;
BEGIN
  PERFORM 1
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  SELECT count(*) INTO v_question_count
  FROM public.questions
  WHERE quiz_id = p_quiz_id;

  IF v_question_count = 0 THEN
    RAISE EXCEPTION 'A quiz must have at least one question before it can be published.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.questions q
    LEFT JOIN public.answer_choices ac ON ac.question_id = q.id
    WHERE q.quiz_id = p_quiz_id
    GROUP BY q.id
    HAVING count(ac.id) < 2
       OR count(ac.id) FILTER (WHERE ac.is_correct) <> 1
  ) THEN
    RAISE EXCEPTION 'Every question must have at least two choices and exactly one correct answer.';
  END IF;

  UPDATE public.quizzes
  SET status = 'published'
  WHERE id = p_quiz_id;

  RETURN p_quiz_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_quiz(
  p_quiz_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_status public.quiz_status;
BEGIN
  SELECT status INTO v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_status = 'published' THEN
    RAISE EXCEPTION 'Unpublish the quiz before deleting it.';
  END IF;

  DELETE FROM public.quizzes WHERE id = p_quiz_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_quiz_with_languages(TEXT, SMALLINT, TEXT, TEXT, TEXT, SMALLINT[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_quiz_with_languages(UUID, JSONB, SMALLINT[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.save_quiz_question(UUID, UUID, TEXT, TEXT, TEXT, SMALLINT, JSONB) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.reorder_quiz_questions(UUID, UUID[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.publish_quiz(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.delete_quiz_question(UUID, UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.delete_quiz(UUID) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.create_quiz_with_languages(TEXT, SMALLINT, TEXT, TEXT, TEXT, SMALLINT[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.update_quiz_with_languages(UUID, JSONB, SMALLINT[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.save_quiz_question(UUID, UUID, TEXT, TEXT, TEXT, SMALLINT, JSONB) TO service_role;
GRANT EXECUTE ON FUNCTION public.reorder_quiz_questions(UUID, UUID[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.publish_quiz(UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.delete_quiz_question(UUID, UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.delete_quiz(UUID) TO service_role;

NOTIFY pgrst, 'reload schema';
