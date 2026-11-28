-- Serialize collaborator-cap checks per quiz. The original COUNT(*) trigger
-- could allow concurrent invitations to exceed the seven-collaborator limit.

CREATE OR REPLACE FUNCTION public.enforce_collaborator_cap()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  collaborator_count INTEGER;
BEGIN
  PERFORM 1
  FROM public.quizzes
  WHERE id = NEW.quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  SELECT count(*)
  INTO collaborator_count
  FROM public.quiz_collaborators
  WHERE quiz_id = NEW.quiz_id;

  IF collaborator_count >= 7 THEN
    RAISE EXCEPTION 'Collaborator cap reached. A quiz can have at most 7 collaborators.';
  END IF;

  RETURN NEW;
END;
$$;

NOTIFY pgrst, 'reload schema';
