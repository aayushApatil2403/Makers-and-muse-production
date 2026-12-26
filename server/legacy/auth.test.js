import test from 'node:test';
import assert from 'node:assert/strict';
import { createApi } from './api.js';

test('account lifecycle and permissions', async t => {
  const api = createApi(':memory:');
  await new Promise(resolve => api.listen(0, '127.0.0.1', resolve));
  t.after(() => api.close());
  let cookie = '';
  async function call(path, data, status = 200) {
    const response = await fetch('http://127.0.0.1:' + api.address().port + '/api/auth/' + path, {
      method: !data ? 'GET' : path === 'profile' ? 'PATCH' : 'POST',
      headers: { cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    assert.equal(response.status, status);
    const header = response.headers.get('set-cookie');
    if (header) {
      assert.match(header, /HttpOnly; SameSite=Strict/);
      cookie = header.split(';')[0];
    }
    return (await response.json()).user;
  }
  const account = { fullName: 'Test Artist', email: 'Test@example.org', phone: '9876543210',
    role: 'artist', password: 'example password', acceptedTerms: true };
  await call('profile', {}, 401);
  await call('signup', { ...account, role: 'admin' }, 403);
  await call('signup', { ...account, acceptedTerms: false }, 400);
  const user = await call('signup', account, 201);
  assert.equal(user.hash, undefined);
  assert.deepEqual(await call('session'), user);
  await call('signup', account, 409);
  const edited = await call('profile', { name: 'Artist', city: 'Pune', role: 'admin' });
  assert.equal(edited.role, 'artist');
  const old = cookie;
  await call('logout', {});
  cookie = old;
  assert.equal(await call('session'), null);
  const login = { identifier: account.email, role: account.role, password: account.password };
  await call('login', { ...login, role: 'admin' }, 401);
  await call('login', { ...login, password: 'wrong password' }, 401);
  assert.deepEqual(await call('login', login), edited);
  assert.deepEqual(await call('login', { ...login, identifier: account.phone }), edited);
});
