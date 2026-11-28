-- Merge partial room-cap updates under a row lock to prevent lost updates.
CREATE OR REPLACE FUNCTION public.update_room_caps(
  p_caps JSONB,
  p_updated_by TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_current JSONB;
  v_updated JSONB;
  v_updated_at TIMESTAMPTZ;
BEGIN
  IF p_caps IS NULL OR jsonb_typeof(p_caps) <> 'object'
     OR p_caps = '{}'::JSONB
     OR EXISTS (
       SELECT 1
       FROM jsonb_object_keys(p_caps) AS keys(setting_key)
       WHERE setting_key NOT IN ('student', 'teacher')
     ) THEN
    RAISE EXCEPTION 'Invalid room-cap update.';
  END IF;

  IF (p_caps ? 'student') AND (
    jsonb_typeof(p_caps->'student') <> 'number'
    OR (p_caps->>'student')::NUMERIC <> trunc((p_caps->>'student')::NUMERIC)
    OR (p_caps->>'student')::INTEGER NOT BETWEEN 1 AND 50
  ) THEN
    RAISE EXCEPTION 'Student room cap must be an integer between 1 and 50.';
  END IF;

  IF (p_caps ? 'teacher') AND (
    jsonb_typeof(p_caps->'teacher') <> 'number'
    OR (p_caps->>'teacher')::NUMERIC <> trunc((p_caps->>'teacher')::NUMERIC)
    OR (p_caps->>'teacher')::INTEGER NOT BETWEEN 1 AND 50
  ) THEN
    RAISE EXCEPTION 'Teacher room cap must be an integer between 1 and 50.';
  END IF;

  SELECT value INTO v_current
  FROM public.admin_settings
  WHERE key = 'room_caps'
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Room-cap settings are missing.';
  END IF;

  v_updated := v_current || p_caps;

  UPDATE public.admin_settings
  SET value = v_updated, updated_by = p_updated_by
  WHERE key = 'room_caps'
  RETURNING updated_at INTO v_updated_at;

  RETURN jsonb_build_object(
    'key', 'room_caps',
    'value', v_updated,
    'updated_by', p_updated_by,
    'updated_at', v_updated_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.update_room_caps(JSONB, TEXT)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_room_caps(JSONB, TEXT)
TO service_role;

NOTIFY pgrst, 'reload schema';
