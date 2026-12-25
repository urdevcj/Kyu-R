-- Convert user_roles to one row per user with a PostgreSQL text[] role set.
-- granted_at/granted_by become account-level last-change metadata; per-role audit
-- history is not represented by this compact one-row storage model.
-- Existing role names and access are preserved; inherited access is normalized.
-- Run after 20261225000100_enforce_inherited_user_roles.sql.

BEGIN;
LOCK TABLE public.user_roles IN ACCESS EXCLUSIVE MODE;

-- Remove row-per-role triggers before converting the column.
DROP TRIGGER IF EXISTS user_roles_exclusion_check ON public.user_roles;
DROP TRIGGER IF EXISTS user_roles_panelist_cap ON public.user_roles;
DROP TRIGGER IF EXISTS user_roles_panelist_requires_teacher ON public.user_roles;
DROP TRIGGER IF EXISTS user_roles_sync_inherited_roles ON public.user_roles;
DROP TRIGGER IF EXISTS user_roles_restore_student_after_teacher_removal ON public.user_roles;

DROP FUNCTION IF EXISTS public.enforce_student_teacher_exclusion();
DROP FUNCTION IF EXISTS public.enforce_panelist_cap();
DROP FUNCTION IF EXISTS public.enforce_panelist_requires_teacher();
DROP FUNCTION IF EXISTS public.sync_inherited_user_roles();
DROP FUNCTION IF EXISTS public.restore_student_after_teacher_removal();

ALTER TABLE public.user_roles DROP CONSTRAINT IF EXISTS user_roles_pkey;
ALTER TABLE public.user_roles DROP CONSTRAINT IF EXISTS user_roles_role_fkey;
ALTER TABLE public.user_roles DROP CONSTRAINT IF EXISTS role_is_known;

ALTER TABLE public.user_roles
  ALTER COLUMN role TYPE text[] USING ARRAY[role]::text[];

-- Collapse the old per-role rows into exactly one row per user.
WITH normalized AS (
  SELECT
    user_id,
    array_agg(DISTINCT expanded.role_value ORDER BY expanded.role_value) AS role_set,
    max(granted_at) AS latest_granted_at,
    (array_agg(granted_by ORDER BY granted_at DESC))[1] AS latest_granted_by
  FROM public.user_roles
  CROSS JOIN LATERAL unnest(role) AS expanded(role_value)
  GROUP BY user_id
)
UPDATE public.user_roles target
SET role = normalized.role_set,
    granted_at = normalized.latest_granted_at,
    granted_by = normalized.latest_granted_by
FROM normalized
WHERE target.user_id = normalized.user_id
  AND target.ctid = (
    SELECT source.ctid
    FROM public.user_roles source
    WHERE source.user_id = target.user_id
    ORDER BY source.ctid
    LIMIT 1
  );

DELETE FROM public.user_roles a
WHERE a.ctid <> (
  SELECT keep_row.ctid
  FROM public.user_roles keep_row
  WHERE keep_row.user_id = a.user_id
  ORDER BY keep_row.ctid
  LIMIT 1
);

ALTER TABLE public.user_roles
  ADD CONSTRAINT user_roles_pkey PRIMARY KEY (user_id),
  ADD CONSTRAINT role_is_known CHECK (
    cardinality(role) > 0
    AND role <@ ARRAY['Developer', 'Researcher', 'Teacher', 'Student', 'Panelist']::text[]
  );

CREATE OR REPLACE FUNCTION public.normalize_and_validate_user_role_set()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_role text;
  v_roles text[] := ARRAY[]::text[];
