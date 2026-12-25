# Kyu-R LAN Server

This is the dedicated authoritative LAN multiplayer server and browser integration for Kyu-R. It is a separate local gameplay path; the existing production Redis-backed multiplayer path remains unchanged during migration.

## Requirements

- Node.js 24.12 or newer.
- A Firebase project ID.
- An Ed25519 public key matching the cloud service that signs quiz packages.

## Configuration

Create a local `.env` file (do not commit it):

```dotenv
FIREBASE_PROJECT_ID=your-firebase-project-id
KYU_R_API_URL=https://your-kyu-r-api.example
KYU_R_LAN_SERVER_SECRET=replace-with-the-same-random-64-character-hex-secret-configured-on-the-cloud-api
KYU_R_QUIZ_PACKAGE_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\\n...\\n-----END PUBLIC KEY-----"
KYU_R_LAN_HOST=0.0.0.0
KYU_R_LAN_PORT=4174
KYU_R_LAN_ALLOWED_ORIGINS=https://your-kyu-r-web-origin.example
KYU_R_LAN_STATE_FILE=./data/rooms.json
KYU_R_LAN_RESULT_DIR=./data/pending-results
# Optional when this process terminates TLS directly:
# KYU_R_LAN_TLS_CERT_FILE=./certs/lan-cert.pem
# KYU_R_LAN_TLS_KEY_FILE=./certs/lan-key.pem
```

`KYU_R_API_URL` must point to the Kyu-R cloud API. `KYU_R_LAN_SERVER_SECRET` must match the cloud API's secret and is used only by this local server for quiz-package delivery, configuration refresh, and result upload; the browser never receives the secret, signed package, or answer keys. The server fetches Developer-managed capacity settings every 30 seconds and caches the last valid configuration in `local-server/data/server-config.json` so it can retain that configuration across a temporary cloud outage or process restart. Generate a high-entropy secret and provision it to the cloud API and the managed LAN host out of band. It is not a Firebase service-account or Supabase service-role credential. The TLS certificate and key are optional when a trusted HTTPS reverse proxy terminates TLS in front of this process. If the LAN server terminates TLS itself, configure both file paths. Use a certificate whose subject alternative name matches the LAN hostname/IP and install its issuing CA on every client device; browsers will otherwise reject the connection. The public signing key is not a secret. Configure the matching `KYU_R_LAN_SIGNING_PRIVATE_KEY` only on the cloud API. Never put that private key, Firebase service-account credentials, Supabase service-role keys, or cloud database passwords in this local server.

## Run

```sh
cd local-server
npm install
npm test
npm start
```

The `/health` endpoint reports server availability and protocol version. Socket.IO connections require a Firebase ID token in `auth.token`. Apply the five LAN migrations in the dependency order listed in [database/migrations/README.md](../database/migrations/README.md) before deploying the LAN cloud endpoints or issuing quiz packages. Together they create grants, capacity settings, participant records, atomic room-cap enforcement, and atomic player admission. The configured maximum is 20 players per room.

## Current protocol foundation

- `room:create`: requires a signed quiz package envelope.
- `room:join`: joins a waiting room.
- `room:start`: only the room owner can start.
- `answer:submit`: server checks the active question, rejects duplicate submissions, and calculates score.
- `room:leave`: removes a player.
- Firebase ID tokens are verified against Google's public signing keys; no service-account private key is required.

The in-memory room manager owns room membership, room codes, live state, scores, and reconnect grace timers. It has no Redis dependency and does not call the cloud backend for per-event gameplay state.

## Remaining production-readiness work

This is a substantial end-to-end LAN implementation, but it is not yet a production cutover:

