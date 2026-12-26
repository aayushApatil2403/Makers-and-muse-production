import React from 'react';
import { BotanicalCornerLeft, BotanicalCornerRight } from './BotanicalDecor';
import { MARKETPLACE_CONFIG } from '../../config/marketplace';

const PORTAL_THEMES = {
  customer: {
    bg: 'bg-gradient-to-br from-[#FFF9F2] via-[#F9EDE0] to-[#EFE1D0]',
    ring: 'bg-[#EEDCC7]/75',
    barTrack: 'bg-sand/60',
    barFill: 'from-[#633B24] via-[#B58A52] to-[#422719]',
    eyebrow: 'Handmade Marketplace',
    caption: 'Curating artworks crafted with soul…',
  },
  auth: {
    bg: 'bg-gradient-to-br from-[#FFF8F0] via-[#F6E9DA] to-[#EADACA]',
    ring: 'bg-[#E8D5BC]/70',
    barTrack: 'bg-sand/60',
    barFill: 'from-[#422719] via-[#B58A52] to-[#633B24]',
    eyebrow: 'Welcome Back',
    caption: 'Preparing your Makers & Muse space…',
  },
  artist: {
    bg: 'bg-gradient-to-br from-[#FCF5EC] via-[#F3E7D8] to-[#E6ECDC]',
    ring: 'bg-[#DDE3D0]/80',
    barTrack: 'bg-sand/70',
    barFill: 'from-[#5A6A4A] via-[#B58A52] to-[#633B24]',
    eyebrow: 'Artist Studio',
    caption: 'Opening your creative workspace…',
  },
  admin: {
    bg: 'bg-gradient-to-br from-[#FBF3E8] via-[#F2E5D5] to-[#E4D3BF]',
    ring: 'bg-[#E4CBB0]/75',
    barTrack: 'bg-sand/70',
    barFill: 'from-[#422719] via-[#8B5A34] to-[#B58A52]',
    eyebrow: 'Admin Console',
    caption: 'Preparing marketplace overview…',
  },
};

export default function BrandLoader({ portal = 'customer', exiting = false, durationMs = 1000 }) {
  const theme = PORTAL_THEMES[portal] || PORTAL_THEMES.customer;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Makers & Muse"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 overflow-hidden transition-all duration-500 ${theme.bg} ${
        exiting ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle botanical framing */}
      <BotanicalCornerLeft className="w-40 sm:w-52 h-60 sm:h-72 absolute -left-4 bottom-0 opacity-40" />
      <BotanicalCornerRight className="w-36 sm:w-48 h-48 sm:h-60 absolute -right-4 top-0 opacity-35" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
        {/* Soft glowing halo behind exact spotless logo */}
        <div className="relative flex items-center justify-center mb-5">
          <div className={`absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full blur-2xl animate-splash-halo ${theme.ring}`} />
          <div className="relative animate-logo-intro mm-logo-sheen rounded-2xl px-4 py-2">
            <img
              src={MARKETPLACE_CONFIG.logoPath}
              alt="Makers & Muse"
              className="h-24 sm:h-28 w-auto object-contain select-none"
            />
          </div>
        </div>

        {/* Portal eyebrow */}
        <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-brown-warm mb-1.5">
          {theme.eyebrow}
        </span>

        {/* Theme-matched progress bar */}
        <div className={`w-48 sm:w-56 h-1.5 rounded-full overflow-hidden mt-3 ${theme.barTrack}`}>
          <div
            style={{ '--mm-loader-ms': `${durationMs}ms` }}
            className={`h-full w-full rounded-full bg-gradient-to-r ${theme.barFill} animate-loader-bar`}
          />
        </div>

        {/* Caption with delicate animated dots */}
        <p className="text-xs sm:text-sm text-ink-muted mt-3.5 inline-flex items-center gap-1.5 font-serif italic text-base">
          <span>{theme.caption}</span>
          <span className="inline-flex items-center gap-1 pt-0.5" aria-hidden="true">
            <span className="w-1 h-1 rounded-full bg-brown-warm animate-dot-1" />
            <span className="w-1 h-1 rounded-full bg-gold animate-dot-2" />
            <span className="w-1 h-1 rounded-full bg-brown-dark animate-dot-3" />
          </span>
        </p>
      </div>
    </div>
  );
}
