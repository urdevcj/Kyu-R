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

The public key is not a secret. Never put Firebase service-account credentials, Supabase service-role keys, or cloud database passwords in this local server.

## Run

```sh
cd local-server
npm install
npm test
npm start
```

The `/health` endpoint reports server availability and protocol version. Socket.IO connections require a Firebase ID token in `auth.token`.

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

1. The cloud backend does not yet issue the signed quiz-package envelope expected here. A matching cloud signer/API must be implemented before room creation can succeed.
2. The browser client does not yet discover or connect to this server.
3. HTTPS-to-LAN browser connectivity needs a secure local transport and browser Local Network Access permission strategy. Do not deploy a plaintext local WebSocket endpoint for the HTTPS application without validating supported browser behavior and certificate trust.
4. Cloud-side role/entitlement checks (including scheduled access and room-creation permissions) must issue a short-lived LAN authorization grant; Firebase authentication alone does not reproduce the existing Kyu-R authorization policy.
5. Result persistence, retryable upload, room discovery/matchmaking, complete normal/rush mode parity, per-event abuse controls, and full protocol/load tests remain to be implemented.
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

This is **not cloud persistence yet**. The LAN host must not receive Supabase service-role credentials, and an authenticated player's Firebase ID token alone is not authorization to write results for every other participant. A trusted cloud-issued room grant and a server-side result-ingestion endpoint are still required before these envelopes can be durably committed. The current LAN process also keeps rooms/results in memory, so a host-process crash can still lose an unuploaded result.