1. LAN quiz packages currently support one published quiz per room. The existing smart-random multi-quiz pool and cloud matchmaking/discovery are not yet supported on the LAN path.
2. The browser has a dedicated `/room/lan` create/join/gameplay page linked from room creation. The host browser sends only the quiz ID and room settings; the LAN process fetches the answer-key package directly from the cloud API. It requires the user to enter the LAN HTTPS origin and share both the room code and grant ID; automatic host discovery is not implemented.
3. HTTPS-to-LAN requires a trusted TLS certificate matching the LAN hostname/IP and the browser's Local Network Access permission where prompted. The local process can terminate TLS itself or sit behind a trusted HTTPS reverse proxy. The room-state snapshot is written atomically with owner-only file permissions; its parent directory is created with owner-only permissions.
4. Completed results are queued to disk with restrictive file permissions and retried automatically using the managed LAN server credential, including after a process restart. Active room state and authoritative timer deadlines are atomically snapshotted to a local file and restored after a process restart. Players are restored as disconnected and receive the normal reconnect grace window. A sudden disk failure or a crash before the next snapshot write can still lose the latest few hundred milliseconds of state.
5. The repository includes Node test coverage for signed quiz packages, result uploads, room management, and persisted room state; run it with `npm test`. Adversarial protocol coverage, multi-process coordination, router isolation, load testing, and a supported hardware/network capacity target still require separate verification. LAN HTTP endpoints and gameplay do not use Redis.
6. The existing production Redis-backed multiplayer path remains unchanged. Do not remove or bypass it until LAN parity, deployment, recovery, and load tests pass.

## Security model

The browser sends intents, never score or game-state mutations. The server strips answer keys and explanations from player question payloads. Quiz answer keys are fetched directly by the LAN host and accepted only inside a package signed by the cloud issuer's Ed25519 key; the browser never receives that package. Each player connection is authenticated with a Firebase ID token. A separate 32-byte shared LAN-server credential authenticates server-to-cloud quiz delivery and result upload; it must never be sent to the browser or confused with a Firebase service-account or Supabase service-role key. Room codes are identifiers, not authentication credentials.

## Capacity

Default limits are 2 active rooms per LAN server, 20 players per room, and 40 simultaneous players per LAN server. Developers can edit these values in Administration → Platform settings → LAN multiplayer. New settings apply to newly created rooms; existing rooms retain the limits with which they were created. Developers can also disable creation of new rooms or admission of new players without interrupting existing players' reconnects. The server enforces every limit locally; the browser's controls are not trusted. These are product limits, not a claim that every host/router can sustain the maximum: perform load tests on the intended host hardware and Wi-Fi network before production rollout.


## Game-mode scoring foundation

The local server accepts `normal` and `rush` room modes. Its scoring helpers mirror Kyu-R's existing server formulas and base points:

- Base points: Easy 500, Medium 1,000, Hard 1,500, Expert 2,000.
- Rush: base points multiplied by `0.7 + 0.3 × remaining-time ratio`.
- Normal: base points multiplied by `0.7 + 0.3 × finish-position bonus`; a solo player receives full base points.

The cloud-signed quiz package includes difficulty, choices, and the correct choice ID. Normal Mode uses independent per-player progression and timers; Rush Mode uses a shared server-owned timer and guarded transitions. The cloud rechecks answer correctness and recomputes each awarded score from the recorded server timing or finish-position metadata before persistence.


## Reconnection recovery

When an authenticated player reconnects within the 30-second grace period, the server restores room membership and emits a private `game:resume` snapshot to that socket. The snapshot includes the player's score and progress, the current safe question (without its correct answer ID), whether that question was already answered, and the remaining server-authoritative time. Normal Mode resumes that player's own question; Rush Mode resumes the shared question and preserves the already-answered state. Reconnection does not reset a timer or allow a duplicate answer.


## Result envelope and persistence boundary

A finished LAN match emits a stable `resultId` (UUID) that remains unchanged when the in-memory result is read again. The envelope includes room/quiz/mode metadata, start and finish timestamps, deterministic final ranks, per-player score totals, submitted choice IDs, correct-question IDs, answer outcomes, and timeout outcomes. This gives the cloud persistence layer a stable idempotency key and enough structured data to map into Kyu-R's existing session, result, answer, and player-question records.

