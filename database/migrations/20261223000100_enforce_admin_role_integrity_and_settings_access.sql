BEGIN;

-- Enforce role invariants in the transactional RPC used by every application role mutation.
-- Existing Developer + Teacher accounts are intentionally not rewritten here.
-- Review them before any correction with:
-- SELECT u.id, u.username, u.display_name, array_agg(ur.role ORDER BY ur.role) AS roles
-- FROM public.users u
-- JOIN public.user_roles ur ON ur.user_id = u.id
-- GROUP BY u.id, u.username, u.display_name
-- HAVING bool_or(ur.role = 'Developer') AND bool_or(ur.role = 'Teacher');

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
  v_has_teacher BOOLEAN;
  v_has_developer BOOLEAN;
  v_has_panelist BOOLEAN;
BEGIN
  IF p_user_id IS NULL OR btrim(p_user_id) = ''
     OR p_role IS NULL OR p_role NOT IN ('Developer', 'Researcher', 'Teacher', 'Student', 'Panelist')
     OR p_action IS NULL OR p_action NOT IN ('grant', 'revoke') THEN
    RAISE EXCEPTION 'Invalid role change request.';
  END IF;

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

  IF p_role = 'Panelist' THEN
    PERFORM pg_advisory_xact_lock(731904221);
  END IF;

  IF p_action = 'grant' THEN
    SELECT
      COALESCE(bool_or(role = 'Teacher'), FALSE),
      COALESCE(bool_or(role = 'Developer'), FALSE),
      COALESCE(bool_or(role = 'Panelist'), FALSE)
    INTO v_has_teacher, v_has_developer, v_has_panelist
    FROM public.user_roles
    WHERE user_id = p_user_id;

    IF v_has_teacher AND v_has_developer AND p_role NOT IN ('Developer', 'Teacher') THEN
      RAISE EXCEPTION 'Resolve the Developer and Teacher role conflict before changing other roles.';
    END IF;

    IF EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = p_user_id AND role = p_role
    ) THEN
      RAISE EXCEPTION 'User already holds the % role.', p_role;
    END IF;

    IF p_role = 'Developer' AND v_has_teacher THEN
      RAISE EXCEPTION 'Developer and Teacher roles cannot coexist. Use the atomic role replacement action.';
    END IF;
    IF p_role = 'Teacher' AND v_has_developer THEN
      RAISE EXCEPTION 'Developer and Teacher roles cannot coexist. Use the atomic role replacement action.';
    END IF;

    IF p_role = 'Teacher' THEN
      DELETE FROM public.user_roles WHERE user_id = p_user_id AND role = 'Student';
    ELSIF p_role = 'Student' THEN
      IF v_has_teacher AND v_has_panelist THEN
        RAISE EXCEPTION 'Revoke the Panelist role before replacing Teacher with Student.';
      END IF;
      DELETE FROM public.user_roles WHERE user_id = p_user_id AND role = 'Teacher';
    ELSIF p_role IN ('Researcher', 'Developer') THEN
      IF NOT v_has_teacher THEN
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
      IF NOT v_has_teacher THEN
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

  SELECT
    COALESCE(bool_or(role = 'Teacher'), FALSE),
    COALESCE(bool_or(role = 'Developer'), FALSE),
    COALESCE(bool_or(role = 'Panelist'), FALSE)
  INTO v_has_teacher, v_has_developer, v_has_panelist
  FROM public.user_roles
  WHERE user_id = p_user_id;

  IF v_has_teacher AND v_has_developer AND p_role NOT IN ('Developer', 'Teacher', 'Panelist') THEN
    RAISE EXCEPTION 'Resolve the Developer and Teacher role conflict before changing other roles.';
  END IF;

  IF p_role = 'Teacher' AND v_has_panelist THEN
    RAISE EXCEPTION 'Revoke the Panelist role before removing the Teacher role.';
  END IF;

  IF p_role = 'Researcher' AND v_has_developer THEN
    RAISE EXCEPTION 'Researcher access is inherited from Developer and cannot be removed separately.';
  END IF;

  IF p_role = 'Student' AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id AND role IN ('Researcher', 'Developer')
  ) THEN
    RAISE EXCEPTION 'Student access is inherited from Researcher or Developer and cannot be removed separately.';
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

  SELECT count(*) INTO v_role_count
  FROM public.user_roles ur
  WHERE ur.user_id = p_user_id
    AND NOT (
      (ur.role = 'Researcher' AND v_has_developer)
      OR (
        ur.role = 'Student'
        AND EXISTS (
          SELECT 1 FROM public.user_roles inherited_role
          WHERE inherited_role.user_id = p_user_id
            AND inherited_role.role IN ('Researcher', 'Developer')
        )
      )
    );
  IF v_role_count <= 1 THEN
    RAISE EXCEPTION 'Cannot remove the last assigned role from an account. Use an atomic role replacement.';
  END IF;

  DELETE FROM public.user_roles
  WHERE user_id = p_user_id AND role = p_role;

  IF p_role = 'Developer' AND v_has_teacher THEN
    DELETE FROM public.user_roles
    WHERE user_id = p_user_id AND role = 'Student';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_replace_user_role(
  p_user_id TEXT,
  p_from_role TEXT,
  p_to_role TEXT,
  p_replaced_by TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_role_count INTEGER;
  v_has_teacher BOOLEAN;
  v_has_developer BOOLEAN;
  v_has_panelist BOOLEAN;
BEGIN
  IF p_user_id IS NULL OR btrim(p_user_id) = ''
     OR p_from_role IS NULL OR p_from_role NOT IN ('Developer', 'Researcher', 'Teacher', 'Student')
     OR p_to_role IS NULL OR p_to_role NOT IN ('Developer', 'Researcher', 'Teacher', 'Student')
     OR p_from_role = p_to_role OR p_replaced_by IS NULL OR btrim(p_replaced_by) = '' THEN
    RAISE EXCEPTION 'Invalid role replacement request.';
  END IF;

  PERFORM 1
  FROM public.users
  WHERE id = p_user_id OR id = p_replaced_by
  ORDER BY id
  FOR UPDATE;

  IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = p_user_id) THEN
    RAISE EXCEPTION 'User not found.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_replaced_by AND role = 'Developer'
  ) THEN
    RAISE EXCEPTION 'A current Developer actor is required for administrative role changes.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id AND role = p_from_role
  ) THEN
    RAISE EXCEPTION 'User does not hold the % role.', p_from_role;
  END IF;

  SELECT
    COALESCE(bool_or(role = 'Teacher'), FALSE),
    COALESCE(bool_or(role = 'Developer'), FALSE),
    COALESCE(bool_or(role = 'Panelist'), FALSE)
  INTO v_has_teacher, v_has_developer, v_has_panelist
  FROM public.user_roles
  WHERE user_id = p_user_id;

  IF v_has_teacher AND v_has_developer AND NOT (
    (p_from_role = 'Teacher' AND p_to_role = 'Developer')
    OR (p_from_role = 'Developer' AND p_to_role = 'Teacher')
  ) THEN
    RAISE EXCEPTION 'Resolve the Developer and Teacher role conflict before replacing other roles.';
  END IF;

  IF p_from_role = 'Teacher' AND v_has_panelist THEN
    RAISE EXCEPTION 'Revoke the Panelist role before replacing Teacher.';
  END IF;
  IF p_from_role = 'Researcher' AND v_has_developer THEN
    RAISE EXCEPTION 'Researcher access is inherited from Developer and cannot be replaced separately.';
  END IF;
  IF p_from_role = 'Student' AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id AND role IN ('Researcher', 'Developer')
  ) THEN
    RAISE EXCEPTION 'Student access is inherited from Researcher or Developer and cannot be replaced separately.';
  END IF;

  IF p_from_role = 'Developer' THEN
    PERFORM pg_advisory_xact_lock(hashtext('kyur:developer-role-guard'));
    SELECT count(*) INTO v_role_count
    FROM public.user_roles
    WHERE role = 'Developer';
    IF v_role_count <= 1 THEN
      RAISE EXCEPTION 'Cannot revoke the last Developer role.';
    END IF;
  END IF;

  IF p_to_role = 'Developer' AND v_has_teacher AND p_from_role <> 'Teacher' THEN
    RAISE EXCEPTION 'Replace the Teacher role in the same action before assigning Developer.';
  END IF;
  IF p_to_role = 'Teacher' AND v_has_developer AND p_from_role <> 'Developer' THEN
    RAISE EXCEPTION 'Replace the Developer role in the same action before assigning Teacher.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_user_id AND role = p_to_role
  ) AND NOT (
    (p_from_role = 'Developer' AND p_to_role IN ('Researcher', 'Student'))
    OR (p_from_role = 'Researcher' AND p_to_role = 'Student')
  ) THEN
    RAISE EXCEPTION 'User already holds the % role.', p_to_role;
  END IF;

  DELETE FROM public.user_roles
  WHERE user_id = p_user_id AND role = p_from_role;

  IF p_to_role = 'Teacher' THEN
    IF EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = p_user_id AND role = 'Developer'
    ) THEN
      RAISE EXCEPTION 'Developer and Teacher roles cannot coexist.';
    END IF;
    DELETE FROM public.user_roles WHERE user_id = p_user_id AND role = 'Student';
  ELSIF p_to_role = 'Student' THEN
    IF EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = p_user_id AND role = 'Teacher'
    ) THEN
      RAISE EXCEPTION 'Student and Teacher roles cannot coexist.';
    END IF;
  ELSIF p_to_role IN ('Researcher', 'Developer') THEN
    IF p_to_role = 'Developer' AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = p_user_id AND role = 'Teacher'
    ) THEN
      RAISE EXCEPTION 'Developer and Teacher roles cannot coexist.';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = p_user_id AND role = 'Teacher'
    ) THEN
      INSERT INTO public.user_roles (user_id, role, granted_by)
      VALUES (p_user_id, 'Student', p_replaced_by)
      ON CONFLICT (user_id, role) DO NOTHING;
    END IF;
    IF p_to_role = 'Developer' THEN
      INSERT INTO public.user_roles (user_id, role, granted_by)
      VALUES (p_user_id, 'Researcher', p_replaced_by)
      ON CONFLICT (user_id, role) DO NOTHING;
    END IF;
  END IF;

  INSERT INTO public.user_roles (user_id, role, granted_by)
  VALUES (p_user_id, p_to_role, p_replaced_by)
  ON CONFLICT (user_id, role) DO NOTHING;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_change_user_role(TEXT, TEXT, TEXT, TEXT)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_change_user_role(TEXT, TEXT, TEXT, TEXT)