BEGIN
  IF NEW.role IS NULL OR cardinality(NEW.role) = 0 THEN
    RAISE EXCEPTION 'Every account must have at least one role.';
  END IF;

  FOREACH v_role IN ARRAY NEW.role LOOP
    IF v_role IS NULL OR v_role NOT IN ('Developer', 'Researcher', 'Teacher', 'Student', 'Panelist') THEN
      RAISE EXCEPTION 'Unknown role: %.', v_role;
    END IF;
    IF NOT (v_role = ANY(v_roles)) THEN
      v_roles := array_append(v_roles, v_role);
    END IF;
  END LOOP;

  IF 'Developer' = ANY(v_roles) THEN
    IF 'Teacher' = ANY(v_roles) THEN
      RAISE EXCEPTION 'Developer and Teacher roles cannot coexist.';
    END IF;
    v_roles := array_append(v_roles, 'Researcher');
    v_roles := array_append(v_roles, 'Student');
  ELSIF 'Researcher' = ANY(v_roles) AND NOT ('Teacher' = ANY(v_roles)) THEN
    v_roles := array_append(v_roles, 'Student');
  END IF;

  IF 'Teacher' = ANY(v_roles) AND 'Student' = ANY(v_roles) THEN
    RAISE EXCEPTION 'Teacher and Student roles cannot coexist.';
  END IF;
  IF 'Panelist' = ANY(v_roles) AND NOT ('Teacher' = ANY(v_roles)) THEN
    RAISE EXCEPTION 'Panelist can only be assigned to an account that holds Teacher.';
  END IF;

  SELECT array_agg(DISTINCT item ORDER BY item)
  INTO NEW.role
  FROM unnest(v_roles) AS expanded(item);

  IF 'Panelist' = ANY(NEW.role) THEN
    IF TG_OP = 'INSERT' THEN
      PERFORM pg_advisory_xact_lock(731904221);
      IF (SELECT count(*) FROM public.user_roles WHERE 'Panelist' = ANY(role)) >= 6 THEN
        RAISE EXCEPTION 'Panelist cap reached. Maximum 6 Panelist accounts are allowed platform-wide.';
      END IF;
    ELSIF NOT ('Panelist' = ANY(OLD.role)) THEN
      PERFORM pg_advisory_xact_lock(731904221);
      IF (SELECT count(*) FROM public.user_roles WHERE 'Panelist' = ANY(role)) >= 6 THEN
        RAISE EXCEPTION 'Panelist cap reached. Maximum 6 Panelist accounts are allowed platform-wide.';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER user_roles_validate_role_set
BEFORE INSERT OR UPDATE OF role ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.normalize_and_validate_user_role_set();

REVOKE ALL ON FUNCTION public.normalize_and_validate_user_role_set()
FROM PUBLIC, anon, authenticated;

CREATE INDEX IF NOT EXISTS user_roles_role_gin_idx
  ON public.user_roles USING GIN (role);

-- All role mutations are serialized per target account and use the authenticated
-- user_id resolved by the API, never a client-supplied role list.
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
  v_roles text[];
  v_count integer;