The cloud result-ingestion endpoint accepts these envelopes from the trusted LAN host after checking the registered grant and original host ownership, participant records, complete quiz/question/choice membership, answer correctness, and the exact Normal/Rush scoring formula. The LAN host never receives database credentials. Finished result envelopes are queued to disk and retried at startup and periodically. Active room state and timer deadlines are also atomically snapshotted to disk and restored after a host-process restart.


## Cloud integration endpoints

The cloud API exposes:
- `POST /api/lan/quiz-packages` — the authenticated local server requests a published quiz package using the shared LAN-server credential; cloud checks multiplayer access, stores a short-lived grant, and signs the complete question set. The browser client does not receive the signed package or correct answer IDs. The server credential is also used for server-only result ingestion and is never sent to the browser.
- `POST /api/lan/rooms/register` — binds that grant to the one six-digit room code created by the LAN server.
- `POST /api/lan/join-tickets` — an authenticated participant receives a short-lived signed ticket bound to their account, grant, and room code.
- `POST /api/lan/results/server` — the LAN host uploads queued result envelopes using the restricted shared server credential; this path is idempotent and does not require a connected player token.
- `POST /api/lan/results` — authenticated participant fallback for submitting a result envelope.
- `POST /api/lan/results` — an authenticated participant fallback for result submission.
- `GET /api/lan/results/:roomCode` — an authenticated participant reloads persisted LAN results. The cloud verifies grant ownership, participant membership, quiz/question/choice membership, answer correctness, score totals, and idempotent result identity before using the existing result persistence pipeline.

The LAN process stores active room snapshots under `KYU_R_LAN_STATE_FILE` and unsent finished result envelopes under `KYU_R_LAN_RESULT_DIR` with restrictive file permissions. The snapshot contains answer keys and must be protected as sensitive server data. On Windows, after the first server start creates `data`, run `icacls .\\data /inheritance:r /grant:r "$($env:USERNAME):(OI)(CI)F"` in PowerShell (replace the account if running the server under a dedicated service user). The server retries queued uploads at startup and on a background interval using its shared LAN-server credential; a successful upload removes the local queue file. Do not put the cloud private signing key or Supabase service-role key in this directory or on the LAN host.


## Deployment configuration

1. Apply all five LAN migrations listed in [database/migrations/README.md](../database/migrations/README.md) to the Kyu-R Supabase project before deploying LAN cloud endpoints.
2. Generate an Ed25519 signing key pair:
   ```sh
   openssl genpkey -algorithm ED25519 -out lan-signing-private.pem
   openssl pkey -in lan-signing-private.pem -pubout -out lan-signing-public.pem
   ```
   Put the private key in the cloud API environment as `KYU_R_LAN_SIGNING_PRIVATE_KEY`. Put only the public key in the LAN host's `KYU_R_QUIZ_PACKAGE_PUBLIC_KEY`.
3. Generate a 32-byte shared server credential with `openssl rand -hex 32`. Set the same value as `KYU_R_LAN_SERVER_SECRET` on the cloud API and the managed LAN host. Keep it out of browser configuration and source control.
4. Copy `.env.example` to `.env` inside `local-server`, set `FIREBASE_PROJECT_ID`, `KYU_R_API_URL`, the shared server credential, the public signing key, and the exact browser origin in `KYU_R_LAN_ALLOWED_ORIGINS`.
5. Configure trusted HTTPS using a certificate with the LAN host's DNS name or private IP in its subject alternative names. Install the certificate authority on the player devices, or terminate TLS at a trusted reverse proxy and forward WebSocket upgrades to port 4174.
6. Install and run the local server with Node.js 24.12 or later:
   ```sh
   cd local-server
   npm install
   npm test
   npm start
   ```

The cloud API needs the signing private key and shared LAN-server credential, but **never** the Supabase service-role key on the LAN host. The local host needs only the Firebase project ID, cloud API URL, shared restricted LAN-server credential, signing public key, TLS material, and local state paths. The browser receives neither the private signing key nor the server credential nor the answer-key package.
