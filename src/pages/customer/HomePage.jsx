import { productPath } from "../../seo";
import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Palette,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Star,
  Gift,
  Quote,
} from 'lucide-react';
import { BotanicalCornerLeft } from '../../components/common/BotanicalDecor';
import ProductCard from '../../components/common/ProductCard';
import ArtistAvatar from '../../components/common/ArtistAvatar';
import { useStore } from '../../context/StoreContext';
import { CATEGORIES } from '../../data/products/products';

const VALUE_PROPS = [
  { icon: Palette, title: 'Browse Art', desc: 'Explore unique handmade pieces' },
  { icon: HeartHandshake, title: 'Support Artists', desc: 'Empower independent creators' },
  { icon: ShieldCheck, title: 'Secure Shopping', desc: 'Protected buyer & refund policies' },
  { icon: Gift, title: 'Curated Gift Boxes', desc: 'Thoughtful handmade gifting made easy' },
];

export default function HomePage() {
  const { products, artists } = useStore();
  const approvedProducts = products.filter((p) => p.approvalStatus === 'Approved');
  const featuredProducts = approvedProducts.filter((p) => p.featured).slice(0, 4);
  const trendingProducts = approvedProducts.filter((p) => p.trending).slice(0, 4);
  const recentProducts = [...approvedProducts].reverse().slice(0, 4);
  const giftPicks = approvedProducts.filter((p) => p.category === 'Handmade Gifts' || p.price <= 2300).slice(0, 3);

  return (
    <div className="overflow-hidden">
      {/* HERO SECTION matching attached reference screenshot */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FBF2E6] via-[#F8EBDD] to-[#EFE0CE] border border-sand/70 shadow-soft">
          <BotanicalCornerLeft className="w-40 h-56 absolute -left-6 bottom-0 hidden sm:block z-0" />

          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Copy */}
            <div className="lg:col-span-6 px-6 sm:px-10 lg:px-14 py-12 lg:py-16 relative z-10 flex flex-col justify-center animate-fade-up">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF9]/85 border border-sand px-3.5 py-1 text-xs font-medium text-brown-warm mb-5 w-fit">
                Curated Handmade Marketplace
              </span>
              <h1 className="font-serif text-5xl sm:text-6xl xl:text-[66px] font-semibold text-brown-dark leading-[1.03] tracking-tight">
                Discover
                <br />
                Handmade Art
              </h1>
              <p className="mt-4 text-base sm:text-lg text-ink-muted max-w-md leading-relaxed">
                Support Artists. Own Something Unique. Every painting, vessel, and keepsake carries the quiet warmth of human hands.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/explore" className="mm-btn-primary px-7 py-3 text-sm">
                  Explore Now <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/gift-box" className="mm-btn-secondary px-6 py-3 text-sm">
                  <Gift className="w-4 h-4" /> Build Gift Box
                </Link>
              </div>
            </div>

            {/* Right Hero Image — full bleed edge-to-edge fit with zero gaps */}
            <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[380px] lg:min-h-[470px] overflow-hidden">
              <img
                src="/assets/products/hero-art.jpg"
                srcSet={import.meta.env.PROD ? '/hero-small.webp 576w, /hero-large.webp 1152w' : undefined}
                sizes="(min-width: 1024px) 50vw, 100vw"
                fetchpriority="high"
                alt="Handmade ceramic vase with dried daisies next to a framed botanical leaf painting"
                className="w-full h-full object-cover object-center lg:rounded-l-[120px] block"
              />
            </div>
          </div>
        </div>

        {/* 4 Feature Pills directly below Hero */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
          {VALUE_PROPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3.5 rounded-2xl bg-[#FFFDF9]/90 border border-sand/70 shadow-card px-4 py-3.5 hover:border-gold/60 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-cream flex items-center justify-center shrink-0 text-brown-warm">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-sans text-sm font-semibold text-brown-dark">{item.title}</h3>
                  <p className="text-xs text-ink-muted truncate">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SHOP BY CATEGORY matching reference screenshot */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-brown-dark">Shop by Category</h2>
            <p className="text-sm text-ink-muted mt-1">Explore handcrafted collections crafted in small studio batches</p>
          </div>
          <Link to="/explore" className="text-sm font-medium text-brown-warm hover:text-brown-dark inline-flex items-center gap-1 shrink-0">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/explore?category=${encodeURIComponent(cat.name)}`}
              className="group mm-card overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated"
            >
              <div className="aspect-[4/3] overflow-hidden bg-cream">
                <img
                  loading="lazy" decoding="async" src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="py-2.5 px-2 text-center bg-[#FFFDF9]">
                <span className="text-sm font-medium text-brown-dark group-hover:text-brown-warm">{cat.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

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

    </div>
  );
}
