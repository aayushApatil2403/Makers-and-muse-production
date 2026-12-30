import { readdirSync, readFileSync, lstatSync } from 'node:fs';
import { join } from 'node:path';

// Public client settings only. Never print values when a check fails.
const publicFields = new Map([
  ['VITE_API_URL', /^https:\/\/[a-z0-9.-]+(:\d{1,5})?$/i],
  ['VITE_FIREBASE_PROJECT_ID', /^[a-z][a-z0-9-]{4,29}$/],
  ['VITE_FIREBASE_AUTH_DOMAIN', /^[a-z0-9.-]+$/i],
  ['VITE_FIREBASE_SENDER_ID', /^\d+$/],
  ['VITE_FIREBASE_APP_ID', /^1:\d+:web:[a-z0-9]+$/i],
  ['VITE_FIREBASE_API_KEY', /^AIza[\w-]{35}$/],
  ['VITE_FIREBASE_VAPID_KEY', /^B[\w-]{86}$/],
  ['VITE_ENABLE_PUSH', /^(true|false)$/],
  ['VITE_LOCAL_ONLY', /^(true|false)$/],
]);

export function checkClientEnv(env) {
  for (const [key, value] of Object.entries(env)) {
    if (!key.startsWith('VITE_')) continue;
    const format = publicFields.get(key);
    if (!format || (value !== '' && !format.test(value)))
      throw Error('Unsupported public configuration: ' + key + '. Keep secrets on the API server.');
  }
}

// Vite copies public files verbatim, including files ignored by Git.
const restricted = /^(?:\.env(?:\..*)?|\.npmrc|\.aws|credentials.*|gha-creds-.*|.*service[-_]?account.*\.json|.*firebase-adminsdk.*|.*\.(?:pem|key|p12|pfx|keystore))$/i;
const marker = /-----BEGIN [A-Z ]*PRIVATE KEY-----|"(?:private_key|refresh_token|client_secret)"\s*:\s*"[^"]+"|aws_secret_access_key\s*=|(?:AKIA|ASIA)[A-Z0-9]{16}\b|github_pat_[A-Za-z0-9_]{60,}/i;
export function checkBrowserFiles(root) {
  if (lstatSync(root).isSymbolicLink()) throw Error('Linked web directory refused');
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (restricted.test(entry.name) || entry.isSymbolicLink())
      throw Error('Restricted file in web output: ' + path);
    if (entry.isDirectory()) checkBrowserFiles(path);
    else if (!entry.isFile() || marker.test(readFileSync(path, 'latin1')))
      throw Error('Possible credential in web output: ' + path);
  }
}
