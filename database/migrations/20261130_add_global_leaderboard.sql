-- Global leaderboard based on completed game results.
-- Only public profiles are listed. The authenticated user's ID is supplied
-- by the server after Firebase token verification; browser clients never call
-- this SECURITY DEFINER function directly.

BEGIN;

CREATE OR REPLACE FUNCTION public.get_global_leaderboard(
  p_user_id TEXT,
  p_limit INTEGER DEFAULT 25,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  rank BIGINT,
  user_id TEXT,
  username TEXT,
  display_name TEXT,
  avatar_url TEXT,
  total_score BIGINT,
  games_played BIGINT,
  wins BIGINT,
  total_correct BIGINT,
  total_answered BIGINT,
  accuracy NUMERIC,
  last_played_at TIMESTAMPTZ,
  total_players BIGINT,
  is_current_user BOOLEAN
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  WITH aggregates AS (
    SELECT
      gr.user_id,
      SUM(gr.score)::BIGINT AS total_score,
      COUNT(*)::BIGINT AS games_played,
      COUNT(*) FILTER (WHERE gr.finish_rank = 1)::BIGINT AS wins,
      SUM(gr.correct_count)::BIGINT AS total_correct,
      SUM(gr.correct_count + gr.incorrect_count)::BIGINT AS total_answered,
      CASE
        WHEN SUM(gr.correct_count + gr.incorrect_count) > 0
          THEN SUM(gr.correct_count)::NUMERIC
            / SUM(gr.correct_count + gr.incorrect_count)
        ELSE 0::NUMERIC
      END AS accuracy_ratio,
      MAX(COALESCE(gr.finished_at, gr.created_at)) AS last_played_at
    FROM public.game_results gr
    INNER JOIN public.game_sessions gs ON gs.id = gr.session_id
    INNER JOIN public.users u ON u.id = gr.user_id
    WHERE gs.status = 'completed'
      AND COALESCE(u.profile_visibility, 'public') = 'public'
    GROUP BY gr.user_id
  ),
  ranked AS (
    SELECT
      ROW_NUMBER() OVER (
        ORDER BY
          a.total_score DESC,
          a.wins DESC,
          a.accuracy_ratio DESC,
          a.total_correct DESC,
          a.last_played_at DESC,
          a.user_id ASC
      ) AS rank,
      a.user_id,
      u.username,
      u.display_name,
      u.avatar_url,
      a.total_score,
      a.games_played,
      a.wins,
      a.total_correct,
      a.total_answered,
      ROUND(a.accuracy_ratio * 100, 1) AS accuracy,
      a.last_played_at,
      COUNT(*) OVER () AS total_players
    FROM aggregates a
    INNER JOIN public.users u ON u.id = a.user_id
  ),
  page_rows AS (
    SELECT * FROM ranked
    WHERE rank > GREATEST(COALESCE(p_offset, 0), 0)
      AND rank <= GREATEST(COALESCE(p_offset, 0), 0)
        + LEAST(GREATEST(COALESCE(p_limit, 25), 1), 50)
  ),
  current_user_row AS (
    SELECT * FROM ranked
    WHERE user_id = p_user_id
      AND NOT (
        rank > GREATEST(COALESCE(p_offset, 0), 0)
        AND rank <= GREATEST(COALESCE(p_offset, 0), 0)
          + LEAST(GREATEST(COALESCE(p_limit, 25), 1), 50)
      )
  ),
  combined AS (
    SELECT * FROM page_rows
    UNION ALL
    SELECT * FROM current_user_row
  )
  SELECT
    c.rank,
    c.user_id,
    c.username,
    c.display_name,
    c.avatar_url,
    c.total_score,
    c.games_played,
    c.wins,
    c.total_correct,
    c.total_answered,
    c.accuracy,
    c.last_played_at,
    c.total_players,
    c.user_id = p_user_id AS is_current_user
  FROM combined c
  ORDER BY c.rank;
$$;

REVOKE ALL ON FUNCTION public.get_global_leaderboard(TEXT, INTEGER, INTEGER)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_global_leaderboard(TEXT, INTEGER, INTEGER)
TO service_role;

COMMIT;
