-- Enforce current quiz ownership inside every privileged quiz mutation RPC.
-- Apply after the quiz write, version-save, and version-restore migrations.

CREATE OR REPLACE FUNCTION public.update_quiz_with_languages(
  p_quiz_id UUID,
  p_owner_id TEXT,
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
  v_owner_id TEXT;
BEGIN
  SELECT owner_id, status INTO v_owner_id, v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_owner_id IS DISTINCT FROM p_owner_id THEN
    RAISE EXCEPTION 'Quiz ownership has changed. Refresh and try again.';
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

CREATE OR REPLACE FUNCTION public.publish_quiz(
  p_quiz_id UUID,
  p_owner_id TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_question_count INTEGER;
  v_owner_id TEXT;
BEGIN
  SELECT owner_id INTO v_owner_id
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  SELECT count(*) INTO v_question_count
  FROM public.questions
  WHERE quiz_id = p_quiz_id;

  IF v_owner_id IS DISTINCT FROM p_owner_id THEN
    RAISE EXCEPTION 'Quiz ownership has changed. Refresh and try again.';
  END IF;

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
  p_quiz_id UUID,
  p_owner_id TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_status public.quiz_status;
  v_owner_id TEXT;
BEGIN
  SELECT owner_id, status INTO v_owner_id, v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_owner_id IS DISTINCT FROM p_owner_id THEN
    RAISE EXCEPTION 'Quiz ownership has changed. Refresh and try again.';
  END IF;

  IF v_status = 'published' THEN
    RAISE EXCEPTION 'Unpublish the quiz before deleting it.';
  END IF;

  DELETE FROM public.quizzes WHERE id = p_quiz_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.unpublish_quiz(
  p_quiz_id UUID,
  p_owner_id TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_owner_id TEXT;
  v_status public.quiz_status;
BEGIN
  SELECT owner_id, status
  INTO v_owner_id, v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_owner_id IS DISTINCT FROM p_owner_id THEN
    RAISE EXCEPTION 'Quiz ownership has changed. Refresh and try again.';
  END IF;

  IF v_status <> 'published' THEN
    RAISE EXCEPTION 'This quiz is not currently published.';
  END IF;

  UPDATE public.quizzes
  SET status = 'unpublished'
  WHERE id = p_quiz_id;

  RETURN p_quiz_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.save_quiz_question(
  p_quiz_id UUID,
  p_owner_id TEXT,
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
  v_owner_id TEXT;
  v_question_id UUID;
  v_choice_id UUID;
  v_choice JSONB;
  v_keep_choice_ids UUID[] := ARRAY[]::UUID[];
  v_correct_count INTEGER;
  v_result JSONB;
BEGIN
  SELECT owner_id, status INTO v_owner_id, v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_owner_id IS DISTINCT FROM p_owner_id THEN
    RAISE EXCEPTION 'Quiz ownership has changed. Refresh and try again.';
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
  p_owner_id TEXT,
  p_question_ids UUID[]
)
RETURNS SETOF public.questions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_status public.quiz_status;
  v_owner_id TEXT;
  v_question_count INTEGER;
BEGIN
  SELECT owner_id, status INTO v_owner_id, v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_owner_id IS DISTINCT FROM p_owner_id THEN
    RAISE EXCEPTION 'Quiz ownership has changed. Refresh and try again.';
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
  p_owner_id TEXT,
  p_question_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_status public.quiz_status;
  v_owner_id TEXT;
BEGIN
  SELECT owner_id, status INTO v_owner_id, v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_owner_id IS DISTINCT FROM p_owner_id THEN
    RAISE EXCEPTION 'Quiz ownership has changed. Refresh and try again.';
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

CREATE OR REPLACE FUNCTION public.save_quiz_version(
  p_quiz_id UUID,
  p_saved_by TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_quiz public.quizzes%ROWTYPE;
  v_language_ids JSONB;
  v_questions JSONB;
  v_snapshot JSONB;
  v_version_num SMALLINT;
  v_version_id UUID;
  v_saved_at TIMESTAMPTZ;
BEGIN
  SELECT * INTO v_quiz
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_quiz.owner_id IS DISTINCT FROM p_saved_by THEN
    RAISE EXCEPTION 'Quiz ownership has changed. Refresh and try again.';
  END IF;

  -- Prevent multiple row triggers in the same quiz-write transaction from
  -- creating duplicate snapshots. The setting is transaction-local.
  PERFORM set_config('kyur.version_saved_quiz_id', p_quiz_id::TEXT, TRUE);

  SELECT COALESCE(jsonb_agg(ql.language_id ORDER BY ql.language_id), '[]'::JSONB)
  INTO v_language_ids
  FROM public.quiz_languages ql
  WHERE ql.quiz_id = p_quiz_id;

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', q.id,
        'text', q.text,
        'explanation', q.explanation,
        'difficulty', q.difficulty,
        'position', q.position,
        'choices', COALESCE(choice_data.choices, '[]'::JSONB)
      )
      ORDER BY q.position
    ),
    '[]'::JSONB
  )
  INTO v_questions
  FROM public.questions q
  LEFT JOIN LATERAL (
    SELECT jsonb_agg(
      jsonb_build_object(
        'id', ac.id,
        'text', ac.text,
        'isCorrect', ac.is_correct,
        'position', ac.position
      )
      ORDER BY ac.position
    ) AS choices
    FROM public.answer_choices ac
    WHERE ac.question_id = q.id
  ) AS choice_data ON TRUE
  WHERE q.quiz_id = p_quiz_id;

  v_snapshot := jsonb_build_object(
    'quiz', jsonb_build_object(
      'title', v_quiz.title,
      'description', v_quiz.description,
      'difficulty', v_quiz.difficulty,
      'subjectId', v_quiz.subject_id,
      'languageIds', v_language_ids
    ),
    'questions', v_questions
  );

  SELECT (COALESCE(MAX(version_num), 0) + 1)::SMALLINT
  INTO v_version_num
  FROM public.quiz_versions
  WHERE quiz_id = p_quiz_id;

  INSERT INTO public.quiz_versions (quiz_id, version_num, snapshot, saved_by)
  VALUES (p_quiz_id, v_version_num, v_snapshot, p_saved_by)
  RETURNING id, saved_at INTO v_version_id, v_saved_at;

  DELETE FROM public.quiz_versions
  WHERE quiz_id = p_quiz_id
    AND id NOT IN (
      SELECT id
      FROM public.quiz_versions
      WHERE quiz_id = p_quiz_id
      ORDER BY version_num DESC
      LIMIT 10
    );

  RETURN jsonb_build_object(
    'id', v_version_id,
    'quiz_id', p_quiz_id,
    'version_num', v_version_num,
    'snapshot', v_snapshot,
    'saved_by', p_saved_by,
    'saved_at', v_saved_at
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.restore_quiz_version(
  p_quiz_id UUID,
  p_owner_id TEXT,
  p_snapshot JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_status public.quiz_status;
  v_owner_id TEXT;
  v_question JSONB;
  v_choice JSONB;
  v_language_id SMALLINT;
  v_question_ids UUID[] := ARRAY[]::UUID[];
  v_choice_ids UUID[];
  v_question_id UUID;
  v_choice_id UUID;
BEGIN
  SELECT owner_id, status INTO v_owner_id, v_status
  FROM public.quizzes
  WHERE id = p_quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF v_owner_id IS DISTINCT FROM p_owner_id THEN
    RAISE EXCEPTION 'Quiz ownership has changed. Refresh and try again.';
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
  PERFORM public.save_quiz_version(p_quiz_id, p_owner_id);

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


REVOKE ALL ON FUNCTION public.update_quiz_with_languages(UUID, TEXT, JSONB, SMALLINT[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.publish_quiz(UUID, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.delete_quiz(UUID, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.unpublish_quiz(UUID, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.save_quiz_question(UUID, TEXT, UUID, TEXT, TEXT, TEXT, SMALLINT, JSONB) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.reorder_quiz_questions(UUID, TEXT, UUID[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.delete_quiz_question(UUID, TEXT, UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.restore_quiz_version(UUID, TEXT, JSONB) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.save_quiz_version(UUID, TEXT) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.update_quiz_with_languages(UUID, TEXT, JSONB, SMALLINT[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.publish_quiz(UUID, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.delete_quiz(UUID, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.unpublish_quiz(UUID, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.save_quiz_question(UUID, TEXT, UUID, TEXT, TEXT, TEXT, SMALLINT, JSONB) TO service_role;
GRANT EXECUTE ON FUNCTION public.reorder_quiz_questions(UUID, TEXT, UUID[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.delete_quiz_question(UUID, TEXT, UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.restore_quiz_version(UUID, TEXT, JSONB) TO service_role;
GRANT EXECUTE ON FUNCTION public.save_quiz_version(UUID, TEXT) TO service_role;

DROP FUNCTION IF EXISTS public.update_quiz_with_languages(UUID, JSONB, SMALLINT[]);
DROP FUNCTION IF EXISTS public.publish_quiz(UUID);
DROP FUNCTION IF EXISTS public.delete_quiz(UUID);
DROP FUNCTION IF EXISTS public.save_quiz_question(UUID, UUID, TEXT, TEXT, TEXT, SMALLINT, JSONB);
DROP FUNCTION IF EXISTS public.reorder_quiz_questions(UUID, UUID[]);
DROP FUNCTION IF EXISTS public.delete_quiz_question(UUID, UUID);
DROP FUNCTION IF EXISTS public.restore_quiz_version(UUID, JSONB, TEXT);


NOTIFY pgrst, 'reload schema';
