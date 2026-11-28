# Kyu-R source audit and patch notes

## Applied in this patch

1. Performance trend query now includes results by `finished_at` as well as `created_at`, so the trend window is based on completion timestamps where present while retaining a fallback for legacy rows.
2. Saved-quiz results now request the related `game_sessions` count and populate `playCount` from the database instead of hard-coding every quiz to zero.

## Confirmed in the supplied source (already present; retained)

- Performance endpoints and hooks unwrap their `{ performance }`, `{ subjects }`, `{ trend }`, `{ topics }`, and `{ insights }` response envelopes.
- Reports use `/api/reports`, the backend's `/status` update route, and the `targetType`/`quizId` payload. Optional details are combined into the persisted `reason` because the supplied `reports` schema has no `details` column.
- Collaboration hooks unwrap `{ collaborators }` and `{ collaborator }` responses.
- Version history consistently uses the version UUID (`quiz_versions.id`) rather than the numeric version number.
- Profile history and saved-quiz endpoints/repository implementations exist in this supplied version.
- Question updates normalize database `is_correct` into API `isCorrect` before validation.
- The supplied corrective SQL migration includes the `service_role` RPC grant and changes affected `timestamptz` defaults/triggers to `now()`.

## Validation performed

- ZIP integrity checked before extraction.
- Node syntax check passed for all 111 backend source JavaScript files.

## Important limitations / deployment steps

- This patch has not been connected to or executed against your live Supabase project, Firebase project, Render service, or Vercel deployment. The SQL migration is included for review and manual execution in Supabase SQL Editor.
- A server syntax check is not a substitute for a Next.js production build. The client dependencies were not included in the upload, so a frontend production build was not run here.
- The service-role Supabase key bypasses RLS. Keep it only on the backend and ensure every privileged route has server-side authentication/authorization. Never expose it in `client` environment variables.
- Supabase relationship embeds (including `game_sessions(count)`) depend on the foreign keys being present in the live database. The supplied SQL declares the relevant quiz/session relationship; verify the live schema if the embed reports a relationship error.
