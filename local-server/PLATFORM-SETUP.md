# Kyu-R LAN host platform setup

Kyu-R uses one authoritative LAN server implementation on both supported host platforms:

- **Windows laptop/desktop:** Node.js runs directly in PowerShell.
- **Android phone:** Node.js runs inside Termux. The phone may also provide the Wi-Fi hotspot.

The host device runs the server. Other phones, tablets, and computers join the same Wi-Fi/hotspot and connect to that server. Only one device should host a given room. Switching hosts does not migrate active rooms or their in-memory connections.

## Shared requirements

- Node.js **24.12.0 or newer**.
- Internet access from the host for Firebase token verification, cloud quiz authorization/configuration, and result uploads.
- Internet access from player devices for Kyu-R sign-in and cloud services.
- The same Kyu-R LAN server environment values on whichever device is hosting.
- A trusted HTTPS certificate for the LAN address used by browser clients. See [HTTPS and browser requirements](#https-and-browser-requirements).

The server binds to `0.0.0.0` by default so devices on the local network can reach it. Keep `KYU_R_LAN_HOST=0.0.0.0` and normally keep `KYU_R_LAN_PORT=4174`.

## Option A: Windows host

1. Install Node.js 24.12.0 or newer.
2. Open PowerShell in the repository's `local-server` folder.
3. Create `.env` from `.env.example` if it does not exist, then configure the required values:
   - `FIREBASE_PROJECT_ID`
   - `KYU_R_API_URL`
   - `KYU_R_LAN_SERVER_SECRET`
   - `KYU_R_QUIZ_PACKAGE_PUBLIC_KEY`
   - `KYU_R_LAN_ALLOWED_ORIGINS`
   - TLS certificate and key paths when terminating TLS in Node.js.
4. Install and verify:

   ```powershell
   npm install
   node --version
   npm test
   ```

5. Start the server:

   ```powershell
   npm start
   ```

6. Find the laptop's Wi-Fi IPv4 address with `ipconfig`. If the laptop is connected to a phone hotspot, use the IPv4 address shown under that Wi-Fi adapter. Do not use the VPN, virtual adapter, or loopback address.
7. From a second device on the same Wi-Fi, verify the server's `/health` endpoint using the trusted HTTPS LAN origin configured for the session.

Allow inbound TCP traffic on the configured port in Windows Defender Firewall for the Private network profile. Do not expose the port to Public networks or configure router port forwarding.

## Option B: Android phone host (Termux)

Android does not run this server as a normal Android app. Termux provides the Node.js runtime and terminal environment.

### 1. Install Termux

Install Termux from one of its official distribution sources, such as F-Droid or the Termux GitHub releases. Keep Termux and its add-ons from the same source; APKs signed by different sources cannot be mixed as updates.

### 2. Install Node.js and tools

Open Termux and run:

```sh
pkg update
pkg upgrade
pkg install nodejs-lts npm git
```

Check the runtime:

```sh
node --version
npm --version
uname -m
```

The Node.js version must be 24.12.0 or newer. Termux's `nodejs-lts` package tracks the Node.js 24 LTS line. If the installed version is older than the minimum, update Termux packages before continuing.

### 3. Put the project in Termux's private home directory

Place the repository under Termux's home directory (for example, `~/Kyu-R`), not directly in shared storage. Node/npm projects need normal Unix file and symlink behavior, which Android shared storage does not fully provide.

You can transfer the project folder from your computer, or clone the private repository after configuring GitHub authentication in Termux. Do not place a GitHub personal access token in a clone URL, shell history, source file, or the Kyu-R `.env`.

Then enter the server folder:

```sh
cd ~/Kyu-R/local-server
```

### 4. Configure the host environment

Create the file:

```sh
cp .env.example .env
nano .env
```

Set the same required values described in the Windows section. In particular:

- `KYU_R_LAN_HOST=0.0.0.0`
- `KYU_R_LAN_PORT=4174`
- `KYU_R_API_URL` must point to the deployed Kyu-R cloud API.
- `KYU_R_LAN_ALLOWED_ORIGINS` must contain the exact Kyu-R web origin.
- The shared server secret must match the cloud API's configured secret.
- The public signing key must match the private signing key configured on the cloud API.

Keep `.env`, TLS private keys, room snapshots, and pending result files inside Termux's private home directory. Never commit or share these files publicly. Do not copy the cloud signing private key or any Supabase service-role credential to the phone.

### 5. Install dependencies and run tests

```sh
npm install
npm test
```

All tests must pass before using the phone as a host.

### 6. Start the server

```sh
npm start
```

Keep the Termux session running. The server should report that it is listening on `0.0.0.0:4174`. Do not close or force-stop Termux while rooms are active.

### 7. Keep Android from stopping the host

Android and some device vendors can stop background processes to save battery. Before hosting a real session:

- Set Termux battery usage to **Unrestricted** or the closest equivalent in the phone's app battery settings.
- Allow background activity for Termux if the phone exposes that setting.
- Keep the Termux persistent notification enabled.
- If available, run `termux-wake-lock` while hosting; run `termux-wake-unlock` when finished.
- Keep the phone cool and connected to power for long sessions. Avoid leaving it in direct sunlight.

The exact menu names vary by Android version and phone manufacturer. These steps reduce the chance of Android suspending Termux; they do not guarantee that the phone will never stop the process.

## Using a phone hotspot

Both arrangements are supported:

### Phone is hotspot and server host

The phone enables its mobile hotspot, runs Termux, and starts the Kyu-R LAN server. Player devices join that hotspot and connect to the phone's hotspot/LAN address on port 4174.

### Phone is hotspot, laptop is server host

The phone enables its hotspot. The laptop joins that Wi-Fi and runs the Windows server instructions above. Player devices also join the hotspot and connect to the laptop's Wi-Fi IPv4 address on port 4174.

In either arrangement:

- The host and players must be on the same local network.
- The hotspot/router must allow clients to communicate with the host. Disable AP/client isolation if the hotspot or router exposes that option.
- Mobile data or another internet uplink is still needed for cloud sign-in, quiz authorization, configuration refresh, and result persistence.
- A hotspot does not remove the configured room/player limits.
- No router port forwarding is needed for same-network play.

Hotspot implementations differ. Verify connectivity from a second device before starting a real match; do not assume every phone exposes its hotspot interface to clients in the same way.

## HTTPS and browser requirements

The Kyu-R web app is served over HTTPS. Browsers generally block an HTTPS page from opening an insecure HTTP/WebSocket connection to a LAN server. The LAN server therefore needs trusted HTTPS/WSS, either by terminating TLS itself or by sitting behind a trusted HTTPS reverse proxy.

The certificate must contain the exact LAN hostname or IP address that clients use. Its issuing CA must be trusted by every client device. A self-signed certificate that users simply click through is not a production solution. Android hotspot addresses may change, so a certificate tied to a changing IP can make phone-host setup inconvenient. Plan and test the LAN hostname/address and certificate before a classroom session.

Set both `KYU_R_LAN_TLS_CERT_FILE` and `KYU_R_LAN_TLS_KEY_FILE` if Node.js terminates TLS directly. Leave both unset only when a trusted reverse proxy terminates TLS and forwards HTTP plus WebSocket upgrades to the Node server.

Browser Local Network Access permission prompts may also appear. Users must allow the Kyu-R site to access the local network where their browser requires it.

## Host switching and reliability

- Only the selected host runs the authoritative server for a room.
- Starting a second server on another device does not mirror or take over the first server's active rooms.
- Stop the current host cleanly before switching to another device. Persistent room snapshots support process restart recovery, but they are not live cross-device replication.
- The phone and laptop use the same server code and cloud credentials, but each host has its own local state and pending-result directory.
- The existing Redis-backed production multiplayer path is unchanged.
- The configured limits (2 rooms per server, 20 players per room, 40 players per server by default) are application limits, not a performance guarantee for every phone, laptop, hotspot, or Wi-Fi network. Load-test the actual host and network before relying on the maximum.

## Troubleshooting checks

| Symptom | Check |
| --- | --- |
| `node` is missing or too old | Install/update Node.js 24.12+; on Termux use `pkg update && pkg upgrade && pkg install nodejs-lts npm`. |
| Server listens but clients cannot connect | Confirm both devices are on the same Wi-Fi, server binds to `0.0.0.0`, firewall allows the port, and AP/client isolation is off. |
| Browser reports a certificate or secure-connection error | Confirm the certificate SAN matches the exact LAN hostname/IP and its CA is trusted on that client. |
| Phone server disappears after screen-off | Check Termux battery restrictions, background activity, persistent notification, and wake lock. |
| Cloud sign-in or quiz creation fails | Confirm the host has internet, Firebase project ID and cloud API URL are correct, and the cloud shared secret/public-key pairing is valid. |
| Results remain pending | Keep the host online with internet so the result uploader can retry; do not delete the pending-results directory. |

For security, protect the host's `data` directory. Room snapshots contain answer keys, and pending result files contain match data.
