# Kyu-R deployment checklist

## Supabase

1. Open the correct Supabase project and review `database/migrations/repair_service_role_permissions.sql`.
2. Run the migration in SQL Editor as a project owner/admin.
3. Confirm `user_roles` and `performance_records` grant privileges to `service_role`.
4. Confirm Render's `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` belong to this same Supabase project. The key must be the service-role secret, not the anon/publishable key.

## Render backend

1. Deploy the updated `server` directory from the intended GitHub branch/commit.
2. Confirm the Render service is connected to the correct repository and branch.
3. Confirm `FIREBASE_SERVICE_ACCOUNT_JSON`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `CLIENT_URL`, and `CORS_ORIGINS` are configured.
4. Check `/health`, then inspect Render logs after testing `/api/quizzes`, `/api/quizzes/mine`, `/api/users/me/roles`, and `/api/performance/me` while signed in.

## Vercel frontend

1. Deploy the updated `client` directory from the intended GitHub branch/commit.
2. Confirm `NEXT_PUBLIC_API_URL` points to the Render API base, e.g. `https://kyu-r-server.onrender.com` (the client appends `/api`).
3. Confirm all `NEXT_PUBLIC_FIREBASE_*` values match the Firebase project used by Render's service account.
4. Run `npm install` and `npm run build` in `client` before deployment.

## Smoke tests

- Sign in, open Profile, and open Account Settings.
- Open the quiz library and `/quizzes/mine`.
- Open Admin Settings as a Developer and test room caps, scheduled access, and Final Defense mode.
- Open Subjects, User Management, Panelists, Testing Allowlist, Reports, and Research Dashboard using the roles authorized for each action.
- Create a quiz with language tags, open it, and verify language tags render.
