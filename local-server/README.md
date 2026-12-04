# Kyu-R LAN Server (foundation)

This is the first isolated implementation slice for Kyu-R's authoritative LAN multiplayer target. It is deliberately not wired into the production browser client or existing cloud Socket.IO server yet.

## Requirements

- Node.js 24.12 or newer.
- A Firebase project ID.
- An Ed25519 public key matching the cloud service that signs quiz packages.

## Configuration

Create a local `.env` file (do not commit it):

```dotenv
FIREBASE_PROJECT_ID=your-firebase-project-id
KYU_R_QUIZ_PACKAGE_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----"
KYU_R_LAN_HOST=0.0.0.0
KYU_R_LAN_PORT=4174
KYU_R_LAN_ALLOWED_ORIGINS=https://your-kyu-r-domain.example
```

The TLS certificate and key are optional when a trusted HTTPS reverse proxy terminates TLS in front of this process. If the LAN server terminates TLS itself, configure both file paths. Use a certificate whose subject alternative name matches the LAN hostname/IP and install its issuing CA on every client device; browsers will otherwise reject the connection. The public signing key is not a secret. Configure the matching `KYU_R_LAN_SIGNING_PRIVATE_KEY` only on the cloud API. Never put that private key, Firebase service-account credentials, Supabase service-role keys, or cloud database passwords in this local server.

## Run

```sh
cd local-server
npm install
npm test
npm start
```

The `/health` endpoint reports server availability and protocol version. Socket.IO connections require a Firebase ID token in `auth.token`. Apply `database/migrations/20261204000100_add_lan_multiplayer_grants.sql` and configure the cloud signing key before issuing LAN quiz packages.

## Current protocol foundation

- `room:create`: requires a signed quiz package envelope.
- `room:join`: joins a waiting room.
- `room:start`: only the room owner can start.
- `answer:submit`: server checks the active question, rejects duplicate submissions, and calculates score.
- `room:leave`: removes a player.
- Firebase ID tokens are verified against Google's public signing keys; no service-account private key is required.

The in-memory room manager owns room membership, room codes, live state, scores, and reconnect grace timers. It has no Redis dependency and does not call the cloud backend for per-event gameplay state.

## Important incomplete integration work

This foundation is not production-ready and does not yet replace existing Kyu-R multiplayer. In particular:

1. The cloud API now issues short-lived signed quiz packages and participant join tickets, registers each grant to one room code, and accepts authenticated result uploads. It uses the existing server-side Supabase service role; that credential never leaves the cloud API.
2. The client now has a dedicated LAN multiplayer page at `/room/lan` with create/join/gameplay flows and signed ticket acquisition. Users must enter the LAN server HTTPS origin; automatic network discovery is not implemented.
3. HTTPS-to-LAN browser connectivity requires a trusted TLS certificate and the browser's Local Network Access permission where prompted. Do not deploy a plaintext local WebSocket endpoint for the HTTPS application.
4. Cloud-side role/entitlement checks (including scheduled access and room-creation permissions) must issue a short-lived LAN authorization grant; Firebase authentication alone does not reproduce the existing Kyu-R authorization policy.
5. Completed results are atomically queued to local disk and retried while an authenticated participant is connected. Active-room state is still in memory, so a host-process crash during a live match can lose that unfinished match. Room discovery/matchmaking, client UI integration, per-event abuse controls, and full protocol/load tests remain.
6. The current production Redis-backed Socket.IO path remains unchanged until the replacement passes parity and recovery testing.

## Security model

The browser sends intents, never score or game-state mutations. The server strips answer keys from player question payloads. Quiz answer keys are accepted only inside a package signed by the cloud issuer's Ed25519 key. Each connection is authenticated with a Firebase ID token. Room codes are identifiers, not authentication credentials.

## Capacity

There is no arbitrary player-count constant in the local room registry. This does not mean unlimited capacity: the host machine, router, Wi-Fi airtime, and browser clients determine practical room size. Establish supported room sizes through load testing before production rollout.


## Game-mode scoring foundation

The local server accepts `normal` and `rush` room modes. Its scoring helpers mirror Kyu-R's existing server formulas and base points:

- Base points: Easy 500, Medium 1,000, Hard 1,500, Expert 2,000.
- Rush: base points multiplied by `0.7 + 0.3 × remaining-time ratio`.
- Normal: base points multiplied by `0.7 + 0.3 × finish-position bonus`; a solo player receives full base points.

The signed quiz package must include each question's difficulty. This is scoring parity groundwork, not yet full Normal/Rush gameplay parity: Normal Mode still needs independent per-player question progression and timers, while Rush Mode now has a server-owned shared timer, timeout event, unanswered-player reporting, and guarded question transitions. Browser presentation and full client/server integration are still outstanding. Those are separate integration tasks before production use.


## Reconnection recovery

When an authenticated player reconnects within the 30-second grace period, the server restores room membership and emits a private `game:resume` snapshot to that socket. The snapshot includes the player's score and progress, the current safe question (without its correct answer ID), whether that question was already answered, and the remaining server-authoritative time. Normal Mode resumes that player's own question; Rush Mode resumes the shared question and preserves the already-answered state. Reconnection does not reset a timer or allow a duplicate answer.


## Result envelope and persistence boundary

A finished LAN match emits a stable `resultId` (UUID) that remains unchanged when the in-memory result is read again. The envelope includes room/quiz/mode metadata, start and finish timestamps, deterministic final ranks, per-player score totals, submitted choice IDs, correct-question IDs, answer outcomes, and timeout outcomes. This gives the cloud persistence layer a stable idempotency key and enough structured data to map into Kyu-R's existing session, result, answer, and player-question records.

The cloud result-ingestion endpoint now accepts these envelopes after checking the registered grant, participant identity, quiz/question/choice membership, answer correctness, and the exact Normal/Rush scoring formula. The LAN host never receives database credentials. Finished result envelopes are queued to disk and retried; active room state remains in memory, so a host-process crash during a live match can still lose the unfinished game.


## Cloud integration endpoints

The cloud API exposes:
- `POST /api/lan/quiz-packages` — authenticated host requests a published quiz package; cloud checks multiplayer access, stores a short-lived grant, and signs the complete question set.
- `POST /api/lan/rooms/register` — binds that grant to the one six-digit room code created by the LAN server.
- `POST /api/lan/join-tickets` — an authenticated participant receives a short-lived signed ticket bound to their account, grant, and room code.
- `POST /api/lan/results` — a participant submits the finished result envelope. The cloud verifies grant ownership, participant membership, quiz/question/choice membership, answer correctness, score totals, and idempotent result identity before using the existing result persistence pipeline.

The LAN process stores unsent finished result envelopes under `KYU_R_LAN_RESULT_DIR` with restrictive file permissions. It retries uploads when an authenticated participant reconnects and periodically while participant tokens are available. A successful upload removes the local queue file. Do not put the cloud private signing key or Supabase service-role key in this directory or on the LAN host.
