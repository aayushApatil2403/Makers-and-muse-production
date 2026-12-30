import chrome from '@sparticuz/chromium';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
assert.notEqual(process.env.NODE_ENV, 'production');
assert.equal(process.env.GCLOUD_PROJECT, 'demo-mam');
const cwd = process.cwd();
const { auth, db, local } = await import(cwd + '/server/build/firebase.js');
assert(local);
const { app } = await import(cwd + '/server/build/api.js');
const { createServer } = await import(
  cwd + '/node_modules/vite/dist/node/index.js'
);
const vite = await createServer({
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
});
const server = app.listen(3001, '127.0.0.1');
await vite.listen();
let browser, page;
try {
  browser = await chromium.launch({
    args: chrome.args.filter((a) => a !== '--single-process'),
    executablePath: await chrome.executablePath(),
    headless: true,
  });
  const errors = [];
  const url = 'http://127.0.0.1:5173';
  async function visit(path) {
    page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.setDefaultTimeout(45000);
    await page.route('**/*', (r) =>
      new URL(r.request().url()).hostname === '127.0.0.1'
        ? r.continue()
        : r.abort(),
    );
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error('Page error', e.message);
    });
    await page.goto(url + path);
    await page.getByText('Reject Optional', { exact: true }).first().click();
  }
  const btn = (name) => page.getByRole('button', { name, exact: true });
  const input = (name) => page.getByPlaceholder(name, { exact: true });
  const password = 'test-only-12345';
  const verify = auth.verifyIdToken.bind(auth);
  let adminUid;
  auth.verifyIdToken = async (...args) => {
    const identity = await verify(...args);
    return identity.uid === adminUid
      ? {
          ...identity,
          admin: true,
          firebase: { ...identity.firebase, sign_in_second_factor: 'totp' },
        }
      : identity;
  };

  if (process.argv.includes('--checkout')) {
    const { checkout } = await import('./checkout.mjs');
    await checkout({
      db,
      auth,
      login: async (role, number) => {
        const person = await auth.createUser({
          email: role + '@example.org',
          emailVerified: true,
          phoneNumber: '+165055500' + number,
          password,
        });
        if (role === 'admin') adminUid = person.uid;
        await db
          .doc('users/' + person.uid)
          .set({
            name: 'Demo ' + role,
            email: person.email,
            phone: person.phoneNumber,
            role,
            permissions:
              role === 'admin'
                ? ['payments', 'orders', 'products', 'reports']
                : [],
          });
        await visit('/login');
        await input('you@example.com').fill(person.email);
        await input('Enter password').fill(password);
        await btn('Login').click();
        await page.waitForURL(url + (role === 'admin' ? '/admin' : '/'));
        return page;
      },
      btn,
      input,
    });
    assert.deepEqual(errors, []);
  } else {
    await visit('/explore');
    for (const width of [1366, 390]) {
      await page.setViewportSize({ width, height: 844 });
      if (width === 390) await btn('Filters').click();
      const paintings = page.getByRole('checkbox', { name: 'Paintings' });
      await paintings.waitFor();
      await btn('Category').click();
      assert.equal(await paintings.count(), 0);
      await btn('Category').click();
      await paintings.check();
      await page.getByRole('checkbox', { name: 'Ceramics' }).check();
      assert.ok(await paintings.isChecked());
      await btn('Apply Filters').click();
      await btn('Reset').waitFor();
      assert.deepEqual(new URL(page.url()).searchParams.getAll('category'), ['Paintings', 'Ceramics']);
      await btn('Reset').click();
      await btn('Reset').waitFor({ state: 'hidden' });
      assert.equal(new URL(page.url()).searchParams.has('category'), false);
    }
    await page.close();
    console.log('PASS desktop and mobile category selection, apply and reset');
    await visit('/');
    let release;
    const delayed = new Promise(resolve => { release = resolve; });
    await page.route('**/api/v1/products', async route => {
      await delayed;
      await route.continue();
    });
    await page.goto(url + '/');
    try {
      await page.getByText('Loading artworks…').waitFor();
      await page.getByRole('link', { name: 'Explore Now' }).click({ trial: true, timeout: 1000 });
      assert.equal(await page.getByText('Featured Artworks').count(), 0);
    } finally {
      release();
    }
    await page.getByText('Featured Artworks').waitFor();
    await page.close();
    console.log('PASS homepage navigation available before product response');
    await visit('/signup');
    await page.getByText('Artist / Seller', { exact: true }).click();
    await page.getByText('Artist agreement', { exact: true }).click();
    assert.doesNotMatch(
      await page.locator('body').innerText(),
      /GSTIN|company registration/i,
    );
    await input('Your full name').fill('Test Artist');
    assert.equal(await page.locator('input[type=tel]').count(), 0);
    await input('you@example.com').fill('artist@example.org');
    await input('Min. 8 chars').fill(password);
    await input('Repeat password').fill(password);
    await page.locator('form input[type=checkbox]').nth(1).check();
    await btn('Create Artist Account').click();
    assert.equal(
      await page
        .locator('input[name=artistAgreement]')
        .evaluate((e) => e.validity.valueMissing),
      true,
    );
    await page.locator('input[name=artistAgreement]').check();
    await btn('Create Artist Account').click();
    await btn('Refresh').waitFor();
    const artist = await auth.getUserByEmail('artist@example.org');
    await auth.updateUser(artist.uid, { emailVerified: true });
    await btn('Refresh').click();
    await page.waitForURL(url + '/artist');
    assert.equal(
      (await db.doc('users/' + artist.uid).get()).get('role'),
      'artist',
    );
    console.log('PASS artist signup, email verification, agreement and dashboard');
    await page.close();
    const user = await auth.createUser({
      email: 'buyer@example.org',
      emailVerified: true,
      phoneNumber: '+16505550010',
      password,
    });
    await db
      .doc('users/' + user.uid)
      .set({ name: 'Buyer', role: 'customer', phone: user.phoneNumber });
    await db.doc('orders/browserTest').set({
      uid: user.uid,
      address: { name: 'Test' },
      items: [
        {
          id: 'print',
          title: 'Blue print',
          artistId: artist.uid,
          price: 3000,
          qty: 1,
        },
      ],
      total: 3000,
      status: 'CONFIRMED',
      payment: 'VERIFIED',
      createdAt: new Date(),
      fulfilment: { one: 'Delivered' },
    });
    await visit('/login');
    await input('you@example.com').fill(user.email);
    await input('Enter password').fill(password);
    await btn('Login').click();
    await page.waitForURL(url + '/');
    await page.goto(url + '/orders');
    await btn('Delivered').click();
    await btn('Return or get help').click();
    await page.locator('select[name=itemId]').selectOption('print');
    await page.getByLabel('What happened?').fill('Wrong print');
    await btn('Submit Request').click();
    await page.getByText(/Reference #/).waitFor();
    await page.reload();
    await page.getByText(/Reference #/).waitFor();
    assert.equal(
      (await db.collection('complaints').get()).docs[0].get('itemTitle'),
      'Blue print',
    );
    console.log(
      'PASS returning buyer, order filters, return request and persistence',
    );
    await page.goto(url + '/policies/return-and-refund-policy');
    await page
      .getByText('Changed your mind?', { exact: true })
      .last()
      .waitFor();
    assert.deepEqual(errors, []);
    console.log('PASS return policy');
    await page.close();
    const paths = {
      customer:
        'explore artists wishlist moodboard gift-box cart notifications account about orders messages',
      artist:
        'products products/new orders custom-requests earnings profile verification notifications settings support messages',
      admin:
        'customers artists product-approval finance payments orders commissions complaints coupons chat reviews reports categories settings support',
    };
    let number = 11;
    for (const [role, routes] of Object.entries(paths)) {
      const user = await auth.createUser({
        email: role + '-routes@example.org',
        emailVerified: true,
        phoneNumber: '+165055500' + number++,
        password,
      });
      if (role === 'admin') adminUid = user.uid;
      await db.doc('users/' + user.uid).set({
        name: 'Test ' + role,
        email: user.email,
        role,
        phone: user.phoneNumber,
        permissions:
          role === 'admin'
            ? 'products users artists chat orders payments reports finance refunds settlements complaints settings audit categories coupons files:complaint'.split(
                ' ',
              )
            : [],
      });
      await visit('/login');
      page.on('response', (r) => {
        if (r.url().includes('/api/v1/') && r.status() >= 400)
          errors.push(['HTTP', r.status(), r.url()]);
      });
      await input('you@example.com').fill(user.email);
      await input('Enter password').fill(password);
      await btn('Login').click();
      const base = role === 'customer' ? '' : '/' + role;
      await page.waitForURL(url + (base || '/'));
      for (const width of [1366, 390]) {
        await page.setViewportSize({ width, height: 844 });
        for (const route of ['', ...routes.split(' ')]) {
          const path = base + (route ? '/' + route : '') || '/';
          await page.evaluate((p) => {
            history.pushState({ idx: 1 }, '', p);
            dispatchEvent(new PopStateEvent('popstate'));
          }, path);
          await page.waitForTimeout(600);
          await page.waitForFunction(
            () =>
              document.body.innerText.length > 20 &&
              !document.body.innerText.startsWith('Loading…'),
            null,
            { timeout: 12000 },
          );
          if (path === '/admin')
            await page
              .getByText('Welcome back, Admin!', { exact: true })
              .waitFor();
          if (path === '/artist/verification' && width === 390) {
            const proof = page.getByLabel('Upload Identity & Studio Proof');
            await proof.waitFor();
            await page.getByLabel('Artist description').waitFor();
            await page.getByLabel('Artwork samples (required)').waitFor();
            assert.ok(await btn('Submit Verification Request').isDisabled());
            for (const mobileWidth of [320, 390]) {
              await page.setViewportSize({ width: mobileWidth, height: 844 });
              const fits = await proof.evaluate((input) => {
                const bounds = input.getBoundingClientRect();
                const card = input.parentElement.getBoundingClientRect();
                return bounds.left >= card.left && bounds.right <= card.right &&
                  document.documentElement.scrollWidth <= window.innerWidth;
              });
              assert.ok(fits, 'Verification upload exceeds its container at ' + mobileWidth);
            }
          }
          const state = await page.evaluate(() => [
            location.pathname,
            document.querySelector('h1')?.innerText,
            document.documentElement.scrollWidth > innerWidth + 5,
          ]);
          console.log(width, path, ...state);
          if (path !== state[0] || state[2]) errors.push([width, path, state]);
          if (role === 'customer' && route === 'messages' && width === 1366) {
            await btn('Contact support').click();
            await input('Write a message…').fill('Test support message');
            await btn('Send').click();
            await page
              .getByText('Test support message', { exact: true })
              .first()
              .waitFor();
          }
          if (role === 'admin' && route === 'chat' && width === 1366) {
            await page
              .getByText('Test support message', { exact: true })
              .first()
              .click();
            await input('Send an administrative note...').fill('Test reply');
            await btn('Send').click();
            await page
              .getByText('Test reply', { exact: true })
              .first()
              .waitFor();
          }
        }
      }
      await page.close();
    }
    console.log('RESULTS', JSON.stringify(errors));
    assert.deepEqual(errors, []);
  }
} catch (e) {
  console.error(
    e.message,
    await page
      ?.locator('body')
      .innerText()
      .catch(() => ''),
  );
  process.exitCode = 1;
} finally {
  await browser?.close();
  await vite.close();
  server.close();
  await db.terminate();
}