TO service_role;

REVOKE ALL ON FUNCTION public.admin_replace_user_role(TEXT, TEXT, TEXT, TEXT)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_replace_user_role(TEXT, TEXT, TEXT, TEXT)
TO service_role;

CREATE OR REPLACE FUNCTION public.enforce_admin_role_exclusions()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  PERFORM 1 FROM public.users WHERE id = NEW.user_id FOR UPDATE;

  IF NEW.role = 'Student' AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = NEW.user_id AND role = 'Teacher'
  ) THEN
    RAISE EXCEPTION 'Student and Teacher roles cannot coexist.';
  END IF;

  IF NEW.role = 'Teacher' AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = NEW.user_id AND role IN ('Student', 'Developer')
  ) THEN
    RAISE EXCEPTION 'Teacher cannot be combined with Student or Developer.';
  END IF;

  IF NEW.role = 'Developer' AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = NEW.user_id AND role = 'Teacher'
  ) THEN
    RAISE EXCEPTION 'Developer and Teacher roles cannot coexist.';
  END IF;

  IF NEW.role = 'Panelist' AND NOT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = NEW.user_id AND role = 'Teacher'
  ) THEN
    RAISE EXCEPTION 'Panelist can only be assigned to accounts that hold the Teacher role.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS user_roles_admin_role_exclusions ON public.user_roles;
CREATE TRIGGER user_roles_admin_role_exclusions
BEFORE INSERT ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.enforce_admin_role_exclusions();

NOTIFY pgrst, 'reload schema';

COMMIT;
