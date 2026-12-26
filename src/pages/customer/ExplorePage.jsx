import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Heart, X } from 'lucide-react';
import ProductCard from '../../components/common/ProductCard';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';

export default function ExplorePage() {
  const { products, categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category');
  const initialQ = searchParams.get('q') || '';
  const initialSort = searchParams.get('sort') || 'newest';

  const [query, setQuery] = useState(initialQ);
  const [draftCategories, setDraftCategories] = useState(initialCat ? [initialCat] : []);
  const [draftMaxPrice, setDraftMaxPrice] = useState(5000);

  const [appliedCategories, setAppliedCategories] = useState(initialCat ? [initialCat] : []);
  const [appliedMaxPrice, setAppliedMaxPrice] = useState(5000);
  const [sortBy, setSortBy] = useState(initialSort);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    const c = searchParams.get('category');
    setQuery(q);
    if (c) {
      setDraftCategories([c]);
      setAppliedCategories([c]);
    }
  }, [searchParams]);

  const toggleDraft = (list, setter, val) => {
    setter(list.includes(val) ? list.filter((i) => i !== val) : [...list, val]);
  };

  const applyFilters = () => {
    setAppliedCategories(draftCategories);
    setAppliedMaxPrice(draftMaxPrice);
    setMobileFilterOpen(false);
  };

  const clearFilters = () => {
    setQuery('');
    setDraftCategories([]);
    setDraftMaxPrice(5000);
    setAppliedCategories([]);
    setAppliedMaxPrice(5000);
    setSearchParams({});
  };

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.approvalStatus === 'Approved');
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.artistName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }
    if (appliedCategories.length > 0) {
      list = list.filter((p) => appliedCategories.includes(p.category));
    }
    list = list.filter((p) => p.price <= appliedMaxPrice);

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'popular') list = [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    else list = [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));

    return list;
  }, [products, query, appliedCategories, appliedMaxPrice, sortBy]);

  const FilterPanel = () => (
    <div className="mm-card-cream p-5 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-semibold text-brown-dark">Filters</h2>
        <button onClick={clearFilters} className="text-xs font-medium text-brown-warm hover:underline">
          Clear All
        </button>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-brown-dark mb-3">Category</h3>
        <div className="space-y-2">
          {categories.map((cat) => (
            <label key={cat} className="flex items-center gap-2.5 text-sm text-ink cursor-pointer select-none">
              <input
                type="checkbox"
                checked={draftCategories.includes(cat)}
                onChange={() => toggleDraft(draftCategories, setDraftCategories, cat)}
                className="w-4 h-4 rounded accent-[#422719]"
              />
              <span>{cat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-brown-dark mb-2">Price Range</h3>
        <input
          type="range"
          min={500}
          max={5000}
          step={100}
          value={draftMaxPrice}
          onChange={(e) => setDraftMaxPrice(Number(e.target.value))}
          className="mm-slider w-full"
        />
        <div className="flex items-center justify-between text-xs font-medium text-brown-warm mt-2">
          <span>₹500</span>
          <span>Up to {formatCurrency(draftMaxPrice)}</span>
        </div>
      </div>

      <button onClick={applyFilters} className="mm-btn-primary w-full">
        Apply Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24">
          <FilterPanel />
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-brown-dark/40" onClick={() => setMobileFilterOpen(false)} />
            <div className="relative w-80 max-w-[85vw] bg-ivory h-full overflow-y-auto p-4 z-10">
              <div className="flex justify-end mb-2">
                <button onClick={() => setMobileFilterOpen(false)} className="p-1 text-brown-dark">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <FilterPanel />
            </div>
          </div>
        )}

        {/* Main Products Grid */}
        <div className="lg:col-span-9 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown-dark">Explore Artworks</h1>
              <p className="text-sm text-ink-muted mt-1 inline-flex items-center gap-1">
                Find pieces that speak to you <Heart className="w-3.5 h-3.5 fill-gold text-gold" />
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden mm-btn-secondary py-2 px-4 text-xs"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
              </button>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-full border border-sand bg-[#FFFDF9] px-4 py-2 text-xs font-medium text-brown-dark focus:outline-none focus:border-gold"
              >
                <option value="newest">Sort by: Newest</option>
                <option value="popular">Sort by: Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-ink-muted absolute left-4 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by artwork title, artist name, category, or mood..."
              className="mm-input pl-11 rounded-full"
            />
          </div>

          {/* Active Filter Pills */}
          {(appliedCategories.length > 0 || appliedMaxPrice < 5000) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {appliedCategories.map((c) => (
                <span key={c} className="mm-badge-cream">{c}</span>
              ))}
              {appliedMaxPrice < 5000 && (
                <span className="mm-badge-sage">Max {formatCurrency(appliedMaxPrice)}</span>
              )}
              <button onClick={clearFilters} className="text-brown-warm underline ml-1">Reset</button>
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="mm-card p-12 text-center">
              <p className="font-serif text-2xl text-brown-dark">No matching artworks found</p>
              <p className="text-sm text-ink-muted mt-1">Try widening your price range or clearing selected filters.</p>
              <button onClick={clearFilters} className="mm-btn-primary mt-5">Clear Filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
