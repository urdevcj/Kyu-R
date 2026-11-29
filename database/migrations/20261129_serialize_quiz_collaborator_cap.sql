-- Serialize collaborator-cap checks per quiz. The original COUNT(*) trigger
-- could allow concurrent invitations to exceed the seven-collaborator limit.

CREATE OR REPLACE FUNCTION public.enforce_collaborator_cap()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  collaborator_count INTEGER;
  current_owner_id TEXT;
BEGIN
  SELECT owner_id
  INTO current_owner_id
  FROM public.quizzes
  WHERE id = NEW.quiz_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found.';
  END IF;

  IF current_owner_id IS DISTINCT FROM NEW.invited_by THEN
    RAISE EXCEPTION 'Only the current quiz owner can invite collaborators.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.users
    WHERE id = NEW.user_id
      AND split_part(email, '@', 2) = 'deleted.invalid'
  ) THEN
    RAISE EXCEPTION 'Deleted accounts cannot be collaborators.';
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
