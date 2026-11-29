-- Serialize admin role changes and enforce role dependencies in one transaction.
-- Run once in the Supabase SQL Editor.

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
  IF p_user_id IS NULL OR p_user_id = ''
     OR p_role NOT IN ('Developer', 'Researcher', 'Teacher', 'Student', 'Panelist')
     OR p_action NOT IN ('grant', 'revoke') THEN
    RAISE EXCEPTION 'Invalid role change request.';
  END IF;

  PERFORM 1 FROM public.users WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found.';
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

  -- A user must always retain a usable baseline role after an administrative
  -- revocation. Account anonymization uses its own RPC and is unaffected.
  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = p_user_id
  ) THEN
    INSERT INTO public.user_roles (user_id, role, granted_by)
    VALUES (p_user_id, 'Student', p_granted_by);
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_change_user_role(TEXT, TEXT, TEXT, TEXT)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_change_user_role(TEXT, TEXT, TEXT, TEXT)
TO service_role;

-- Serialize Student/Teacher exclusion checks against every role insert.
CREATE OR REPLACE FUNCTION public.enforce_student_teacher_exclusion()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  PERFORM 1 FROM public.users WHERE id = NEW.user_id FOR UPDATE;

  IF NEW.role = 'Student' AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = NEW.user_id AND role = 'Teacher'
  ) THEN
    RAISE EXCEPTION 'Cannot assign Student to an account that already holds Teacher.';
  END IF;

  IF NEW.role = 'Teacher' AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = NEW.user_id AND role = 'Student'
  ) THEN
    RAISE EXCEPTION 'Cannot assign Teacher to an account that already holds Student.';
  END IF;

  RETURN NEW;
END;
$$;

-- Role mutations must go through the authenticated server API and its
-- transactional RPC. Do not expose direct role writes to Supabase clients.
DROP POLICY IF EXISTS user_roles_insert_admin ON public.user_roles;
DROP POLICY IF EXISTS user_roles_delete_admin ON public.user_roles;

-- Keep direct Panelist inserts serialized too, including writes outside this RPC.
CREATE OR REPLACE FUNCTION public.enforce_panelist_cap()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  panelist_count INTEGER;
BEGIN
  IF NEW.role = 'Panelist' THEN
    PERFORM pg_advisory_xact_lock(731904221);
    SELECT count(*) INTO panelist_count
    FROM public.user_roles
    WHERE role = 'Panelist';

    IF panelist_count >= 6 THEN
      RAISE EXCEPTION 'Panelist cap reached. Maximum 6 Panelist accounts are allowed platform-wide.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

NOTIFY pgrst, 'reload schema';
