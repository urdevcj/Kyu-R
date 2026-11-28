# Kyu-R source repair notes

This package is based on the source ZIP supplied in the conversation and the browser-console errors uploaded on 2026-11-28.

## Frontend repairs

- Fixed the Profile page's component prop contracts: `ProfileHeader` now receives `user`, `ProfileStats` receives `stats`, and `QuizHistoryList` receives `sessions`.
- Made `ProfileHeader` null-safe and compatible with the backend's `createdAt` field.
- Fixed Account Settings to pass the loaded profile as `user`, avoid rendering the form before the profile is loaded, and update username through the dedicated `/users/me/username` endpoint rather than sending an unsupported `username` field to `/users/me`.
- Removed replacement of the Firebase Auth user object with the backend profile object.
- Split profile/history/saved-quiz loading states so parallel profile and history requests do not prematurely clear the loading state.
- Aligned the Admin Settings page and its Room Caps, Scheduled Access, and Final Defense components. Removed duplicate settings PATCH calls and mapped the UI's room-cap fields to the backend's database/API field names.
- Fixed scheduled-access UI data shape (`enabled`, `scope`, `startTime`, `endTime`) and Philippine-time window checking.
- Fixed Subjects page/component props and normalized `is_active` to `isActive`; added the activate endpoint helper using the existing PATCH route.
- Fixed Panelist and Testing Allowlist screens to load their data and handle the backend's `204 No Content` mutation responses.
- Fixed the Research Dashboard to use a real research-summary API rather than importing nonexistent client service functions.
- Updated user search to search display names and usernames and include the user's roles for the role-management UI.
- Verified that all local relative/alias imports in client and server source resolve and that imported named exports are present (static source check).

## Backend repairs

- Removed PostgREST's dependency on the missing `quizzes -> quiz_languages -> languages` embedded relationship for quiz detail, published quiz, owner quiz, and saved quiz queries. Language tags are now loaded with separate table queries and attached to quiz records.
- Made scheduled-access configuration GET read-only and public because the signed-in dashboard needs this non-sensitive setting to display the access window. PATCH remains Developer-only and validated.
- Normalized scheduled-access values before storing them (`start_time` and `end_time`) so the server-side room guard reads the same shape as the settings API.
- Added Researcher/Developer-only endpoints for aggregate research data and individual participant performance.
- Added search role data for users returned by the existing user-search endpoint.
- Retained `game_results` as the results table; no backend source query should reference a `results` table.

## Database migration

`database/migrations/repair_service_role_permissions.sql` grants the backend's `service_role` access to the public schema's existing tables/sequences and repairs the quiz-language foreign-key metadata if missing. Review and run it in the Supabase SQL Editor using an owner/admin connection. It is not executed by this package.

The backend must use the actual Supabase `service_role` secret in `SUPABASE_SERVICE_ROLE_KEY`. Do not expose it in Vercel/client environment variables and do not share it in chat.

## Validation and limitations

- All backend JavaScript files passed `node --check`.
- A static local-import/export check reported zero unresolved local imports or missing named exports.
- ZIP integrity is checked after packaging.
- A Next.js production build was not run because the supplied client folder has no installed dependencies or client lockfile in this runtime. Install dependencies in `client` and run `npm run build` before deploying.
- No live Supabase, Firebase, Render, or Vercel service was accessed or modified. The uploaded browser logs are evidence of the reported runtime failures, not proof that the live deployment has received these source changes.
