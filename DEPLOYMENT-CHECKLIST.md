# Kyu-R deployment checklist

## Supabase

1. Open the correct Supabase project and review `database/migrations/repair_service_role_permissions.sql`.
2. Run the migration in SQL Editor as a project owner/admin.
3. Confirm `user_roles` and `performance_records` grant privileges to `service_role`.
4. Confirm Render's `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` belong to this same Supabase project. The key must be the service-role secret, not the anon/publishable key.

## Render backend

1. Deploy the updated `server` directory from the intended GitHub branch/commit.
2. Confirm the Render service is connected to the correct repository and branch.
3. Confirm `FIREBASE_SERVICE_ACCOUNT_JSON`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `CLIENT_URL`, and `CORS_ORIGINS` are configured. Keep `ENFORCE_FIREBASE_APP_CHECK=false` until the web provider is configured and verified.
4. Check `/health`, then inspect Render logs after testing `/api/quizzes`, `/api/quizzes/mine`, `/api/users/me/roles`, and `/api/performance/me` while signed in.

## Vercel frontend

1. Deploy the updated `client` directory from the intended GitHub branch/commit.
2. Confirm `NEXT_PUBLIC_API_URL` points to the Render API base, e.g. `https://kyu-r-server.onrender.com` (the client appends `/api`).
3. Confirm all `NEXT_PUBLIC_FIREBASE_*` values match the Firebase project used by Render's service account. Add `NEXT_PUBLIC_RECAPTCHA_ENTERPRISE_SITE_KEY` (recommended) or `NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY` after registering the web app with Firebase App Check and allowing the production domain.
4. Run `npm install` and `npm run build` in `client` before deployment.

## Smoke tests

- Sign in, open Profile, and open Account Settings.
- Open the quiz library and `/quizzes/mine`.
- Open Admin Settings as a Developer and test room caps, scheduled access, and Final Defense mode.
- Open Subjects, User Management, Panelists, Testing Allowlist, Reports, and Research Dashboard using the roles authorized for each action.
- Create a quiz with language tags, open it, and verify language tags render.

## Bot and abuse protection rollout

1. The API now uses shared Upstash Redis rate limits. Confirm the existing Upstash REST credentials are available to the Render service; rate-limiter storage failures intentionally return HTTP 503 instead of silently allowing unlimited traffic.
2. In Google Cloud, create a score-based reCAPTCHA Enterprise web key for the production domain and enable the reCAPTCHA Enterprise API. In Firebase Console → App Check, register the Kyu-R web app with the Enterprise provider and that key. Set Vercel's `NEXT_PUBLIC_RECAPTCHA_ENTERPRISE_SITE_KEY` to the public site key. The client retains reCAPTCHA v3 as a supported fallback via `NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY`.
3. Deploy the client and server while `ENFORCE_FIREBASE_APP_CHECK` remains `false`. Verify normal API calls and Socket.IO connections obtain App Check tokens successfully.
4. After successful verification, set Render's `ENFORCE_FIREBASE_APP_CHECK=true` and redeploy the server. Test public library browsing, sign-in, quiz creation/editing, comments, and multiplayer sockets. If any legitimate client lacks an App Check token, disable enforcement while troubleshooting. If Firebase Console exposes App Check enforcement for Authentication in your project, monitor its request metrics and enable it separately to protect the direct Firebase Auth SDK flows; the custom API middleware does not sit in front of those Firebase endpoints.
5. In Vercel Project → Firewall → Rules → Bot Management, set Bot Protection to **Log** first. Review traffic for several days; then use **Challenge** if legitimate browser traffic is unaffected. Do not challenge API requests hosted directly on Render through Vercel's frontend firewall.
6. Render provides platform DDoS mitigation for the backend. Do not put an extra Cloudflare reverse proxy in front of Vercel just to duplicate protection; it can interfere with Vercel Bot Protection's request signals.
7. Monitor Render logs, Upstash usage, Vercel Firewall events, and Supabase usage for repeated 429/503 responses, unusual request spikes, and database load.

## Implemented application limits

- Shared IP pre-authentication limit: 3,000 requests per 5 minutes.
- General API limit: 200 requests per 5 minutes per authenticated user (or IP for unauthenticated requests).
- API write limit: 60 mutations per minute per user/IP.
- Authentication route limit: 60 requests per 15 minutes per IP, tuned to avoid blocking normal account creation on shared school networks.
- Socket.IO connection attempts: 120 per minute per IP; maximum 5 active sockets per account across server instances, using renewable Redis leases.
- Socket.IO incoming events: 60 per 10 seconds per connection.
- JSON request body limit: 256 KB; Socket.IO inbound packet limit: 64 KB.
- HTTP request/header timeouts and header-count limits are configured in the Node server.

These are initial thresholds. Review real traffic before tightening them; shared school networks can place many legitimate students behind one public IP.
