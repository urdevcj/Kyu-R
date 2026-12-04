# Kyu-R LAN Multiplayer Architecture

## Non-negotiable architecture

Kyu-R multiplayer will use a dedicated Node.js server running on the same Wi-Fi network as the players. That local server is the sole authority for room management and live gameplay. Normal LAN gameplay must generate **zero Redis commands**.

The browser clients continue using the internet through the Wi-Fi router for Kyu-R authentication, quiz discovery, question retrieval, and completed-result persistence. Local multiplayer events travel between browsers and the LAN server over the local network.

The old cloud Socket.IO + Redis room/gameplay path is retained only during migration. It must be removed after feature parity, persistence, security, and load tests pass; it is not the target architecture or a permanent fallback.

## Responsibilities

### Local authoritative server — no Redis

All of the following move to the local server's in-memory room/game engine:

- Room creation, room codes, room deletion, room lookup, and room lifecycle.
- Public/private room visibility, room listing, Quick Join, and matchmaking.
- Player join/leave, room membership, host ownership, ready state, and capacity enforcement.
- Live presence, disconnect grace periods, reconnection, and player state.
- Game phase, question progression, timers, answer submissions, validation, scoring, and leaderboard state.
- Gameplay event fan-out and per-room synchronization.
- In-process locks and duplicate/stale event protection.

The room registry is process-local. It is intentionally not shared through Redis. If the local server process exits, active rooms end; durable results must already have been committed or safely queued for upload. There is no promise of unlimited capacity: hardware and Wi-Fi limits determine tested capacity, not an arbitrary product cap.

### Cloud backend — online services

- Firebase account authentication and authorization.
- Quiz/question retrieval and quiz metadata.
- Issue short-lived signed quiz packages containing the exact question set, accepted answer identifiers, scoring rules, and quiz version.
- Verify and persist completed LAN results, answer history, and performance records using idempotency keys.
- Existing profile, library, notification, and other non-gameplay application services.

The LAN server verifies Firebase ID tokens using Google's public signing keys. It must never contain Firebase service-account private keys or Supabase service-role credentials. The cloud issuer signs quiz packages with Ed25519; the LAN server verifies the signature and expiry before trusting any answer key.

### Redis — non-gameplay infrastructure only

Redis may remain for cloud-side distributed API rate limiting, security coordination, or measured caching. It must not be called for room management, matchmaking, live presence, game state, timers, answer processing, scoring, leaderboard updates, reconnects, or any other LAN gameplay event.

## Network requirements

- All devices join the same Wi-Fi/LAN and retain normal router internet access.
- Local traffic between players and the LAN server stays on the local network.
- Internet traffic continues to reach Kyu-R cloud APIs and ordinary websites.
- The router must not enable AP/client isolation between players and the server.
- The HTTPS browser application must be able to establish a secure connection to the local server. Validate browser Local Network Access permission, certificate trust, and mixed-content behavior on supported browsers before choosing the final transport and discovery mechanism.
- Do not ship a plaintext local WebSocket endpoint to an HTTPS origin without verifying browser security behavior.
- If local connectivity is unavailable, LAN multiplayer reports that the local server cannot be reached. The old cloud multiplayer path is migration-only, not an automatic hidden switch during an active LAN match.

## Trust and protocol rules

1. A room code is an identifier, never an authentication credential.
2. Every player connection requires a valid Firebase ID token.
3. Clients submit intents only. They cannot set score, correctness, timers, game phase, room membership, or leaderboard values.
4. The server strips answer keys from all player-facing question payloads.
5. The server accepts quiz packages only when their cloud signature and expiry are valid.
6. Every answer is bound to the authenticated user, active room, active question, and one-time submission state.
7. Completed results are uploaded through authenticated cloud APIs with idempotency keys and retried safely. The server does not report durable completion until the cloud confirms persistence.
8. Reconnection restores the authenticated user's existing room membership; a new identity cannot claim another player's slot.

## Migration stages

### Stage 1 — Local server foundation
- Standalone Node.js server with Firebase token verification.
- In-memory room registry and authoritative game engine.
- Signed quiz-package verification.
- Protocol tests for authentication, room isolation, duplicate answers, and answer-key secrecy.

### Stage 2 — Cloud contracts
- Implement the cloud Ed25519 quiz-package signer and authenticated quiz-package endpoint.
- Implement idempotent LAN result submission and persistence.
- Keep service-role and signing private keys exclusively in cloud infrastructure.

### Stage 3 — Browser integration
- Add explicit LAN server discovery/address entry and secure local connection UX.
- Handle browser Local Network Access permission and trusted local TLS.
- Add a transport adapter so existing game UI consumes authoritative LAN events.
- Port both normal and rush modes with feature parity.

### Stage 4 — Remove legacy multiplayer Redis
- Move create/join/list/Quick Join/close room APIs off Redis.
- Remove Redis room records, capacity counters, membership indexes, gameplay locks, recovery leases, and socket lease renewals used solely by multiplayer.
- Remove cloud Socket.IO gameplay handlers and Redis adapter once the LAN path passes parity and recovery testing.
- Keep Redis only for unrelated cloud infrastructure that still demonstrates measurable need.

### Stage 5 — Verification and rollout
- Automated protocol, auth, reconnect, persistence, and adversarial tests.
- Load test increasing room sizes and report measured CPU, memory, bandwidth, and latency.
- Test across Windows/macOS/Linux hosts and supported mobile/desktop browsers.
- Roll out behind a feature flag; do not remove the old path until the new one is proven.

## Current implementation status

The feature branch includes the dedicated local Node.js server, Firebase ID-token verification, signed cloud quiz packages and join tickets, authoritative room/gameplay handling for Normal and Rush modes, browser create/join/gameplay integration, reconnect and disk recovery, and idempotent cloud result persistence. The local gameplay path does not use Redis. The existing production Redis-backed multiplayer path remains unchanged during migration.

LAN capacity defaults to 2 active rooms, 20 players per room, and 40 simultaneous players per server. Developer settings are stored in Supabase and exposed through Developer-only administration routes and the Platform settings page. Local servers refresh settings every 30 seconds, cache the last valid configuration on disk, and enforce limits in the authoritative room manager. New settings apply to newly created rooms; existing rooms retain their original limits.

Still required before production rollout:
- Apply both LAN migrations and configure cloud/local secrets after the feature branch is merged and deployed.
- Validate trusted HTTPS/WSS, browser Local Network Access permissions, router/AP isolation, and multi-device connectivity on supported browsers.
- Load test on intended host hardware and Wi-Fi networks; the configured maximum is not a benchmark result.
- Complete adversarial protocol, recovery, and cross-browser verification.

Until those rollout checks pass, keep the existing production multiplayer path available and do not treat this PR as a production cutover.
