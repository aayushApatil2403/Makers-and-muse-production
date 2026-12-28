import { test } from 'node:test';
import assert from 'node:assert/strict';
import { metadata, productPath } from '../src/seo.js';

const item = {
  id: 'ABC_1', title: 'Leaf & Sky / Print', status: 'APPROVED',
  image: 'https://example.invalid/photo?signature=private',
  description: 'A botanical print', pricePaise: 12450, inStock: false,
};

test('old and descriptive links resolve to the same public product', () => {
  const path = productPath(item);
  assert.equal(path, '/product/ABC_1/leaf-sky-print');
  const page = metadata('/product/ABC_1', [item]);
  assert.deepEqual(metadata(path, [item]), page);
  assert.equal(page.url, 'https://makersandmuse.com' + path);
  assert.equal(page.schema.offers.price, '124.50');
  assert.equal(page.schema.offers.availability, 'https://schema.org/OutOfStock');
  assert.ok(!JSON.stringify(page).includes('signature'));
  assert.equal(productPath({ id: 'p', title: 'कला' }), '/product/p/handmade-art');
});

test('private, unapproved and missing records get no public metadata', () => {
  for (const path of ['/admin', '/artist', '/login', '/checkout', '/account', '/product/x']) {
    assert.equal(metadata(path), null);
  }
  assert.equal(metadata('/product/ABC_1', [{ ...item, status: 'PENDING' }]), null);
  assert.equal(metadata('/artists/x', [], [{ id: 'x', verified: false }]), null);
  assert.ok(metadata('/artists'));
});
