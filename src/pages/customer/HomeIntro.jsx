import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Palette, HeartHandshake, ShieldCheck, Gift } from 'lucide-react';
import { BotanicalCornerLeft } from '../../components/common/BotanicalDecor';
import { CATEGORIES } from '../../data/products/products';

const VALUE_PROPS = [
  { icon: Palette, title: 'Browse Art', desc: 'Explore unique handmade pieces' },
  { icon: HeartHandshake, title: 'Support Artists', desc: 'Empower independent creators' },
  { icon: ShieldCheck, title: 'Secure Shopping', desc: 'Protected buyer & refund policies' },
  { icon: Gift, title: 'Curated Gift Boxes', desc: 'Thoughtful handmade gifting made easy' },
];

export default function HomeIntro() {
  return (
    <>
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
    </>
  );
}
