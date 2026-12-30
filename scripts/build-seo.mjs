import { checkBrowserFiles } from './browser-boundary.mjs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import sharp from 'sharp';
import { loadEnv } from 'vite';
import { metadata, pages, origin, productPath } from '../src/seo.js';

const env = loadEnv('production', process.cwd(), 'VITE_');
const template = await readFile('dist/index.html', 'utf8');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function render(page) {
  const tags = Object.entries(page.tags).map(([key, value]) =>
    '<meta data-seo ' + (key.startsWith('og:') ? 'property' : 'name') +
    '="' + key + '" content="' + escape(value) + '">');
  tags.push('<link data-seo rel="canonical" href="' + escape(page.url) + '">');
  if (page.schema) tags.push('<script data-seo type="application/ld+json">' +
    JSON.stringify(page.schema).replaceAll('<', '\\u003c') + '</script>');
  return template.replace(/<title>.*?<\/title>/, () =>
    '<title>' + escape(page.title) + '</title>\n    ' + tags.join('\n    '));
}

// Match the initial public catalog available to a visitor. Never fetch during demo tests.
async function catalog(resource) {
  if (env.VITE_LOCAL_ONLY === 'true' || env.VITE_API_URL !== 'https://api.makersandmuse.com') return [];
  try {
    const response = await fetch(env.VITE_API_URL + '/api/v1/' + resource,
      { redirect: 'error', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw Error('Unavailable');
    const rows = await response.json();
    return rows.filter(row => /^[a-zA-Z0-9_-]{1,128}$/.test(row.id));
  } catch {
    console.warn('Skipping ' + resource + ' previews because the public API is unavailable.');
    return [];
  }
}
const [products, artists] = await Promise.all([catalog('products'), catalog('artists')]);
const paths = [
  ...Object.keys(pages),
  ...products.filter(p => p.status === 'APPROVED').map(productPath),
  ...artists.filter(a => a.verified === true).map(a => '/artists/' + a.id),
];
await writeFile('dist/app.html', template);
for (const path of paths) {
  const file = path === '/' ? 'dist/index.html' : 'dist' + path + '.html';
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, render(metadata(path, products, artists)));
}
const urls = paths.map(path => '  <url><loc>' + escape(origin + path) + '</loc></url>');
await writeFile('dist/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls, '</urlset>', '',
].join('\n'));
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n');
for (const [name, width] of [['small', 576], ['large', 1152]]) {
  await sharp('public/assets/products/hero-art.jpg').resize(width).webp({ quality: 83 })
    .toFile('dist/hero-' + name + '.webp');
}
checkBrowserFiles('dist');
console.log('Generated search metadata for ' + paths.length + ' public pages.');
