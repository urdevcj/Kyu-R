# Kyu-R deployment checklist

## Before deployment

- Select the exact repository branch and commit for the client and server.
- Back up the target Supabase project and review its applied migration history.
- Follow the ordered instructions in [database/migrations/README.md](database/migrations/README.md). GitHub merges and application deployments do not apply SQL migrations.

## Supabase

1. Apply only the migrations missing from the target project's migration history, in the documented dependency order.
2. Review `database/migrations/repair_service_role_permissions.sql` and run it as a project owner/admin only when service-role grants or quiz-language foreign-key metadata need repair.
3. Confirm the server's `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` belong to this project. Keep the service-role key on the backend; never put it in Vercel or browser configuration.
4. Confirm required tables, RPCs, and Realtime publications are available before deploying code that depends on them.

## Render backend

1. Deploy the `server` directory from the selected branch and commit.
2. Confirm the service is connected to the intended repository and branch.
3. Configure `FIREBASE_SERVICE_ACCOUNT_JSON`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `CLIENT_URL`, and `CORS_ORIGINS`.
4. Keep `ENFORCE_FIREBASE_APP_CHECK=false` until the web provider is configured and normal API and Socket.IO requests have been verified.
5. Check `/health`, then inspect server logs after signed-in requests to `/api/quizzes`, `/api/quizzes/mine`, `/api/users/me/roles`, and `/api/performance/me`.

## Vercel frontend

1. Deploy the `client` directory from the selected branch and commit.
2. Set `NEXT_PUBLIC_API_URL` to the Render API base URL; the client appends `/api`.
3. Confirm the `NEXT_PUBLIC_FIREBASE_*` values match the Firebase project used by Render.
4. After registering the production web app with Firebase App Check, configure `NEXT_PUBLIC_RECAPTCHA_ENTERPRISE_SITE_KEY` or the supported `NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY`.
5. Build the client with `npm install` and `npm run build` from the `client` directory before deployment.

## Optional LAN multiplayer host

1. Apply the five LAN migrations listed in [database/migrations/README.md](database/migrations/README.md) before deploying LAN cloud endpoints or issuing quiz packages.
2. Use Node.js 24.12 or newer. Configure the LAN process from [local-server/.env.example](local-server/.env.example) and follow [local-server/README.md](local-server/README.md).
3. Store `KYU_R_LAN_SIGNING_PRIVATE_KEY` on the cloud backend only. Configure the shared `KYU_R_LAN_SERVER_SECRET` on the cloud backend and authorized LAN host. The browser must not receive either secret, the signed quiz package, or answer keys.
4. Set a trusted HTTPS certificate for the LAN hostname or IP, or use a trusted HTTPS reverse proxy that forwards WebSocket upgrades.
5. Verify the room, player, reconnect, and result limits on the intended host and Wi-Fi network. The configured limits are not a capacity benchmark.

## Smoke checks

- Sign in, open Profile, Account Settings, History, and a review session.
- Open the quiz library, a quiz detail page, and quiz creation/editing.
- Open announcements and a discussion; confirm notification and discussion actions use the deployed database schema.
- Open Admin Settings as a Developer and check room caps, scheduled access, Final Defense mode, and LAN capacity settings.
- Open Subjects, User Management, Panelists, Testing Allowlist, Reports, Research, and Researchers using the roles allowed for each action.
- Run one cloud multiplayer room in each supported mode and verify saved results.
- For LAN multiplayer, create a room with a published quiz, join from another signed-in device, reconnect once, and reload saved results.

## Bot and abuse protection rollout

1. Confirm the existing Upstash REST credentials are available to the Render service. Rate-limiter storage failures return HTTP 503 rather than allowing unlimited traffic.
2. Configure Firebase App Check for the production web app and verify API and Socket.IO token delivery while enforcement is off. Monitor request metrics before enabling enforcement, following the [Firebase App Check web setup](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider).
3. After verification, set Render's `ENFORCE_FIREBASE_APP_CHECK=true` and redeploy. Recheck library browsing, authentication, quiz edits, comments, and multiplayer sockets. The Render middleware protects the custom API; configure Firebase Authentication App Check enforcement separately if it is available for the project and its request metrics are healthy.
4. If legitimate requests fail to obtain App Check tokens, turn enforcement off while troubleshooting. The custom API middleware does not protect direct Firebase Authentication SDK traffic.
5. Start Vercel Bot Protection in Log mode and review traffic before considering Challenge mode. Do not route Render-hosted API requests through frontend-only firewall rules.
6. Monitor Render logs, Upstash usage, Vercel firewall events, and Supabase usage for repeated 429/503 responses, unusual request spikes, and database load.

## Implemented application limits

- Shared IP pre-authentication limit: 3,000 requests per 5 minutes.
- General API limit: 200 requests per 5 minutes per authenticated user (or IP for unauthenticated requests).
- API write limit: 60 mutations per minute per user/IP.
- Authentication route limit: 60 requests per 15 minutes per IP.
- Socket.IO connection attempts: 120 per minute per IP; one active device/socket per account, using renewable Redis leases.
- Socket.IO incoming events: 60 per 10 seconds per connection.
- General JSON request body limit: 256 KB; Socket.IO inbound packet limit: 64 KB. LAN result-ingestion requests have a separate 8 MB JSON limit.
- HTTP request and header timeouts and header-count limits are configured in the Node server.

Review thresholds against real traffic before tightening them; many students can share one school network address.
