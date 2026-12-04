# Kyu-R Android Architecture

## 1. Goals

Replace the web user interface with one native Android application. Both room hosts and players run the same APK; the selected role is a runtime capability, not a separate application.

## 2. Application identity

- Namespace/application ID: `com.urdevcj.kyur`
- Kotlin + Jetpack Compose + Material 3
- Minimum SDK: 26
- Compile/target SDK: 37

## 3. Runtime boundaries

### Android client

The Android application owns:
- UI and navigation
- Local persistence and offline content cache
- Firebase sign-in state
- Nearby Connections advertising, discovery, and peer transport
- Host-side live room state machine
- Player-side room and answer state
- A durable outbox for pending cloud synchronization

### Existing Express cloud API

Keep the existing API as the trusted boundary during migration. It owns:
- Firebase ID token verification and role authorization
- Registration/profile lifecycle operations
- Quiz publishing and protected quiz package issuance
- Join-ticket issuance and room authorization
- Developer-controlled multiplayer configuration
- Server-side result ingestion and idempotency
- Administration, moderation, researcher, and other privileged operations

Do not put Supabase service-role credentials, LAN server secrets, or signing private keys in the Android application.

### Supabase

Preserve the existing PostgreSQL schema, RLS policies, migrations, storage buckets, and RPC contracts. The Android app must not bypass server-only write policies or expose answer keys and explanations through unrestricted client queries.

### Firebase

Firebase Authentication remains the identity provider. The Firebase UID continues to map to `users.id`. Firebase Android configuration is intentionally not committed until the correct project configuration is supplied.

## 4. Multiplayer model

- One Android host advertises a room; player devices discover and request to connect.
- Use Nearby Connections with a star topology for one host and multiple player peers.
- Authenticate each peer connection and bind it to a cloud-issued join ticket.
- The host coordinates room state, question progression, timers, and provisional scoring.
- The cloud API issues signed quiz packages and validates authorization before play.
- Results are uploaded to the cloud API using stable result identifiers and idempotent writes.
- Gameplay payloads remain local; authentication, package authorization, and result synchronization require internet access.

A host phone is still a user-controlled client. A compromised host can falsify local gameplay state. This topology is operationally host-coordinated, not equivalent to a trusted dedicated server. Competitive integrity requiring strong anti-cheat needs cloud-side verification or a trusted server.

## 5. Android package boundaries

Start with a single Gradle application module to keep the first build simple. Organize source code by feature and layer, then extract Gradle modules only when dependency boundaries are stable.

Planned package groups:

- `core/designsystem`: theme and reusable Material components
- `core/navigation`: app navigation and route definitions
- `core/network`: HTTP client and API error handling
- `core/auth`: Firebase identity and token provider
- `core/database`: Room database and migrations
- `core/datastore`: app preferences
- `data/*`: repository implementations and DTO mapping
- `domain/*`: business models and use cases
- `feature/auth`
- `feature/dashboard`
- `feature/library`
- `feature/quiz`
- `feature/study`
- `feature/multiplayer`
- `feature/results`
- `feature/profile`
- `feature/community`
- `feature/notifications`
- `feature/research`
- `feature/admin`

Use unidirectional data flow, ViewModels, lifecycle-aware state collection, repositories, Kotlin coroutines, and Flow.

## 6. Migration sequence

1. Establish a reproducible Android build and package identity.
2. Configure Firebase for the existing project and verify existing-account sign-in.
3. Implement a typed API client for existing Express endpoints.
4. Implement local database and offline content/progress storage.
5. Migrate authentication, profile, quiz library, editor, and study flows.
6. Implement Nearby Connections transport and protocol tests.
7. Port room state machine and result synchronization with parity tests.
8. Migrate community, notifications, research, and administrative features.
9. Run security, migration, device, and network tests before retiring the web client or LAN server.

## 7. Existing API migration map

| Existing API | Android destination |
|---|---|
| `/api/auth` | Auth repository and account lifecycle |
| `/api/users` | Profile, roles, search, history |
| `/api/quizzes` and nested questions | Library and quiz editor |
| `/api/subjects`, `/api/languages` | Metadata repositories |
| `/api/rooms` | Cloud room authorization/discovery only where retained; live local room state moves to Nearby |
| `/api/results`, `/api/review` | Results and review repositories |
| `/api/performance` | Performance and leaderboard |
| `/api/admin` | Protected admin/developer features |
| `/api/reports` | Report submission and moderation |
| `/api/announcements` | Community feature |
| `/api/notifications` | Notification feature |
| `/api/researchers` | Research directory and administration |
| `/api/lan` | Quiz packages, join tickets, configuration, result ingestion |

## 8. Non-goals for the foundation commit

- No database schema reset or migration.
- No deletion of the web client, Express server, or existing LAN server.
- No new Supabase service-role key in the client.
- No direct client writes to protected game/result tables.
- No assumption that a local host is tamper-proof.
