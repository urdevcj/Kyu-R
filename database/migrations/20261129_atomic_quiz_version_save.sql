-- Capture and prune quiz versions under the quiz row lock.
-- This prevents mixed snapshots, duplicate version numbers, and concurrent cap overflow.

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

REVOKE ALL ON FUNCTION public.save_quiz_version(UUID, TEXT)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_quiz_version(UUID, TEXT)
TO service_role;

NOTIFY pgrst, 'reload schema';
