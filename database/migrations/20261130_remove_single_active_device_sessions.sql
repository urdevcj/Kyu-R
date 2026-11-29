-- Remove the single-active-device sign-in enforcement.
-- Existing Firebase authentication and authenticated API/socket access remain unchanged.

DROP FUNCTION IF EXISTS public.release_device_session(TEXT, TEXT);
DROP FUNCTION IF EXISTS public.is_device_session_active(TEXT, TEXT);
DROP FUNCTION IF EXISTS public.respond_device_session_request(TEXT, TEXT, UUID, BOOLEAN);
DROP FUNCTION IF EXISTS public.claim_device_session(TEXT, TEXT);

DROP TABLE IF EXISTS public.device_session_login_requests;
DROP TABLE IF EXISTS public.active_device_sessions;

NOTIFY pgrst, 'reload schema';