BEGIN
  IF p_user_id IS NULL OR btrim(p_user_id) = ''
     OR p_role IS NULL OR p_action IS NULL
     OR p_role NOT IN ('Developer', 'Researcher', 'Teacher', 'Student', 'Panelist')
     OR p_action NOT IN ('grant', 'revoke') THEN
    RAISE EXCEPTION 'Invalid role change request.';
  END IF;

  PERFORM 1 FROM public.users WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'User not found.'; END IF;

  IF p_granted_by IS NULL THEN
    IF NOT (p_action = 'grant' AND p_role = 'Student') THEN
      RAISE EXCEPTION 'A current Developer actor is required for administrative role changes.';
    END IF;
  ELSE
    PERFORM 1 FROM public.users WHERE id = p_granted_by FOR UPDATE;
    IF NOT EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = p_granted_by AND 'Developer' = ANY(role)
    ) THEN
      RAISE EXCEPTION 'A current Developer actor is required for administrative role changes.';
    END IF;
  END IF;

  SELECT role INTO v_roles FROM public.user_roles WHERE user_id = p_user_id FOR UPDATE;
  IF v_roles IS NULL THEN
    IF p_action <> 'grant' OR p_role <> 'Student' THEN
      RAISE EXCEPTION 'User has no role record.';
    END IF;
    v_roles := ARRAY[]::text[];
  END IF;

  IF p_action = 'grant' THEN
    IF p_role = ANY(v_roles) THEN RAISE EXCEPTION 'User already holds the % role.', p_role; END IF;
    IF p_role = 'Developer' AND 'Teacher' = ANY(v_roles) THEN
      RAISE EXCEPTION 'Developer and Teacher roles cannot coexist. Use atomic role replacement.';
    END IF;
    IF p_role = 'Teacher' AND 'Developer' = ANY(v_roles) THEN
      RAISE EXCEPTION 'Developer and Teacher roles cannot coexist. Use atomic role replacement.';
    END IF;
    IF p_role = 'Panelist' THEN
      IF NOT ('Teacher' = ANY(v_roles)) THEN
        RAISE EXCEPTION 'Panelist can only be assigned to accounts that hold Teacher.';
      END IF;
      PERFORM pg_advisory_xact_lock(731904221);
      SELECT count(*) INTO v_count FROM public.user_roles WHERE 'Panelist' = ANY(role);
      IF v_count >= 6 THEN RAISE EXCEPTION 'The Panelist cap has been reached. Maximum 6 Panelist accounts are allowed.'; END IF;
    END IF;
    IF p_role = 'Teacher' THEN
      v_roles := array_remove(v_roles, 'Student');
    ELSIF p_role = 'Student' AND 'Teacher' = ANY(v_roles) THEN
      IF 'Panelist' = ANY(v_roles) THEN RAISE EXCEPTION 'Revoke Panelist before replacing Teacher with Student.'; END IF;
      v_roles := array_remove(v_roles, 'Teacher');
    END IF;
    v_roles := array_append(v_roles, p_role);
  ELSE
    IF NOT (p_role = ANY(v_roles)) THEN RAISE EXCEPTION 'User does not hold the % role.', p_role; END IF;
    IF p_role = 'Teacher' AND 'Panelist' = ANY(v_roles) THEN
      RAISE EXCEPTION 'Revoke the Panelist role before removing Teacher.';
    END IF;
    IF p_role = 'Researcher' AND 'Developer' = ANY(v_roles) THEN
      RAISE EXCEPTION 'Researcher access is inherited from Developer and cannot be removed separately.';
    END IF;
    IF p_role = 'Student' AND ('Researcher' = ANY(v_roles) OR 'Developer' = ANY(v_roles)) THEN
      RAISE EXCEPTION 'Student access is inherited from Researcher or Developer and cannot be removed separately.';
    END IF;
    IF p_role = 'Developer' THEN
      PERFORM pg_advisory_xact_lock(hashtext('kyur:developer-role-guard'));
      SELECT count(*) INTO v_count FROM public.user_roles WHERE 'Developer' = ANY(role);
      IF v_count <= 1 THEN RAISE EXCEPTION 'Cannot revoke the last Developer role.'; END IF;
    END IF;
    v_roles := array_remove(v_roles, p_role);
    IF p_role = 'Researcher' AND NOT ('Developer' = ANY(v_roles)) THEN
      v_roles := array_remove(v_roles, 'Student');
    END IF;
  END IF;

  IF cardinality(v_roles) = 0 THEN
    RAISE EXCEPTION 'Cannot remove the last role from an account.';
  END IF;

  INSERT INTO public.user_roles (user_id, role, granted_at, granted_by)
  VALUES (p_user_id, v_roles, now(), p_granted_by)
  ON CONFLICT (user_id) DO UPDATE
    SET role = EXCLUDED.role, granted_at = EXCLUDED.granted_at, granted_by = EXCLUDED.granted_by;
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
  v_roles text[];
  v_count integer;
