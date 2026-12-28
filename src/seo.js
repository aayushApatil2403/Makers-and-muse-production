export const origin = 'https://makersandmuse.com';
const brand = 'Makers & Muse';
export const pages = {
  '/': ['Handmade Art, Ceramics & Gifts', 'Discover handmade paintings, ceramics, jewellery and gifts from independent artists. Explore their stories and shop original work at Makers & Muse.'],
  '/explore': ['Shop Handmade Art & Gifts', 'Browse handmade art, home decor and jewellery. Filter by category and price to find a piece for yourself or a gift for someone special.'],
  '/artists': ['Meet Independent Artists', 'Meet the makers behind the artwork. Explore artist profiles, creative journeys and handmade collections on Makers & Muse.'],
  '/about': ['About Makers & Muse', 'Learn how Makers & Muse connects independent artists with people who love handmade art and thoughtful gifts.'],
};

export function productPath({ id, title }) {
  const slug = title.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-')
    .slice(0, 64).replace(/^-+|-+$/g, '');
  return '/product/' + encodeURIComponent(id) + '/' + (slug || 'handmade-art');
}

export function metadata(path, products = [], artists = []) {
  const [section, id] = path.split('/').slice(1);
  let page = Object.hasOwn(pages, path) ? pages[path] : null;
  let image = origin + '/assets/products/hero-art.jpg';
  let schema;
  if (section === 'product') {
    const item = products.find(p => p.id === id && p.status === 'APPROVED');
    if (!item) return null;
    path = productPath(item);
    page = [item.title, item.description || item.title + ' by ' + item.artistName];
    // Uploaded media can use short-lived, signed S3 URLs. Never serialize them.
    const stable = /^\/assets\/products\/[a-z-]+\.jpg$/.test(item.image);
    if (stable) image = origin + item.image;
    if (Number.isSafeInteger(item.pricePaise) && item.pricePaise > 0) {
      schema = {
        '@context': 'https://schema.org', '@type': 'Product',
        name: item.title, description: page[1], url: origin + path,
        ...(stable && { image }),
        offers: {
          '@type': 'Offer', url: origin + path, priceCurrency: 'INR',
          price: (item.pricePaise / 100).toFixed(2),
          ...(typeof item.inStock === 'boolean' && {
            availability: 'https://schema.org/' + (item.inStock ? 'InStock' : 'OutOfStock'),
          }),
        },
      };
    }
  } else if (section === 'artists' && id) {
    const artist = artists.find(a => a.id === id && a.verified === true);
    if (!artist) return null;
    page = [artist.name, artist.bio || 'Explore handmade work by ' + artist.name + ' on Makers & Muse.'];
  } else if (path === '/') {
    schema = { '@context': 'https://schema.org', '@type': 'WebSite', name: brand, url: origin + '/' };
  }
  if (!page) return null;
  const title = path === '/' ? brand + ' | ' + page[0] : page[0] + ' | ' + brand;
  const description = page[1].replace(/\s+/g, ' ').trim().slice(0, 160);
  const url = origin + path;
  return { title, url, schema, tags: {
    description, 'og:title': title, 'og:description': description, 'og:url': url,
    'og:site_name': brand, 'og:type': section === 'product' ? 'product' : 'website',
    'og:image': image, 'twitter:card': 'summary_large_image',
    'twitter:title': title, 'twitter:description': description, 'twitter:image': image,
  }};
}
