-- Add the report target enum value in its own migration.
-- PostgreSQL requires a newly added enum value to be committed before use.
ALTER TYPE public.report_target ADD VALUE IF NOT EXISTS 'comment';
