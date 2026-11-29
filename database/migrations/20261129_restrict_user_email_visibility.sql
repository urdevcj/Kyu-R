-- User rows contain private email addresses. Public profile/search access is
-- served through the authenticated API, which returns only approved fields.
DROP POLICY IF EXISTS users_select_authenticated ON public.users;

DROP POLICY IF EXISTS users_select_own ON public.users;
CREATE POLICY users_select_own
  ON public.users
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = id);
