import { productPath } from '../../seo';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';

export default function ProductCard({ product }) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const [imgErr, setImgErr] = useState(false);
  const isWished = wishlist.includes(product.id);

  return (
    <div className="group mm-card overflow-hidden flex flex-col transition-all duration-300 hover:shadow-elevated hover:-translate-y-1">
      <div className="relative aspect-square bg-cream/60 overflow-hidden">
        <Link to={productPath(product)} className="block w-full h-full">
          <img loading="lazy" decoding="async" src={imgErr ? '/assets/products/daisy-bloom.jpg' : product.image}
            alt={product.title}
            onError={() => setImgErr(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Wishlist floating button */}
        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-all ${
            isWished ? 'bg-brown-dark text-ivory' : 'bg-[#FFFDF9]/90 text-brown-dark hover:bg-[#FFFDF9]'
          }`}
        >
          <Heart className="w-4 h-4" fill={isWished ? 'currentColor' : 'none'} />
        </button>

        {product.discountPercent > 0 && (
          <span className="absolute top-3 left-3 rounded-full bg-cream/95 border border-sand/70 text-brown-dark text-[11px] font-medium px-2.5 py-0.5">
            {product.discountPercent}% OFF
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link to={productPath(product)} className="min-w-0">
            <h3 className="font-serif text-lg font-semibold text-brown-dark leading-snug truncate group-hover:text-brown-warm transition-colors">
              {product.title}
            </h3>
          </Link>
          <span className="inline-flex items-center gap-0.5 text-xs text-brown-warm shrink-0 mt-1">
            <Star className="w-3.5 h-3.5 fill-gold text-gold" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link to={`/artists/${product.artistId}`} className="text-xs text-ink-muted hover:text-brown-warm mt-0.5 truncate">
          by {product.artistName}
        </Link>

        <div className="mt-3 pt-2 flex items-center justify-between gap-2 border-t border-sand/40 mt-auto">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-semibold text-brown-dark">{formatCurrency(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-ink-muted line-through">{formatCurrency(product.originalPrice)}</span>
            )}
          </div>
          <button
            onClick={() => addToCart(product, 1)}
            className="inline-flex items-center gap-1 rounded-full bg-cream border border-sand px-3 py-1.5 text-xs font-medium text-brown-dark transition-colors hover:bg-brown-dark hover:text-ivory hover:border-brown-dark"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
