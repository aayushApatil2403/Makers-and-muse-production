import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';

export default function WishlistPage() {
  const { products, wishlist, toggleWishlist, addToCart } = useStore();
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown-dark">Your Wishlist</h1>
          <p className="text-sm text-ink-muted mt-1">{saved.length} saved handmade treasure{saved.length === 1 ? '' : 's'}</p>
        </div>
        <Link to="/moodboard" className="mm-btn-secondary text-xs">
          Organise into Moodboard <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {saved.length === 0 ? (
        <div className="mm-card p-12 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-cream mx-auto flex items-center justify-center text-brown-warm">
            <Heart className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-brown-dark">Your wishlist is empty</h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Tap the heart on any painting, mug, or sculpture to keep it close for later gifting or room styling.
          </p>
          <Link to="/explore" className="mm-btn-primary mt-2">Explore Artworks</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {saved.map((product) => (
            <div key={product.id} className="mm-card overflow-hidden flex flex-col">
              <Link to={`/product/${product.id}`} className="aspect-square overflow-hidden bg-cream">
                <img src={product.image} alt={product.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
              </Link>
              <div className="p-4 flex-1 flex flex-col">
                <Link to={`/product/${product.id}`}>
                  <h3 className="font-serif text-xl font-semibold text-brown-dark truncate">{product.title}</h3>
                </Link>
                <p className="text-xs text-ink-muted">by {product.artistName}</p>
                <p className="text-sm font-semibold text-brown-dark mt-2">{formatCurrency(product.price)}</p>
                <div className="flex gap-2 mt-4 pt-3 border-t border-sand/50">
                  <button
                    onClick={() => addToCart(product, 1)}
                    className="mm-btn-primary flex-1 py-2 text-xs px-3"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                  </button>
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className="w-9 h-9 rounded-full border border-sand bg-cream text-[#8B4429] hover:bg-[#F3DFD5] flex items-center justify-center shrink-0"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