BEGIN
  IF p_user_id IS NULL OR btrim(p_user_id) = ''
     OR p_from_role IS NULL OR p_to_role IS NULL
     OR p_from_role NOT IN ('Developer', 'Researcher', 'Teacher', 'Student')
     OR p_to_role NOT IN ('Developer', 'Researcher', 'Teacher', 'Student')
     OR p_from_role = p_to_role OR p_replaced_by IS NULL OR btrim(p_replaced_by) = '' THEN
    RAISE EXCEPTION 'Invalid role replacement request.';
  END IF;

  PERFORM 1 FROM public.users WHERE id IN (p_user_id, p_replaced_by) ORDER BY id FOR UPDATE;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_replaced_by AND 'Developer' = ANY(role)) THEN
    RAISE EXCEPTION 'A current Developer actor is required for administrative role changes.';
  END IF;
  SELECT role INTO v_roles FROM public.user_roles WHERE user_id = p_user_id FOR UPDATE;
  IF v_roles IS NULL OR NOT (p_from_role = ANY(v_roles)) THEN
    RAISE EXCEPTION 'User does not hold the % role.', p_from_role;
  END IF;
  IF p_from_role = 'Researcher' AND 'Developer' = ANY(v_roles) THEN
    RAISE EXCEPTION 'Researcher access is inherited from Developer and cannot be replaced separately.';
  END IF;
  IF p_from_role = 'Student' AND ('Researcher' = ANY(v_roles) OR 'Developer' = ANY(v_roles)) THEN
    RAISE EXCEPTION 'Student access is inherited and cannot be replaced separately.';
  END IF;
  IF p_from_role = 'Teacher' AND 'Panelist' = ANY(v_roles) THEN
    RAISE EXCEPTION 'Revoke Panelist before replacing Teacher.';
  END IF;
  IF p_from_role = 'Developer' THEN
    PERFORM pg_advisory_xact_lock(hashtext('kyur:developer-role-guard'));
    SELECT count(*) INTO v_count FROM public.user_roles WHERE 'Developer' = ANY(role);
    IF v_count <= 1 THEN RAISE EXCEPTION 'Cannot revoke the last Developer role.'; END IF;
    v_roles := array_remove(v_roles, 'Developer');
    v_roles := array_remove(v_roles, 'Researcher');
    v_roles := array_remove(v_roles, 'Student');
  ELSE
    v_roles := array_remove(v_roles, p_from_role);
  END IF;
  IF p_to_role = 'Developer' AND 'Teacher' = ANY(v_roles) THEN
    RAISE EXCEPTION 'Developer and Teacher roles cannot coexist.';
  END IF;
  IF p_to_role = 'Teacher' AND 'Developer' = ANY(v_roles) THEN
    RAISE EXCEPTION 'Developer and Teacher roles cannot coexist.';
  END IF;
  IF p_to_role = 'Teacher' THEN v_roles := array_remove(v_roles, 'Student'); END IF;
  v_roles := array_append(v_roles, p_to_role);

  INSERT INTO public.user_roles (user_id, role, granted_at, granted_by)
  VALUES (p_user_id, v_roles, now(), p_replaced_by)
  ON CONFLICT (user_id) DO UPDATE
    SET role = EXCLUDED.role, granted_at = EXCLUDED.granted_at, granted_by = EXCLUDED.granted_by;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_change_user_role(TEXT, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_change_user_role(TEXT, TEXT, TEXT, TEXT) TO service_role;
REVOKE ALL ON FUNCTION public.admin_replace_user_role(TEXT, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_replace_user_role(TEXT, TEXT, TEXT, TEXT) TO service_role;

-- Keep the account-deletion guard compatible with the new array column.
CREATE OR REPLACE FUNCTION public.anonymize_deleted_user(p_user_id TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_quiz_id UUID;
  v_successor_id TEXT;
BEGIN
  IF p_user_id IS NULL OR btrim(p_user_id) = '' THEN RAISE EXCEPTION 'User ID is required.'; END IF;
  PERFORM 1 FROM public.users WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'User not found.'; END IF;
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_user_id AND 'Developer' = ANY(role)) THEN
    RAISE EXCEPTION 'Remove the Developer role before deleting this account.';
  END IF;

  FOR v_quiz_id IN
    SELECT id FROM public.quizzes WHERE owner_id = p_user_id ORDER BY id FOR UPDATE
  LOOP
    v_successor_id := NULL;
    SELECT qc.user_id INTO v_successor_id
    FROM public.quiz_collaborators qc
    JOIN public.users u ON u.id = qc.user_id
    LEFT JOIN LATERAL (
      SELECT count(*)::BIGINT AS authored_count FROM public.questions q
      WHERE q.quiz_id = qc.quiz_id AND q.created_by = qc.user_id
    ) contribution ON TRUE
    WHERE qc.quiz_id = v_quiz_id AND qc.user_id <> p_user_id
      AND split_part(u.email, '@', 2) <> 'deleted.invalid'
    ORDER BY COALESCE(contribution.authored_count, 0) DESC, qc.joined_at ASC, qc.user_id ASC
    LIMIT 1;
    IF v_successor_id IS NOT NULL THEN
      DELETE FROM public.quiz_collaborators WHERE quiz_id = v_quiz_id AND user_id = v_successor_id;
      UPDATE public.quizzes SET owner_id = v_successor_id WHERE id = v_quiz_id;
      UPDATE public.quiz_collaborators SET invited_by = v_successor_id
      WHERE quiz_id = v_quiz_id AND invited_by = p_user_id;
    END IF;
  END LOOP;

  DELETE FROM public.quiz_collaborators WHERE user_id = p_user_id;
  DELETE FROM public.testing_allowlist WHERE user_id = p_user_id;
  DELETE FROM public.announcement_hearts WHERE user_id = p_user_id;
  DELETE FROM public.performance_record_events WHERE user_id = p_user_id;
  DELETE FROM public.performance_records WHERE user_id = p_user_id;

  UPDATE public.users SET
    email = 'deleted_' || md5(p_user_id) || '@deleted.invalid',
    username = 'del_' || substr(md5(p_user_id), 1, 26),
    display_name = 'Deleted Account', avatar_url = NULL, bio = NULL
  WHERE id = p_user_id;
  DELETE FROM public.user_roles WHERE user_id = p_user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.anonymize_deleted_user(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.anonymize_deleted_user(TEXT) TO service_role;

-- Refresh RLS policies and notification audience fan-out for array membership.
DROP POLICY IF EXISTS "admin_settings_select_admin" ON public.admin_settings;
CREATE POLICY "admin_settings_select_admin" ON public.admin_settings
FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid()::text AND role && ARRAY['Developer', 'Researcher']::text[])
);

DROP POLICY IF EXISTS "testing_allowlist_select_admin" ON public.testing_allowlist;
CREATE POLICY "testing_allowlist_select_admin" ON public.testing_allowlist
FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid()::text AND 'Developer' = ANY(role))
);

