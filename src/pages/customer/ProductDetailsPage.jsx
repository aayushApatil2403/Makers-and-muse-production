import {api} from '../../config/firebase';
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  Heart,
  ShieldCheck,
  RotateCcw,
  Award,
  Minus,
  Plus,
  Truck,
  Clock,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';
import ProductCard from '../../components/common/ProductCard';
import ArtistAvatar from '../../components/common/ArtistAvatar';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { showToast,products, artists, wishlist, toggleWishlist, addToCart } = useStore();
  const product = products.find((p) => p.id === id);
  const artist = artists.find((a) => a.id === product?.artistId);

  const [activeImage, setActiveImage] = useState(product?.image);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [customNote, setCustomNote] = useState('');
  const [openAccordion, setOpenAccordion] = useState('materials');

  useEffect(() => {
    setActiveImage(product?.image);
    setQty(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id, product?.image]);

  if (!product) return <div className="p-8 text-center">This product is unavailable. <Link className="underline" to="/explore">Continue browsing</Link></div>;

  const isWished = wishlist.includes(product.id);
  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const related = products.filter((p) => p.id !== product.id && p.approvalStatus === 'Approved').slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-ink-muted">
        <Link to="/" className="hover:text-brown-dark">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/explore" className="hover:text-brown-dark">Explore</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-brown-dark font-medium truncate">{product.title}</span>
      </div>

      {/* Main Layout matching Daisy Bloom reference screenshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Gallery: Vertical Thumbnails + Main Image */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          <div className="flex sm:flex-col gap-3 overflow-x-auto no-scrollbar sm:w-20 shrink-0">
            {gallery.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(img)}
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                  activeImage === img ? 'border-brown-dark shadow-sm' : 'border-sand/70 opacity-75 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`${product.title} view ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          <div className="flex-1 mm-card p-3 sm:p-4 bg-[#FFFBF5]">
            <div className="aspect-square rounded-2xl overflow-hidden bg-cream">
              <img src={activeImage || product.image} alt={product.title} className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        {/* Right Details Panel */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <span className="mm-badge-cream mb-2">{product.category} · {product.style}</span>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown-dark leading-tight">
              {product.title}
            </h1>
            <Link to={`/artists/${product.artistId}`} className="text-sm text-ink-muted hover:text-brown-warm mt-1 inline-block">
              by <span className="font-medium text-brown-dark underline underline-offset-4 decoration-sand">{product.artistName}</span>
            </Link>

            <div className="flex items-center gap-2 mt-3">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.round(product.rating) ? 'fill-gold text-gold' : 'text-sand'}`} />
                ))}
              </div>
              <span className="text-sm font-medium text-brown-dark">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-ink-muted">({product.reviewCount} reviews)</span>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-4xl font-semibold text-brown-dark">{formatCurrency(product.price)}</span>
            {typeof product.inStock === 'boolean' && (
              <span className="text-sm">{product.inStock ? 'In stock' : 'Out of stock'}</span>
            )}
            {product.originalPrice > product.price && (
              <>
                <span className="text-base text-ink-muted line-through">{formatCurrency(product.originalPrice)}</span>
                <span className="mm-badge-sage">{product.discountPercent}% OFF</span>
              </>
            )}
          </div>

          <p className="text-sm text-ink-muted leading-relaxed">{product.shortDescription}</p>

          {/* Optional Customisation note */}
          {product.customisationAvailable && (
            <div className="rounded-2xl bg-cream/70 border border-sand/60 p-3.5">
              <label className="mm-label mb-1">Personalisation / Custom Note (Optional)</label>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder={product.customisationOptions}
                className="mm-input bg-[#FFFDF9] text-xs py-2"
              />
              <button className="mm-btn-secondary" disabled={!customNote.trim()} onClick={async()=>{
                try{await api('/custom-requests',{productId:product.id,details:customNote});setCustomNote('');showToast('Request sent')}
                catch(e){showToast(e.message,'neutral')}
              }}>Request custom artwork</button>
            </div>
          )}

          {/* Quantity + Add to Cart + Wishlist */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center rounded-full border border-sand bg-[#FFFDF9] px-2 py-1.5 gap-3">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-7 h-7 rounded-full hover:bg-cream flex items-center justify-center text-brown-dark"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-5 text-center text-sm font-semibold text-brown-dark">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock || 10, q + 1))}
                className="w-7 h-7 rounded-full hover:bg-cream flex items-center justify-center text-brown-dark"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => addToCart({ ...product, meta: customNote ? { customNote } : null }, qty)}
              className="mm-btn-primary flex-1 min-w-[180px] py-3"
            >
              Add to Cart <Heart className="w-4 h-4" />
            </button>

            <button
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors ${
                isWished ? 'bg-brown-dark border-brown-dark text-ivory' : 'bg-[#FFFDF9] border-sand text-brown-dark hover:bg-cream'
              }`}
            >
              <Heart className="w-4 h-4" fill={isWished ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Trust Pills */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-sand/50 text-[11px] text-brown-warm">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 shrink-0" /> Secure Payment</span>
            <span className="inline-flex items-center gap-1.5"><RotateCcw className="w-4 h-4 shrink-0" /> Easy Returns</span>
            <span className="inline-flex items-center gap-1.5"><Award className="w-4 h-4 shrink-0" /> Trusted Artists</span>
          </div>

          {/* Delivery Info */}
          <div className="rounded-2xl bg-[#FFFDF9] border border-sand/60 p-4 space-y-2 text-xs text-ink-muted">
            <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-gold shrink-0" /> <strong className="text-brown-dark">Preparation Time:</strong> {product.preparationTime}</p>
            <p className="flex items-center gap-2"><Truck className="w-4 h-4 text-gold shrink-0" /> <strong className="text-brown-dark">Estimated Delivery:</strong> {product.estimatedDelivery}</p>
            <p className="flex items-center gap-2"><RotateCcw className="w-4 h-4 text-gold shrink-0" /> <strong className="text-brown-dark">Shipping:</strong> {product.shippingCharges === 0 ? 'Free Shipping' : formatCurrency(product.shippingCharges)}</p>
          </div>
        </div>
      </div>

      {/* Tabs & Accordion matching reference */}
      <div className="mm-card p-5 sm:p-8">
        <div className="flex flex-wrap gap-6 border-b border-sand/60 pb-3 mb-5">
          {[
            { id: 'description', label: 'Description' },
            { id: 'reviews', label: `Reviews (${product.reviews?.length || 0})` },
            { id: 'artist', label: 'Artist Info' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`text-sm font-semibold pb-3 -mb-[13px] border-b-2 transition-colors ${
                activeTab === t.id ? 'border-brown-dark text-brown-dark' : 'border-transparent text-ink-muted hover:text-brown-dark'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="space-y-4">
            <p className="text-sm text-ink leading-relaxed max-w-3xl">{product.description}</p>
            <div className="divide-y divide-sand/50 border-t border-sand/50 pt-2">
              {[
                { key: 'materials', label: 'Materials & Dimensions', body: `Materials: ${product.materials}. Dimensions: ${product.dimensions}.` },
                { key: 'customisation', label: 'Customisation Options', body: product.customisationAvailable ? product.customisationOptions : 'Ready-to-ship edition; gift note available at checkout.' },
                { key: 'returns', label: 'Return & Buyer Protection Eligibility', body: `${product.returnEligibility}. Defective, damaged, or incorrect orders (including custom items) are always protected.` },
              ].map((row) => (
                <div key={row.key} className="py-3">
                  <button
                    onClick={() => setOpenAccordion(openAccordion === row.key ? null : row.key)}
                    className="w-full flex items-center justify-between text-left text-sm font-semibold text-brown-dark"
                  >
                    {row.label}
                    <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === row.key ? 'rotate-180' : ''}`} />
                  </button>
                  {openAccordion === row.key && <p className="text-sm text-ink-muted mt-2 leading-relaxed">{row.body}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            {product.reviews?.length ? (
              product.reviews.map((rev) => (
                <div key={rev.id} className="rounded-2xl bg-cream/60 border border-sand/50 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm text-brown-dark">{rev.author}</p>
                    <span className="text-xs text-ink-muted">{rev.date}</span>
                  </div>
                  <div className="flex gap-0.5 my-1">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-gold text-gold" />
                    ))}
                  </div>
                  <p className="text-sm text-ink-muted">{rev.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-ink-muted">No written reviews yet for this piece. Be the first collector to share your experience!</p>
            )}
          </div>
        )}

        {activeTab === 'artist' && artist && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <ArtistAvatar name={artist.name} src={artist.avatar} size="xl" />
            <div className="space-y-1.5 flex-1">
              <h3 className="font-serif text-2xl font-semibold text-brown-dark">{artist.name}</h3>
              <p className="text-xs font-medium text-gold uppercase tracking-wider">{artist.studioName} · {artist.city}</p>
              <p className="text-sm text-ink-muted max-w-2xl">{artist.bio}</p>
              <Link to={`/artists/${artist.id}`} className="mm-btn-secondary py-2 px-4 text-xs mt-2">
                Visit Artist Studio
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Related Products */}
      <section>
        <h2 className="font-serif text-3xl font-semibold text-brown-dark mb-5">You may also adore</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
