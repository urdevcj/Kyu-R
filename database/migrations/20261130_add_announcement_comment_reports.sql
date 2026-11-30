-- Allow community members to report announcement comments and replies.
-- Run after the announcement comments and reports migrations.

ALTER TYPE public.report_target ADD VALUE IF NOT EXISTS 'comment';

ALTER TABLE public.reports
  ADD COLUMN IF NOT EXISTS announcement_id UUID
    REFERENCES public.announcements(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS comment_id UUID
    REFERENCES public.announcement_comments(id) ON DELETE CASCADE;

ALTER TABLE public.reports
  DROP CONSTRAINT IF EXISTS target_reference_consistent;

ALTER TABLE public.reports
  ADD CONSTRAINT target_reference_consistent CHECK (
    (target_type = 'quiz'
      AND quiz_id IS NOT NULL AND question_id IS NULL
      AND announcement_id IS NULL AND comment_id IS NULL)
    OR
    (target_type = 'question'
      AND quiz_id IS NOT NULL AND question_id IS NOT NULL
      AND announcement_id IS NULL AND comment_id IS NULL)
    OR
    (target_type = 'comment'
      AND quiz_id IS NULL AND question_id IS NULL
      AND announcement_id IS NOT NULL AND comment_id IS NOT NULL)
  );

CREATE UNIQUE INDEX IF NOT EXISTS reports_one_per_comment_idx
  ON public.reports (reporter_id, comment_id)
  WHERE target_type = 'comment' AND comment_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS reports_announcement_id_idx
  ON public.reports (announcement_id);

CREATE INDEX IF NOT EXISTS reports_comment_id_idx
  ON public.reports (comment_id);
