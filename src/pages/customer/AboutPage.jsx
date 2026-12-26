import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, Palette, ShieldCheck, ArrowRight } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="rounded-3xl bg-gradient-to-br from-[#FBF2E6] via-[#F7EADA] to-[#E9EFE0] border border-sand/70 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <BrandLogo variant="full" size="lg" to={null} />
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown-dark pt-2">
            Where Independent Makers Meet Mindful Homes
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Makers &amp; Muse connects independent Indian artists, studio potters, weavers, and small creative businesses directly with collectors who cherish slow craft over mass production.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/explore" className="mm-btn-primary">Explore Artworks <ArrowRight className="w-4 h-4" /></Link>
            <Link to="/signup" className="mm-btn-secondary">Join as an Artist</Link>
          </div>
        </div>
        <div className="lg:col-span-5">
          <img src="/assets/products/hero-art.jpg" alt="Handmade art studio" className="w-full h-72 object-cover rounded-3xl border border-sand shadow-soft" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: Palette, title: 'Authentic Craft Only', text: 'Every artwork is curated and reviewed for originality—no factory dropshipping or mass-produced stock.' },
          { icon: HeartHandshake, title: 'Fair 10% Proposed Fee', text: 'We propose a transparent 10% marketplace commission so independent studios keep the lion’s share of their work.' },
          { icon: ShieldCheck, title: 'Buyer & Artist Respect', text: 'Clear shop policies protect both artists’ copyright ownership and customers’ defect/refund rights.' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="mm-card p-6 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-cream flex items-center justify-center text-brown-warm">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-brown-dark">{item.title}</h2>
              <p className="text-sm text-ink-muted leading-relaxed">{item.text}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
