import assert from 'node:assert/strict';
export async function checkout({ db, login, btn, input }) {
  await db.doc('users/studio').set({ role: 'artist', name: 'Studio' });
  await db.doc('artistVerifications/studio').set({ approved: true });
  await db.doc('artistProfiles/studio').set({ verified: true, name: 'Studio' });
  await db
    .doc('products/print')
    .set({
      artistId: 'studio',
      title: 'Test print',
      description: 'Test artwork',
      category: 'Paintings',
      pricePaise: 12000,
      status: 'APPROVED',
      stock: 3,
    });
  await db.doc('inventory/print').set({ available: 3, reserved: 0 });
  await db
    .doc('marketplaceSettings/checkout')
    .set({
      merchant: 'Test merchant',
      upi: 'test-only',
      qr: 'https://example.invalid/qr',
      standard: 500,
      express: 1000,
      freeAt: 50000,
      commissionBps: 1000,
      taxBps: 500,
    });
  const buyer = await login('customer', 21);
  const navigate = (page, path) =>
    page.evaluate((p) => {
      history.pushState({ idx: 1 }, '', p);
      dispatchEvent(new PopStateEvent('popstate'));
    }, path);
  await navigate(buyer, '/product/print');
  await btn('Add to Cart').click();
  await navigate(buyer, '/cart');
  await btn('Proceed to Checkout').click();
  await btn('Add New Address').click();
  for (const [field, value] of Object.entries({
    'Full Name': 'Test Buyer',
    'Mobile Number': '9999999999',
    'Street Address / Landmark': 'Test road',
    City: 'Pune',
    State: 'MH',
    Pincode: '411001',
  }))
    await input(field).fill(value);
  await btn('Save Address').click();
  await buyer.locator('input[name=delivery]').nth(1).check();
  await buyer.locator('aside input[type=checkbox]').check();
  await btn('Reserve and view QR').click();
  await input('12-digit UTR').fill('101010101010');
  const rows = await db.collection('orders').get();
  assert.equal(rows.size, 1);
  const order = rows.docs[0];
  assert.equal(order.get('total'), 13600);
  await btn('Submit for manual review').click();
  await buyer.getByText(/Submitted for manual bank verification/).waitFor();
  assert.equal((await order.ref.get()).get('payment'), 'PAYMENT_UNDER_REVIEW');
  console.log(
    'PASS mobile checkout, express shipping, tax, reservation and manual submission',
  );
  await buyer.close();
  const admin = await login('admin', 22);
  await admin.setViewportSize({ width: 1366, height: 844 });
  await navigate(admin, '/admin/payments');
  await input('Reference from bank').fill('101010101010');
  await input('Bank credit in paise').fill('13600');
  await admin.locator('[name=checkedBank]').check();
  const response = admin.waitForResponse(
    (r) =>
      r.url().endsWith('/admin/payments/' + order.id) &&
      r.request().method() === 'POST',
  );
  await btn('VERIFIED').click();
  assert.equal((await response).status(), 200);
  assert.equal((await order.ref.get()).get('payment'), 'VERIFIED');
  const earnings = await db.collection('artistEarnings').get();
  assert.equal(earnings.docs[0].get('amount'), 10800);
  assert.equal(earnings.docs[0].get('commission'), 1200);
  console.log(
    'PASS synthetic bank reference, operator confirmation and artist earnings',
  );
}
