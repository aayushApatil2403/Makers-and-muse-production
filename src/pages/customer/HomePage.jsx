import { productPath } from "../../seo";
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import HomeIntro from './HomeIntro';
import ProductCard from '../../components/common/ProductCard';
import ArtistAvatar from '../../components/common/ArtistAvatar';
import { useStore } from '../../context/StoreContext';

export default function HomePage() {
  const { products, artists, ready } = useStore();
  const approvedProducts = products.filter((p) => p.approvalStatus === 'Approved');
  const featuredProducts = approvedProducts.filter((p) => p.featured).slice(0, 4);
  const trendingProducts = approvedProducts.filter((p) => p.trending).slice(0, 4);
  const recentProducts = [...approvedProducts].reverse().slice(0, 4);
  const giftPicks = approvedProducts.filter((p) => p.category === 'Handmade Gifts' || p.price <= 2300).slice(0, 3);

  return (
    <div className="overflow-hidden">
      <HomeIntro />
      {!ready ? <p role="status" className="p-8 text-center">Loading artworks…</p> : <>
      {/* FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown-dark">Featured Artworks</h2>
            <p className="text-sm text-ink-muted mt-1">Handpicked favourites celebrating texture, calm hues, and fine craft</p>
          </div>
          <Link to="/explore" className="text-sm font-medium text-brown-warm hover:text-brown-dark inline-flex items-center gap-1 shrink-0">
            Explore All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* PERSONALISED GIFT RECOMMENDATIONS + GIFT BOX CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#F7EADA] via-[#F2E2CE] to-[#E9EFE0] border border-sand/70 shadow-soft p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="mm-badge-gold">Personalised Gifting</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown-dark leading-tight">
                Curate a Custom Handmade Gift Box
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                Pick a keepsake linen box, select handmade treasures, choose botanical ribbon wrapping, and add a handwritten note card—preview your box before adding to cart.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link to="/gift-box" className="mm-btn-primary">
                  Start Building <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/moodboard" className="mm-btn-secondary">
                  Create Moodboard
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {giftPicks.map((item) => (
                <Link
                  key={item.id}
                  to={productPath(item)}
                  className="bg-[#FFFDF9] rounded-2xl p-2.5 border border-sand/70 shadow-card hover:-translate-y-1 transition-transform"
                >
                  <img loading="lazy" decoding="async" src={item.image} alt={item.title} className="w-full aspect-square object-cover rounded-xl" />
                  <p className="font-serif text-base font-semibold text-brown-dark mt-2 truncate px-1">{item.title}</p>
                  <p className="text-xs text-brown-warm px-1 pb-1">₹{item.price.toLocaleString('en-IN')}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TRENDING HANDMADE PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown-dark">Trending Handmade Pieces</h2>
            <p className="text-sm text-ink-muted mt-1">Most wishlisted and loved by collectors this season</p>
          </div>
          <Link to="/explore?sort=popular" className="text-sm font-medium text-brown-warm hover:text-brown-dark inline-flex items-center gap-1 shrink-0">
            See Trending <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {trendingProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* FEATURED ARTISTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown-dark">Meet the Featured Artists</h2>
            <p className="text-sm text-ink-muted mt-1">Independent studios pouring patience and personality into every creation</p>
          </div>
          <Link to="/artists" className="text-sm font-medium text-brown-warm hover:text-brown-dark inline-flex items-center gap-1 shrink-0">
            All Artists <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {artists.slice(0, 4).map((artist) => (
            <Link
              key={artist.id}
              to={`/artists/${artist.id}`}
              className="mm-card p-5 text-center flex flex-col items-center hover:shadow-elevated hover:-translate-y-1 transition-all"
            >
              <ArtistAvatar name={artist.name} src={artist.avatar} size="xl" />
              <h3 className="font-serif text-xl font-semibold text-brown-dark mt-3">{artist.name}</h3>
              <p className="text-xs font-medium text-gold uppercase tracking-wider mt-0.5">{artist.studioName}</p>
              <p className="text-xs text-ink-muted mt-2 line-clamp-2">{artist.bio}</p>
              <div className="mt-4 pt-3 border-t border-sand/50 w-full flex items-center justify-between text-xs text-brown-warm">
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-gold text-gold" /> {artist.rating}
                </span>
                <span>{artist.specialty}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* RECENTLY ADDED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown-dark">Recently Added</h2>
            <p className="text-sm text-ink-muted mt-1">Freshly arrived from kilns, easels, and worktables</p>
          </div>
          <Link to="/explore?sort=newest" className="text-sm font-medium text-brown-warm hover:text-brown-dark inline-flex items-center gap-1 shrink-0">
            View Newest <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recentProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      </>}
    </div>
  );
}
