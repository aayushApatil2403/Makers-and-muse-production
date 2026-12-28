import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { metadata } from '../seo';

export default function RouteMetadata() {
  const { pathname } = useLocation();
  const { products, artists } = useStore();
  useEffect(() => {
    const page = metadata(pathname.replace(/\/+$/, '') || '/', products, artists);
    document.head.querySelectorAll('[data-seo]').forEach(node => node.remove());
    document.title = page?.title || 'Makers & Muse';
    function add(tag, attrs, text) {
      const node = document.createElement(tag);
      node.dataset.seo = '';
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      if (text) node.textContent = text;
      document.head.append(node);
    }
    if (!page) {
      add('meta', { name: 'robots', content: 'noindex' });
      return;
    }
    add('link', { rel: 'canonical', href: page.url });
    for (const [key, content] of Object.entries(page.tags)) {
      add('meta', { [key.startsWith('og:') ? 'property' : 'name']: key, content });
    }
    if (page.schema) add('script', { type: 'application/ld+json' }, JSON.stringify(page.schema));
  }, [pathname, products, artists]);
  return null;
}
