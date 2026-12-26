# Makers & Muse • GitHub Actions

## First run without cloud access

The single workflow in .github/workflows/mam.yml checks pull requests into main and pushes to main. A branch push with an open pull request runs the pull-request checks once. Manual dispatch also runs the checks. The Marketplace checks job cancels obsolete runs on the same event and ref. Before merging, compare the workflow files on the current main branch. Fold any frontend-only checks into Marketplace checks and retire the superseded workflow in the same pull request. Preserve required branch check names or update protection in coordination with the owner.

Use Ubuntu, Node 24 and JDK 25. Run `npm ci`, `npm ci --prefix tests/browser` and `npm run ci` with ports 3001, 5173, 8080 and 9099 free. The combined script compiles the API once, runs the Node tests, browser suite and checkout suite in separate demo-mam emulator sessions, then builds the frontend once. The individual commands in TESTING.md compile the API for standalone use. No cloud secrets are needed. Check GitHub Actions usage limits with the owner before enabling additional runners.

## Enable delivery in stages

Merging this workflow with the switches unset only runs checks. In Settings → Secrets and variables → Actions → Variables, use **repository variables** for the switches. The job condition runs before the production environment is loaded. The environment holds the cloud and Vite settings. Use the existing environment name for the AWS trust policy even though these targets are development resources.

| Trigger on main | Repository variables set to the exact string `true` | Result after checks |
| --- | --- | --- |
| Manual, blank | None | Tests only |
| Manual, CHECK_AWS | None | Separate identity-only check runs independently of tests |
| Manual, DEPLOY_DEV_API | MAM_DEV_API_ENABLED | Install only on dev EC2 and check local health |
| Manual, DEPLOY | MAM_RELEASE_ENABLED | Install API, verify HTTPS, publish Hosting |
| Push or PR merge | MAM_RELEASE_ENABLED and MAM_AUTO_DEPLOY | Same as DEPLOY |

PR runs never deploy. Run the manual tests in order using Actions → MAM checks and release → Run workflow on main. Disable the API-only switch after its test. Enable automatic pushes only after the first full release is verified. Setting MAM_AUTO_DEPLOY to false pauses future push deployments. Turning a switch off does not cancel an in-flight release.

## Setup before enabling

1. Prepare a production GitHub environment restricted to main with required reviewers where supported. Start with all three switches unset. Restrict AWS and Google federation to this repository, production environment and the intended workflow. Enforce main at the environment boundary. If unable to protect the environment, keep deployment off. Never expose cloud keys in VITE variables.
2. Configure Google Workload Identity Federation for GitHub with a Hosting-only deployment service account scoped to the target project. Set production environment variables GCP_WIF_PROVIDER (full provider resource name), GCP_HOSTING_SERVICE_ACCOUNT (email), VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_APP_ID, VITE_FIREBASE_SENDER_ID, VITE_API_URL (HTTPS origin without trailing slash). Set VITE_ENABLE_PUSH=false unless push is configured with VITE_FIREBASE_VAPID_KEY. These VITE settings are public browser configuration.
3. Configure AWS OIDC with audience sts.amazonaws.com and the exact repository environment subject. Set AWS_DEPLOY_ROLE_ARN, AWS_REGION, EC2_INSTANCE_ID and RELEASE_BUCKET. Use a dedicated private release bucket separate from customer uploads. Limit the GitHub role to PutObject on mam/*, SendCommand for the one instance and MAM-InstallRelease document, and GetCommandInvocation. No generic shell command permissions. Grant the EC2 role read access on that prefix, SSM managed-instance access and separately scoped runtime permissions. Avoid long-lived keys. Restrict who can edit the SSM document and service.
4. Prepare Ubuntu with SSM Agent, AWS CLI, Node 24, npm, jq, curl, tar, flock, runuser, mam service account, /etc/mam/api.env, existing mam.service unit, Nginx and HTTPS as in DEPLOYMENT.md. The mam account must be able to run npm and node. Keep the unit and environment file root controlled. Install deploy/mam-install as root-owned /usr/local/sbin/mam-install mode 0755. Write just the bucket name to /etc/mam/release-bucket. Create the regional SSM Command document MAM-InstallRelease from deploy/MAM-InstallRelease.yml. The installer expects /opt/mam absent or a symlink. Back up and deliberately migrate an existing directory first. Keep old releases until rollback tests pass, then review disk and bucket retention.
5. Before the API-only test verify the EC2 environment and SSM document version 1. Before a full release configure trusted HTTPS on api.makersandmuse.com. Keep /nginx-health returning MAM NGINX READY and proxy /api/ to 127.0.0.1:3001 with the path preserved. Set WEB_ORIGIN to the actual storefront origin. Verify the Hosting service account, funding, rollback and access controls. The workflow restricts deployment to the current Mumbai dev instance and bucket, makers-and-muse-dev Firebase project and API hostname. Changing these targets requires code review.
6. For routine updates, pull main in VS Code, edit, review the diff, stage only intended files, commit and push or merge a reviewed PR into main. Check the Actions run including the release job. Each enabled full run rebuilds and redeploys both parts, including an API restart even for frontend changes. Allow for a short interruption and monitor disk space under /opt/mam-releases. Only Firebase Hosting is published. Firestore rules, indexes, domain records and migrations remain separate.

## Recovery

A failed API startup attempts to switch back to the prior symlink. If the public health check or Firebase step fails after local API success, the API may already be new. Check the SSM execution and Hosting history. Repoint /opt/mam to the recorded previous release and restart mam.service if necessary. Roll back Hosting from its release history if changed. Verify /api/v1/health, login, order history and checkout with test data. Keep API releases compatible with the previous frontend. Disable MAM_RELEASE_ENABLED while investigating. No database rollback is automated.

[GitHub OIDC](https://docs.github.com/en/actions/concepts/security/openid-connect) · [Firebase Hosting](https://firebase.google.com/docs/hosting/quickstart)
