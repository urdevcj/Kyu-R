# Kyu-R LAN Multiplayer Architecture

## Decision

Kyu-R will add an optional LAN-first multiplayer transport backed by a dedicated Node.js server on the same Wi-Fi network. The LAN server is authoritative for room state, timers, answer validation, scoring, and leaderboard updates. Kyu-R's existing cloud backend remains responsible for account authentication, quiz/question retrieval, and durable result persistence.

The existing cloud Socket.IO multiplayer path remains available as a fallback during rollout and for players who cannot reach a local server.

## Network model

- Browser clients connect to the LAN server over a local WebSocket connection.
- The LAN server binds to the local network interface and advertises a discovery endpoint.
- Internet traffic remains available through the Wi-Fi router. Quiz retrieval, sign-in, and result persistence continue to use the existing HTTPS API.
- LAN gameplay events do not pass through Redis or the cloud Socket.IO server.
- The browser must request Local Network Access permission from a user gesture. Supported Chromium browsers gate public-site connections to private IPs behind permission; supported Chromium browsers can permit ws:// connections to private IP literals after permission is granted.
- Other browsers need feature detection and a graceful cloud fallback.

## Trust boundaries

1. Firebase ID tokens authenticate users; the LAN server verifies token signature, issuer, audience, and expiry. The server must not receive or embed Firebase service-account private keys.
2. The browser must never be authoritative for scores, answer correctness, timers, room membership, or game phase.
3. The LAN server must only accept a quiz package whose integrity and answer key can be verified as issued by Kyu-R's cloud backend. A host-supplied unsigned answer key is not trusted.
4. The LAN server must not contain Supabase service-role credentials. Quiz packages and result uploads go through authenticated cloud endpoints.
5. LAN room state is ephemeral and server-owned. Results are queued for idempotent cloud persistence; a room is not marked durably completed until the cloud confirms persistence.
6. Room codes are not credentials. Joining requires a valid authenticated identity and a short-lived, room-scoped join authorization.

## Runtime responsibilities

### LAN server
- Discoverable local endpoint and health/version handshake.
- Authenticate each connected player.
- Create/join/leave rooms and enforce room capacity policy.
- Fetch or verify signed quiz packages.
- Own timers, game phases, answer validation, scoring, reconnect grace periods, and leaderboard state.
- Rate-limit client actions and reject stale/duplicate answer submissions.
- Persist completed results through the authenticated cloud API with idempotency keys.
- Gracefully recover or close rooms on process shutdown.

### Cloud backend
- Existing account authentication and authorization.
- Quiz and question retrieval.
- Issue signed, short-lived quiz packages containing question content, accepted answer identifiers, scoring rules, and quiz version.
- Accept and validate signed LAN result submissions; persist game sessions, answers, history, and performance records.
- Provide a cloud multiplayer fallback when LAN mode is unavailable.

### Browser clients
- Ask for local-network permission only after the player explicitly selects LAN mode.
- Discover or accept a LAN server address, then connect.
- Render authoritative state received from the LAN server.
- Send intents (join, submit answer, ready), never authoritative score/state mutations.
- Continue using cloud HTTPS APIs for browsing, authentication, and quiz discovery.

## Migration plan

### Phase 1 — Secure protocol and local server
- Add a standalone cross-platform Node.js LAN server.
- Add authenticated health/version and connection handshake.
- Add local-network permission detection and explicit connection UI.
- Add a server-issued, signed quiz-package contract in the cloud API.
- Add protocol tests for authentication, room isolation, duplicate events, and malformed payloads.

### Phase 2 — Authoritative game engine
- Port the current normal and rush game rules into a transport-independent game engine.
- Use an in-memory room repository for LAN sessions; do not call Redis for per-event gameplay state.
- Keep answer validation and scoring server-side.
- Add reconnect handling, host-independent room ownership, and graceful server shutdown.

### Phase 3 — Client integration
- Add a transport adapter so the existing game UI can consume either LAN events or cloud Socket.IO events.
- Preserve current game UI and event semantics where possible.
- Prefer LAN when explicitly selected and reachable; fall back to cloud without silently switching an active game.

### Phase 4 — Persistence and rollout
- Add signed/idempotent result upload and retry queue.
- Add load tests at increasing room sizes and record CPU, memory, network throughput, and event latency.
- Roll out behind a feature flag; keep the existing multiplayer path until parity and recovery tests pass.

## Non-goals

- No promise of unlimited players. Capacity is bounded by the LAN server hardware, Wi-Fi access point, and network quality; publish tested capacity rather than an arbitrary software cap.
- No removal of Redis from unrelated backend responsibilities such as distributed rate limiting, account/session controls, or other cloud features.
- No trust in the host browser for scoring or question answer keys.