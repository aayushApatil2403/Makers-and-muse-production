import React from 'react';
import { Link } from 'react-router-dom';
import { MARKETPLACE_CONFIG } from '../../config/marketplace';

/**
 * Displays the exact spotless Makers & Muse logo (star & shadow removed).
 * Includes a subtle one-time entrance + soft golden sheen animation on mount.
 */
export default function BrandLogo({
  variant = 'full',
  to = '/',
  size = 'md',
  animate = true,
  className = '',
}) {
  const sizes = {
    sm: { full: 'h-10', mark: 'h-8', text: 'text-lg' },
    md: { full: 'h-12', mark: 'h-9', text: 'text-xl' },
    lg: { full: 'h-16', mark: 'h-11', text: 'text-2xl' },
    xl: { full: 'h-24', mark: 'h-14', text: 'text-3xl' },
  };
  const s = sizes[size] || sizes.md;

  const animClass = animate ? 'animate-logo-intro mm-logo-sheen' : '';

  const content =
    variant === 'mark' ? (
      <span className={`inline-flex items-center gap-1 select-none rounded-lg transition-transform duration-300 hover:scale-[1.02] ${animClass} ${className}`}>
        <img
          src="/assets/logo/makers-muse-mark.png?v=2"
          alt="Makers & Muse"
          className={`${s.mark} w-auto object-contain shrink-0`}
        />
        <span className={`font-serif font-semibold tracking-tight text-brown-dark whitespace-nowrap leading-none ${s.text}`}>
          Makers &amp; Muse
        </span>
      </span>
    ) : (
      <span className={`inline-flex items-center justify-center select-none rounded-lg transition-transform duration-300 hover:scale-[1.02] ${animClass} ${className}`}>
        <img
          src={MARKETPLACE_CONFIG.logoPath}
          alt="Makers & Muse"
          className={`${s.full} w-auto object-contain select-none`}
        />
      </span>
    );

  if (!to) return content;
  return (
    <Link to={to} className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-lg">
      {content}
    </Link>
  );
}
