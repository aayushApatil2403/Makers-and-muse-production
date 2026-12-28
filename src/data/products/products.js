export const CATEGORIES = [
  { name: 'Paintings', image: '/assets/products/daisy-bloom.jpg' },
  { name: 'Ceramics', image: '/assets/products/terracotta-vase.jpg' },
  { name: 'Jewellery', image: '/assets/products/beeswax-candle-set.jpg' },
  { name: 'Home Decor', image: '/assets/products/leaf-whispers.jpg' },
  { name: 'Handmade Gifts', image: '/assets/products/gift-box.jpg' },
  { name: 'Sculptures', image: '/assets/products/sculpture.jpg' },
];

export const STYLES = ['Minimal', 'Traditional', 'Modern', 'Abstract', 'Botanical'];

// Keep browsing and listing available before the first category is configured.
export const DEFAULT_CATEGORY_NAMES = CATEGORIES.map(({ name }) => name);
