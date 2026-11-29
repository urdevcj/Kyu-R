-- All application data writes are performed by the authenticated server API
-- with the service role. Remove client-side table write policies so callers
-- cannot bypass validation, atomic RPCs, audit checks, or transition guards.

DROP POLICY IF EXISTS users_update_own ON public.users;

DROP POLICY IF EXISTS quizzes_insert_authenticated ON public.quizzes;
DROP POLICY IF EXISTS quizzes_update_own ON public.quizzes;
DROP POLICY IF EXISTS quizzes_delete_own ON public.quizzes;

DROP POLICY IF EXISTS questions_insert_own ON public.questions;
DROP POLICY IF EXISTS questions_update_own ON public.questions;
DROP POLICY IF EXISTS questions_delete_own ON public.questions;

DROP POLICY IF EXISTS answer_choices_insert_own ON public.answer_choices;
DROP POLICY IF EXISTS answer_choices_update_own ON public.answer_choices;
DROP POLICY IF EXISTS answer_choices_delete_own ON public.answer_choices;

DROP POLICY IF EXISTS quiz_languages_insert_own ON public.quiz_languages;
DROP POLICY IF EXISTS quiz_languages_delete_own ON public.quiz_languages;

DROP POLICY IF EXISTS quiz_collaborators_insert_owner ON public.quiz_collaborators;
DROP POLICY IF EXISTS quiz_collaborators_delete_owner ON public.quiz_collaborators;

DROP POLICY IF EXISTS reports_update_admin ON public.reports;

DROP POLICY IF EXISTS admin_settings_update_developer ON public.admin_settings;

DROP POLICY IF EXISTS languages_insert_admin ON public.languages;
DROP POLICY IF EXISTS languages_update_admin ON public.languages;
DROP POLICY IF EXISTS languages_delete_admin ON public.languages;

DROP POLICY IF EXISTS subjects_insert_admin ON public.subjects;
DROP POLICY IF EXISTS subjects_update_admin ON public.subjects;
DROP POLICY IF EXISTS subjects_delete_admin ON public.subjects;

DROP POLICY IF EXISTS testing_allowlist_insert_developer ON public.testing_allowlist;
DROP POLICY IF EXISTS testing_allowlist_delete_developer ON public.testing_allowlist;

DROP POLICY IF EXISTS saved_quizzes_insert_own ON public.saved_quizzes;
DROP POLICY IF EXISTS saved_quizzes_delete_own ON public.saved_quizzes;
