-- Allow a user to report multiple distinct questions in one quiz while
-- still preventing duplicate reports for the same quiz target.
DROP INDEX IF EXISTS public.reports_one_per_quiz_idx;

CREATE UNIQUE INDEX reports_one_per_quiz_idx
  ON public.reports (reporter_id, quiz_id)
  WHERE target_type = 'quiz' AND quiz_id IS NOT NULL;

NOTIFY pgrst, 'reload schema';
