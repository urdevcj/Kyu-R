-- Game-session rows contain private room codes and host identifiers. The API
-- returns a deliberately reduced room preview and reads session data with the
-- service role, so browser clients must not query this table directly.
DROP POLICY IF EXISTS game_sessions_select_authenticated ON public.game_sessions;

-- Published answer choices must never expose the is_correct flag to learners.
-- Public question delivery goes through the API, which strips answer keys.
DROP POLICY IF EXISTS answer_choices_select_published ON public.answer_choices;

-- Reports are created through the validated API. A direct client INSERT could
-- otherwise choose its own moderation status or reviewer metadata.
DROP POLICY IF EXISTS reports_insert_authenticated ON public.reports;

-- Question explanations are also private answer material. Public question data
-- is delivered through the API, which removes explanations and answer keys.
DROP POLICY IF EXISTS questions_select_published ON public.questions;