DROP POLICY IF EXISTS "performance_records_select_admin" ON public.performance_records;
CREATE POLICY "performance_records_select_admin" ON public.performance_records
FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid()::text AND role && ARRAY['Developer', 'Researcher']::text[])
);

DROP POLICY IF EXISTS "reports_select_admin" ON public.reports;
CREATE POLICY "reports_select_admin" ON public.reports
FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid()::text AND role && ARRAY['Developer', 'Researcher']::text[])
);

CREATE OR REPLACE FUNCTION public.notify_announcement_published()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'published'
     AND NEW.published_at IS NOT NULL
     AND NEW.published_at <= now()
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'published') THEN
    INSERT INTO public.notifications (recipient_user_id, actor_user_id, type, announcement_id, message)
    SELECT ur.user_id, NEW.updated_by, 'announcement', NEW.id, NEW.title
    FROM public.user_roles ur
    WHERE (NEW.audience = 'all' AND ur.role && ARRAY['Student', 'Teacher', 'Developer', 'Researcher']::text[])
       OR (NEW.audience = 'students' AND ur.role && ARRAY['Student', 'Developer', 'Researcher']::text[])
       OR (NEW.audience = 'teachers' AND ur.role && ARRAY['Teacher', 'Developer', 'Researcher']::text[])
    ON CONFLICT (recipient_user_id, announcement_id)
      WHERE type = 'announcement' AND announcement_id IS NOT NULL DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.notify_announcement_published() FROM PUBLIC, anon, authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
