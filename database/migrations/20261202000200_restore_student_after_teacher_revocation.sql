BEGIN;

-- Restore Student after Teacher revocation while preserving transactional role safeguards.
-- Default Student provisioning is the only operation allowed without an actor.

CREATE OR REPLACE FUNCTION public.admin_change_user_role(
  p_user_id TEXT,
  p_role TEXT,
  p_action TEXT,
  p_granted_by TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_role_count INTEGER;
BEGIN
  IF p_user_id IS NULL OR btrim(p_user_id) = ''
     OR p_role IS NULL OR p_role NOT IN ('Developer', 'Researcher', 'Teacher', 'Student', 'Panelist')
     OR p_action IS NULL OR p_action NOT IN ('grant', 'revoke') THEN
    RAISE EXCEPTION 'Invalid role change request.';
  END IF;

  -- Lock the target and acting Developer in a stable order. This prevents
  -- a concurrent role revocation from invalidating the actor mid-operation.
  PERFORM 1
  FROM public.users
  WHERE id = p_user_id
     OR (p_granted_by IS NOT NULL AND id = p_granted_by)
  ORDER BY id
  FOR UPDATE;

  IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = p_user_id) THEN
    RAISE EXCEPTION 'User not found.';
  END IF;

  IF p_granted_by IS NULL THEN
    IF NOT (p_action = 'grant' AND p_role = 'Student') THEN
      RAISE EXCEPTION 'A current Developer actor is required for administrative role changes.';
    END IF;
  ELSIF NOT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_granted_by AND role = 'Developer'
  ) THEN
    RAISE EXCEPTION 'A current Developer actor is required for administrative role changes.';
  END IF;

  -- A single global transaction lock makes the platform-wide Panelist cap
  -- safe even when different users are assigned concurrently.
  IF p_role = 'Panelist' THEN
    PERFORM pg_advisory_xact_lock(731904221);
  END IF;

  IF p_action = 'grant' THEN
    IF EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = p_user_id AND role = p_role
    ) THEN
      RAISE EXCEPTION 'User already holds the % role.', p_role;
    END IF;

    IF p_role = 'Teacher' THEN
      DELETE FROM public.user_roles WHERE user_id = p_user_id AND role = 'Student';
    ELSIF p_role = 'Student' THEN
      DELETE FROM public.user_roles WHERE user_id = p_user_id AND role = 'Teacher';
    ELSIF p_role IN ('Researcher', 'Developer') THEN
      IF NOT EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_id = p_user_id AND role = 'Teacher'
      ) THEN
        INSERT INTO public.user_roles (user_id, role, granted_by)
        VALUES (p_user_id, 'Student', p_granted_by)
        ON CONFLICT (user_id, role) DO NOTHING;
      END IF;
      IF p_role = 'Developer' THEN
        INSERT INTO public.user_roles (user_id, role, granted_by)
        VALUES (p_user_id, 'Researcher', p_granted_by)
        ON CONFLICT (user_id, role) DO NOTHING;
      END IF;
    ELSIF p_role = 'Panelist' THEN
      IF NOT EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_id = p_user_id AND role = 'Teacher'
      ) THEN
        RAISE EXCEPTION 'Panelist can only be assigned to accounts that hold the Teacher role.';
      END IF;

      SELECT count(*) INTO v_role_count
      FROM public.user_roles WHERE role = 'Panelist';
      IF v_role_count >= 6 THEN
        RAISE EXCEPTION 'The Panelist cap has been reached. Maximum 6 Panelist accounts are allowed.';
      END IF;
    END IF;

    INSERT INTO public.user_roles (user_id, role, granted_by)
    VALUES (p_user_id, p_role, p_granted_by);
    RETURN;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id AND role = p_role
  ) THEN
    RAISE EXCEPTION 'User does not hold the % role.', p_role;
  END IF;

  IF p_role = 'Teacher' AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id AND role = 'Panelist'
  ) THEN
    RAISE EXCEPTION 'Revoke the Panelist role before removing the Teacher role.';
  END IF;

  IF p_role = 'Researcher' AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id AND role = 'Developer'
  ) THEN
    RAISE EXCEPTION 'Revoke the Developer role before removing the Researcher role.';
  END IF;

  IF p_role = 'Developer' THEN
    PERFORM pg_advisory_xact_lock(hashtext('kyur:developer-role-guard'));
    SELECT count(*) INTO v_role_count
    FROM public.user_roles
    WHERE role = 'Developer';
    IF v_role_count <= 1 THEN
      RAISE EXCEPTION 'Cannot revoke the last Developer role.';
    END IF;
  END IF;

  IF p_role = 'Student' THEN
    SELECT count(*) INTO v_role_count
    FROM public.user_roles WHERE user_id = p_user_id;
    IF v_role_count = 1 THEN
      RAISE EXCEPTION 'Cannot revoke Student from an account with no other roles.';
    END IF;
  END IF;

  DELETE FROM public.user_roles
  WHERE user_id = p_user_id AND role = p_role;

  -- Restore the Student baseline immediately when Teacher is revoked,
  -- even if the account retains other roles such as Researcher.
  IF p_role = 'Teacher' THEN
    INSERT INTO public.user_roles (user_id, role, granted_by)
    VALUES (p_user_id, 'Student', p_granted_by)
    ON CONFLICT (user_id, role) DO NOTHING;
  ELSIF NOT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = p_user_id
  ) THEN
    INSERT INTO public.user_roles (user_id, role, granted_by)
    VALUES (p_user_id, 'Student', p_granted_by)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_change_user_role(TEXT, TEXT, TEXT, TEXT)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_change_user_role(TEXT, TEXT, TEXT, TEXT)
TO service_role;

NOTIFY pgrst, 'reload schema';


COMMIT;
