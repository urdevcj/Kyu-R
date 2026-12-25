-- Keep per-user role rows consistent with inherited access.
-- Developer => Researcher + Student; Researcher => Student unless Teacher is held.
-- Teacher remains mutually exclusive with Student and Developer. Legacy
-- Developer + Teacher conflicts are intentionally left for explicit review.

BEGIN;
LOCK TABLE public.user_roles IN SHARE ROW EXCLUSIVE MODE;

INSERT INTO public.user_roles (user_id, role, granted_by)
SELECT d.user_id, 'Researcher', d.granted_by
FROM public.user_roles d
WHERE d.role = 'Developer'
  AND NOT EXISTS (SELECT 1 FROM public.user_roles t WHERE t.user_id = d.user_id AND t.role = 'Teacher')
  AND NOT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = d.user_id AND r.role = 'Researcher')
ON CONFLICT (user_id, role) DO NOTHING;

INSERT INTO public.user_roles (user_id, role, granted_by)
SELECT e.user_id, 'Student', e.granted_by
FROM public.user_roles e
WHERE e.role IN ('Developer', 'Researcher')
  AND NOT EXISTS (SELECT 1 FROM public.user_roles t WHERE t.user_id = e.user_id AND t.role = 'Teacher')
  AND NOT EXISTS (SELECT 1 FROM public.user_roles s WHERE s.user_id = e.user_id AND s.role = 'Student')
ON CONFLICT (user_id, role) DO NOTHING;

CREATE OR REPLACE FUNCTION public.sync_inherited_user_roles()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
BEGIN
  IF NEW.role = 'Developer' THEN
    IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = NEW.user_id AND role = 'Teacher') THEN
      RAISE EXCEPTION 'Developer and Teacher roles cannot coexist.';
    END IF;
    INSERT INTO public.user_roles (user_id, role, granted_by)
    VALUES (NEW.user_id, 'Researcher', NEW.granted_by)
    ON CONFLICT (user_id, role) DO NOTHING;
    INSERT INTO public.user_roles (user_id, role, granted_by)
    VALUES (NEW.user_id, 'Student', NEW.granted_by)
    ON CONFLICT (user_id, role) DO NOTHING;
  ELSIF NEW.role = 'Researcher'
    AND NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = NEW.user_id AND role = 'Teacher') THEN
    INSERT INTO public.user_roles (user_id, role, granted_by)
    VALUES (NEW.user_id, 'Student', NEW.granted_by)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS user_roles_sync_inherited_roles ON public.user_roles;
CREATE TRIGGER user_roles_sync_inherited_roles
AFTER INSERT ON public.user_roles
FOR EACH ROW
WHEN (NEW.role IN ('Developer', 'Researcher'))
EXECUTE FUNCTION public.sync_inherited_user_roles();

REVOKE ALL ON FUNCTION public.sync_inherited_user_roles()
FROM PUBLIC, anon, authenticated;


-- When Teacher is removed from a Researcher account, restore its inherited
-- Student baseline. Skip account-deletion cascades where the user row is gone.
CREATE OR REPLACE FUNCTION public.restore_student_after_teacher_removal()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
BEGIN
  IF OLD.role = 'Teacher'
    AND EXISTS (SELECT 1 FROM public.users WHERE id = OLD.user_id)
    AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = OLD.user_id AND role IN ('Developer', 'Researcher')
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = OLD.user_id AND role = 'Student'
    ) THEN
    INSERT INTO public.user_roles (user_id, role, granted_by)
    VALUES (OLD.user_id, 'Student', OLD.granted_by)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS user_roles_restore_student_after_teacher_removal ON public.user_roles;
CREATE CONSTRAINT TRIGGER user_roles_restore_student_after_teacher_removal
AFTER DELETE ON public.user_roles
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
WHEN (OLD.role = 'Teacher')
EXECUTE FUNCTION public.restore_student_after_teacher_removal();

REVOKE ALL ON FUNCTION public.restore_student_after_teacher_removal()
FROM PUBLIC, anon, authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
