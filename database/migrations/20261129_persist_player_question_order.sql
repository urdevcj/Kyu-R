-- Persist each player's actual question sequence.
-- Normal Mode shuffles independently per player; the session-wide list alone
-- cannot reconstruct the order that an individual player experienced.
CREATE TABLE IF NOT EXISTS public.game_session_player_questions (
  session_id UUID NOT NULL REFERENCES public.game_sessions(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE RESTRICT,
  position SMALLINT NOT NULL CHECK (position > 0),
  PRIMARY KEY (session_id, user_id, question_id),
  UNIQUE (session_id, user_id, position)
);

CREATE INDEX IF NOT EXISTS game_session_player_questions_user_order_idx
  ON public.game_session_player_questions (session_id, user_id, position);

ALTER TABLE public.game_session_player_questions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.game_session_player_questions FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.game_session_player_questions TO service_role;

-- Server-only access through the service role.
NOTIFY pgrst, 'reload schema';
