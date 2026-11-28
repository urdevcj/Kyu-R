# Kyu-R `/api/users/me` profile-not-found repair

## Root cause
Firebase Authentication successfully verifies the request, but the matching Firebase UID has no row in the Supabase `public.users` table. The previous `GET /api/users/me` handler treated that as a permanent 404. The Google sign-in client flow also authenticates with Firebase without calling the separate `/auth/register` endpoint, so a Firebase-only account could reach the app without a Kyu-R database profile.

## Repair
- Added `ensureUserProfile()` to the backend auth service.
- When an authenticated Firebase account has no matching `users.id`, the backend creates a profile using the verified Firebase UID, email, display name, and photo URL.
- It generates a deterministic available username based on the email local-part and Firebase UID. Existing usernames are checked before insertion.
- Existing email records owned by a different UID are not overwritten or duplicated; the API returns HTTP 409 for manual account-link resolution.
- The default `Student` role is assigned when the account has no roles.
- `GET /api/users/me`, `GET /api/users/me/roles`, and `GET /api/auth/me` now use this profile-repair path.
- Concurrent first requests are handled by re-reading the user row after a unique-key conflict.

## Deployment
1. Deploy the updated `server` directory to Render.
2. Verify Render's `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` point to the same Supabase project used by Kyu-R. Never expose the service-role key in the browser or share it in chat.
3. Ensure the backend service role has INSERT/SELECT privileges on `public.users` and `public.user_roles`. The previously supplied Supabase permissions migration grants service-role access to all public tables; run it if it has not already been applied.
4. Sign out and sign back in, then test `/api/users/me` through the app with a valid Firebase session.

## Important
This patch does not change existing accounts' IDs, merge duplicate accounts, or overwrite a profile belonging to a different Firebase UID. If the email is already attached to another row, it returns 409 rather than risking account data corruption.

## Validation
All server JavaScript files were checked with `node --check`. No live Supabase or Render integration test was possible in this environment.
