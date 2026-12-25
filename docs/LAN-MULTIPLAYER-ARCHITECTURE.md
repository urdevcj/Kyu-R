# Kyu-R LAN Multiplayer Architecture

## Architecture

Kyu-R now has a dedicated Node.js LAN server for local multiplayer. The LAN server is authoritative for room state and live gameplay. LAN gameplay does not use Redis.

Players still need internet access for Kyu-R sign-in, cloud authorization, quiz packages, and result persistence. Browser-to-server gameplay traffic stays on the local network. The existing cloud Socket.IO and Redis multiplayer service remains available during migration; it has not been replaced for ordinary cloud rooms.

## Implemented LAN path

The browser offers a dedicated `/room/lan` flow. A signed-in host enters the LAN server's HTTPS address, selects one published quiz by ID, and creates a room. The cloud authorizes the quiz and issues a short-lived grant; the local server fetches and verifies the signed answer-key package. Other signed-in players enter the same server address, room code, and join authorization.

The local server currently supports one published quiz per room, Normal and Rush modes, host-controlled start, room/player capacity checks, authoritative timers and scoring, reconnect snapshots, and queued result upload. Room state is saved locally, and finished results retry through the cloud API after interruptions.

The current LAN path does not include smart-random multi-quiz pools, automatic host discovery, public-room browsing, Quick Join, or cloud matchmaking. Those features remain on the existing cloud multiplayer path.

## Responsibilities

### Local authoritative server

- Create and close LAN rooms and manage room codes.
- Admit authenticated players and enforce room and server capacity.
- Own room membership, host identity, game phase, question progression, timers, answer validation, scoring, and rankings.
- Keep answer keys out of browser payloads.
- Save room snapshots and retry queued results.
- Reconnect authenticated users to their existing player state during the grace period.

The room registry is local to one server process. State snapshots support process recovery, but they do not provide multi-process coordination. Host hardware and the local network determine practical capacity; the configured caps are not a benchmark.

### Cloud backend

- Authenticate Firebase accounts and check eligibility.
- Retrieve published quiz content and issue short-lived signed quiz packages and join tickets.
- Register LAN room grants and verify participant access.
- Validate and persist completed results using stable idempotency keys.
- Continue serving profiles, the quiz library, notifications, and the existing cloud multiplayer product.

The local server uses the cloud signing public key to verify quiz packages. Keep the signing private key and Supabase service-role key in cloud infrastructure only.

### Redis

Redis continues to support unrelated cloud infrastructure, including distributed rate limits and the existing cloud multiplayer path. The LAN server does not use Redis for room state, gameplay, scoring, reconnection, or result retries.

## Network and security requirements

- Players and the LAN host must be reachable on the same Wi-Fi or local network. Router client/AP isolation must not block local connections.
- The LAN host needs internet access for cloud authorization and result upload.
- The browser connects to the local server over trusted HTTPS/WSS. Use a certificate whose subject alternative name matches the LAN hostname or IP, and install its issuing CA on client devices, or terminate TLS at a trusted reverse proxy.
- Follow browser Local Network Access prompts where they appear.
- A room code identifies a room; it is not authentication. Every player must present a valid Firebase ID token and the server must validate the short-lived join authorization.
- Clients send answer choices and other intents only. The server owns score, correctness, game phase, timers, membership, and leaderboard values.
- The server strips correct-answer identifiers from player-facing question payloads.
- Reconnection restores the authenticated player's existing state and does not reset timers or allow duplicate answers.
- If the local server cannot be reached, the LAN flow reports the connection failure. It does not silently switch an active match to cloud multiplayer.

## Migrations and service configuration

Apply the five LAN migrations in the order documented in [database/migrations/README.md](../database/migrations/README.md):

1. LAN grants and short-lived cloud authorization.
2. Developer-managed server capacity settings.
3. LAN room participant records.
4. Atomic active-room capacity enforcement.
5. Atomic player admission and capacity enforcement.

Configure the cloud signing key and shared LAN-server credential on the cloud backend and authorized LAN host only. The browser must never receive either secret, the signed answer-key package, or private answer data. Full configuration steps are in [local-server/README.md](../local-server/README.md).

## Migration status

- **Local server foundation:** implemented, including Firebase token verification, signed quiz-package verification, an authoritative room manager, and local state/result storage.
- **Cloud contracts:** implemented for quiz packages, room registration, join tickets, result upload, and result reload.
- **Browser integration:** implemented for manual create/join and Normal/Rush play with a single published quiz per room.
- **Legacy cloud multiplayer removal:** pending. Keep the current Redis-backed cloud path available until LAN parity is established.
- **Production verification:** partially complete. The repository includes Node tests for quiz packages, result uploading, room management, and room-state storage. Adversarial protocol testing, cross-browser and router checks, multi-process coordination, and load testing on target hardware remain.

## Rollout checks

Before treating LAN multiplayer as a production cutover:

- Apply the LAN database migrations and deploy the matching cloud endpoints.
- Configure and protect the signing key, LAN-server credential, and trusted TLS.
- Verify sign-in, host creation, player admission, both game modes, reconnect recovery, and result reload on supported devices.
- Test local-network permission prompts and router isolation behavior.
- Load test intended host hardware and Wi-Fi networks, then set operational capacity from measured results.
- Keep the existing cloud multiplayer path until security, recovery, parity, and capacity checks pass.
