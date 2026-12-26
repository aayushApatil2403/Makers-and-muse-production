# Makers & Muse

React storefront and Node.js marketplace API for independent artists in India. This is an integration build. Do not use live customer documents, real payments or real phone numbers.

## Local setup on Ubuntu

Open this folder in VS Code. Use a terminal in the folder containing package.json. Install Node.js 24 with npm and JDK 25 using trusted distribution packages. Check with `node --version`, `npm --version` and `java -version`. Firebase CLI is a project dependency.

1. Run `npm ci` to install the locked dependencies. Internet access is required for package and first emulator downloads.
2. Run `npm test` to build TypeScript, start isolated Auth and Firestore emulators, run tests and stop the emulators. Keep the development emulators stopped during tests.
3. In terminal one run `npm run emulators`. Leave this running for Auth on 9099 and Firestore on 8080.
4. In terminal two run `npm run api` to compile and serve Express on loopback port 3001. Check `curl http://127.0.0.1:3001/api/v1/health` for an ok response.
5. In terminal three run `npm run dev`. Visit http://localhost:5173. Vite forwards /api to Express. Use the verification link and code printed by the emulator. Local data is disposable. The catalog starts empty and checkout is disabled until configured.
6. Run `npm run build` to compile the frontend into dist. This only checks compilation. A production bundle with missing Firebase settings displays a configuration notice.

Start with [progress](docs/PROGRESS.md), [setup](docs/FIREBASE_SETUP.md), [API](docs/API_DOCUMENTATION.md), [tests](docs/TESTING.md) and [release gates](docs/PRODUCTION_CHECKLIST.md). The old frontend guide and SQLite adapter are archived for reference only.

## Integration checks

With the development services stopped, run `npm ci --prefix tests/browser` once, then `npm run test:browser` and `npm run test:checkout` separately. See [verification coverage](docs/TESTING.md) and [remaining tasks and external configuration](docs/REMAINING_TASKS.md). Push is disabled by default. Local upload bytes live only in the API process.

For the same checks as [GitHub Actions](docs/GITHUB-ACTIONS.md), install both lockfiles and run `npm run ci`. Deployment is opt-in. Follow the linked setup guide to test the API, verify Hosting and enable automatic releases from main.
