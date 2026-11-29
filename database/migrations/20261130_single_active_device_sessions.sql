-- Enforce one active Kyu-R browser/device session per Firebase account.
CREATE TABLE IF NOT EXISTS public.active_device_sessions (
  user_id TEXT PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  device_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.device_session_login_requests (
  id UUID PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  requesting_device_id TEXT NOT NULL,
  active_device_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'denied', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS device_session_one_pending_request_per_user
  ON public.device_session_login_requests (user_id)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS device_session_requests_user_created_idx
  ON public.device_session_login_requests (user_id, created_at DESC);

ALTER TABLE public.active_device_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_session_login_requests ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.active_device_sessions FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.device_session_login_requests FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.active_device_sessions TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.device_session_login_requests TO service_role;

CREATE OR REPLACE FUNCTION public.claim_device_session(
  p_user_id TEXT,
  p_device_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_device_id TEXT;
BEGIN
  PERFORM 1 FROM public.users WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'USER_NOT_FOUND';
  END IF;

  SELECT device_id INTO current_device_id
  FROM public.active_device_sessions
  WHERE user_id = p_user_id
  FOR UPDATE;

  IF current_device_id IS NULL THEN
    INSERT INTO public.active_device_sessions (user_id, device_id)
    VALUES (p_user_id, p_device_id);
    RETURN jsonb_build_object('status', 'granted');
  END IF;

  IF current_device_id = p_device_id THEN
    UPDATE public.active_device_sessions
    SET last_seen_at = NOW()
    WHERE user_id = p_user_id;
    RETURN jsonb_build_object('status', 'granted');
  END IF;

  RETURN jsonb_build_object('status', 'conflict', 'active_device_id', current_device_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.respond_device_session_request(
  p_user_id TEXT,
  p_active_device_id TEXT,
  p_request_id UUID,
  p_approve BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  login_request public.device_session_login_requests%ROWTYPE;
  current_device_id TEXT;
BEGIN
  PERFORM 1 FROM public.users WHERE id = p_user_id FOR UPDATE;

  SELECT * INTO login_request
  FROM public.device_session_login_requests
  WHERE id = p_request_id AND user_id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('status', 'not_found');
  END IF;

  IF login_request.status <> 'pending' THEN
    RETURN jsonb_build_object('status', login_request.status);
  END IF;

  IF login_request.expires_at <= NOW() THEN
    UPDATE public.device_session_login_requests
    SET status = 'expired'
    WHERE id = p_request_id;
    RETURN jsonb_build_object('status', 'expired');
  END IF;

  SELECT device_id INTO current_device_id
  FROM public.active_device_sessions
  WHERE user_id = p_user_id
  FOR UPDATE;

  IF current_device_id IS DISTINCT FROM p_active_device_id
     OR login_request.active_device_id IS DISTINCT FROM p_active_device_id THEN
    UPDATE public.device_session_login_requests
    SET status = 'expired'
    WHERE id = p_request_id;
    RETURN jsonb_build_object('status', 'expired');
  END IF;

  IF p_approve THEN
    UPDATE public.active_device_sessions
    SET device_id = login_request.requesting_device_id,
        last_seen_at = NOW()
    WHERE user_id = p_user_id;

    UPDATE public.device_session_login_requests
    SET status = 'approved'
    WHERE id = p_request_id;
    RETURN jsonb_build_object(
      'status', 'approved',
      'requesting_device_id', login_request.requesting_device_id
    );
  END IF;

  UPDATE public.device_session_login_requests
  SET status = 'denied'
  WHERE id = p_request_id;

  RETURN jsonb_build_object('status', 'denied');
END;
$$;

CREATE OR REPLACE FUNCTION public.is_device_session_active(
  p_user_id TEXT,
  p_device_id TEXT
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.active_device_sessions
    WHERE user_id = p_user_id AND device_id = p_device_id
  );
$$;

REVOKE ALL ON FUNCTION public.claim_device_session(TEXT, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.respond_device_session_request(TEXT, TEXT, UUID, BOOLEAN) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_device_session_active(TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_device_session(TEXT, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.respond_device_session_request(TEXT, TEXT, UUID, BOOLEAN) TO service_role;
GRANT EXECUTE ON FUNCTION public.is_device_session_active(TEXT, TEXT) TO service_role;


CREATE OR REPLACE FUNCTION public.release_device_session(
  p_user_id TEXT,
  p_device_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $
DECLARE
  pending_request public.device_session_login_requests%ROWTYPE;
  current_device_id TEXT;
BEGIN
  PERFORM 1 FROM public.users WHERE id = p_user_id FOR UPDATE;

  SELECT device_id INTO current_device_id
  FROM public.active_device_sessions
  WHERE user_id = p_user_id
  FOR UPDATE;

  IF current_device_id IS DISTINCT FROM p_device_id THEN
    RETURN jsonb_build_object('status', 'not_owner');
  END IF;

  SELECT * INTO pending_request
  FROM public.device_session_login_requests
  WHERE user_id = p_user_id
    AND active_device_id = p_device_id
    AND status = 'pending'
    AND expires_at > NOW()
  ORDER BY created_at DESC
  LIMIT 1
  FOR UPDATE;

  IF FOUND THEN
    UPDATE public.active_device_sessions
    SET device_id = pending_request.requesting_device_id,
        last_seen_at = NOW()
    WHERE user_id = p_user_id;

    UPDATE public.device_session_login_requests
    SET status = 'approved'
    WHERE id = pending_request.id;

    RETURN jsonb_build_object(
      'status', 'transferred',
      'requesting_device_id', pending_request.requesting_device_id
    );
  END IF;

  UPDATE public.device_session_login_requests
  SET status = 'expired'
  WHERE user_id = p_user_id
    AND active_device_id = p_device_id
    AND status = 'pending';

  DELETE FROM public.active_device_sessions
  WHERE user_id = p_user_id AND device_id = p_device_id;

  RETURN jsonb_build_object('status', 'released');
END;
$;

REVOKE ALL ON FUNCTION public.release_device_session(TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_device_session(TEXT, TEXT) TO service_role;

NOTIFY pgrst, 'reload schema';
