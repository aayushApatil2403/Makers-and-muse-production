# Architecture

```text
React on Firebase Hosting        future Android and iOS apps
        |                                |
        +---- Firebase Authentication ---+
        |       ID token                 |
        +---- HTTPS /api/v1 -------------+
                      |
             Nginx on AWS EC2
                      |
             Express on loopback
              |       |        |
        Firestore   S3       FCM (opt-in worker)
```

The deployment diagram is the intended topology. Local development uses Vite and emulators. All clients authenticate through Firebase. Express checks identity, permissions and ownership before using Admin SDK. Direct Firestore clients have no access. No payment provider or bank integration is present.

server/src/api.ts mounts authentication and profile routes. commerce.ts contains catalog, orders, inventory and review transactions. finance.ts handles money records. messages.ts and storage.ts handle communication and private images. main.ts starts the server and checks expired reservations once a minute. Keep one process until rate limiting and worker coordination are reviewed.
