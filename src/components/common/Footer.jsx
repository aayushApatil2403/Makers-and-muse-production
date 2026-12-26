import React from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { POLICIES_INDEX } from '../../policies/policiesData';
import { MARKETPLACE_CONFIG } from '../../config/marketplace';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-sand/70 bg-gradient-to-b from-ivory-deep to-cream/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="full" size="lg" />
            <p className="text-sm text-ink-muted leading-relaxed max-w-sm">
              A warm, curated marketplace celebrating independent Indian artists, handmade creators, and small creative studios. Every piece carries human craft, story, and quiet beauty.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <Link
                to="/policies/grievance-and-customer-support"
                className="w-9 h-9 rounded-full bg-[#FFFDF9] border border-sand flex items-center justify-center text-brown-warm hover:bg-brown-dark hover:text-ivory transition-colors"
                aria-label="Support"
              >
                <Mail className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Customer & Artist Links */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="font-serif text-lg font-semibold text-brown-dark">Customer</h4>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li><Link to="/" className="hover:text-brown-dark transition-colors">Home</Link></li>
              <li><Link to="/explore" className="hover:text-brown-dark transition-colors">Explore Artworks</Link></li>
              <li><Link to="/artists" className="hover:text-brown-dark transition-colors">Discover Artists</Link></li>
              <li><Link to="/wishlist" className="hover:text-brown-dark transition-colors">Wishlist</Link></li>
              <li><Link to="/moodboard" className="hover:text-brown-dark transition-colors">Moodboards</Link></li>
              <li><Link to="/gift-box" className="hover:text-brown-dark transition-colors">Gift Box Builder</Link></li>
              <li><Link to="/orders" className="hover:text-brown-dark transition-colors">My Orders</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <h4 className="font-serif text-lg font-semibold text-brown-dark">Artists &amp; Support</h4>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li><Link to="/signup" className="hover:text-brown-dark transition-colors">Become an Artist</Link></li>
              <li><Link to="/artist" className="hover:text-brown-dark transition-colors">Artist Dashboard</Link></li>
              <li><Link to="/policies/artist-and-seller-policy" className="hover:text-brown-dark transition-colors">Seller Guidelines</Link></li>
              <li><Link to="/admin" className="hover:text-brown-dark transition-colors">Admin Portal</Link></li>
              <li><Link to="/about" className="hover:text-brown-dark transition-colors">About Makers &amp; Muse</Link></li>
              <li><Link to="/policies/grievance-and-customer-support" className="hover:text-brown-dark transition-colors">Grievance Support</Link></li>
            </ul>
          </div>

        </div>

        {/* All 10 Legal Policy Links */}
        <div className="mt-10 pt-6 border-t border-sand/60">
          <p className="text-xs font-medium uppercase tracking-wider text-brown-warm mb-3">
            Shopping &amp; Artist Policies
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-muted">
            {POLICIES_INDEX.map((p) => (
              <Link key={p.slug} to={`/policies/${p.slug}`} className="hover:text-brown-dark underline-offset-4 hover:underline transition-colors">
                {p.title}
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-6 pt-5 border-t border-sand/50 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <p>
            © {MARKETPLACE_CONFIG.legal.copyrightYear} {MARKETPLACE_CONFIG.brandName}
          </p>
        </div>
      </div>
    </footer>
  );
}
