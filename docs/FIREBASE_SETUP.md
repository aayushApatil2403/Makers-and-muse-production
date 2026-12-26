# Firebase

Use README local steps first. The API forces both emulators outside production. Use synthetic addresses and test phones only. Firebase CLI prints verification links and codes. The tests create independent disposable records. Never connect emulator data to a production project.

For a future isolated environment, create a separate Firebase project only after approval. Register a web app, review billing, enable email/password and Google providers, configure authorized domains and verification/reset templates. Review phone provider region limits and use fictional test numbers first. Configure TOTP MFA and recovery with an authorized operator before granting admin. Create Firestore in a reviewed region and deploy the checked-in rules and indexes before enabling traffic. Do not open client access for troubleshooting.

Copy the public web app values into the VITE fields listed in [remaining configuration](REMAINING_TASKS.md) in a private .env.production.local. Set VITE_API_URL to the HTTPS API origin without a trailing slash. Server configuration is read from process environment, separately. Use workload identity federation for Google Application Default Credentials on EC2 where possible. Never paste keys in chat, place private JSON in Vite, or commit credentials.

For FCM, provision web push credentials only after approval. Browser consent, the service worker, login token refresh, logout cleanup and the dispatch worker are integrated. Keep VITE_ENABLE_PUSH and ENABLE_PUSH false until authorized staging checks. Follow [remaining configuration](REMAINING_TASKS.md).
