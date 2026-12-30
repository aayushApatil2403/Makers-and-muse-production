import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkBrowserFiles, checkClientEnv } from '../scripts/browser-boundary.mjs';

test('only known public client settings pass and errors omit values', () => {
  checkClientEnv({ VITE_FIREBASE_PROJECT_ID: 'demo-mam', VITE_ENABLE_PUSH: 'false' });
  for (const key of ['VITE_SECRET', 'VITE_API_URL_EXTRA', 'VITE_FIREBASE_API_KEY', 'VITE_API_URL']) {
    assert.throws(() => checkClientEnv({ [key]: 'https://name:hidden@example.invalid' }),
      e => e.message.includes(key) && !e.message.includes('hidden'));
  }
});

test('reject credential files and private material in web assets', t => {
  const dir = mkdtempSync(join(tmpdir(), 'mam-demo-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'index.html'), '<main>demo-mam</main>');
  checkBrowserFiles(dir);
  for (const [file, data] of [
    ['.env.production.local', ''], ['gha-creds-example.json', '{}'],
    ['app.js', '-----BEGIN PRIVATE KEY-----'], ['config.json', '{"private_key":"hidden"}'],
  ]) {
    writeFileSync(join(dir, file), data);
    assert.throws(() => checkBrowserFiles(dir), e => !e.message.includes('hidden'));
    rmSync(join(dir, file));
  }
});
