-- Avoid recursive RLS evaluation when checking whether a user belongs to a session.
CREATE OR REPLACE FUNCTION public.is_current_user_session_participant(p_session_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.game_results gr
    WHERE gr.session_id = p_session_id
      AND gr.user_id = auth.uid()::text
  );
$$;

REVOKE ALL ON FUNCTION public.is_current_user_session_participant(UUID)
FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_current_user_session_participant(UUID)
TO authenticated, service_role;

DROP POLICY IF EXISTS game_results_select_session_participant ON public.game_results;
CREATE POLICY game_results_select_session_participant
  ON public.game_results
  FOR SELECT
  TO authenticated
  USING (public.is_current_user_session_participant(session_id));

