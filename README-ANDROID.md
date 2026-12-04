# Kyu-R Native Android

This branch contains the native Android replacement foundation.

## Application identity

- Application ID: `com.urdevcj.kyur`
- Language: Kotlin
- UI: Jetpack Compose + Material 3
- Minimum Android version: Android 8.0 (API 26)
- Compile/target SDK: API 37
- Authentication provider: Firebase Authentication
- Cloud database: Existing Supabase project
- Local multiplayer transport: Google Nearby Connections (planned)

## Build requirements

- Android Studio compatible with AGP 9.4.1
- JDK 17
- Android SDK Platform 37
- Gradle 9.6.0

Open this repository root in Android Studio and sync Gradle.

## Firebase setup

Do not commit service account keys, signing private keys, Supabase service-role keys, or LAN server secrets.

Firebase Android configuration will be added after the Firebase project is confirmed. The existing Firebase Auth users and UID mapping must be preserved.

## Migration rules

- Keep the existing web client, Express backend, LAN server, and database history until their replacements are verified.
- Do not expose privileged Supabase credentials in the APK.
- Preserve existing RLS, API authorization, quiz-answer protections, and result idempotency.
- The Android host is a client device and is not a trusted cloud server.
