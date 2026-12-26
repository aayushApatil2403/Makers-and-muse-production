import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, Tag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';
import ProductCard from '../../components/common/ProductCard';

export default function CartPage() {
  const {
    cart,
    products,
    updateCartQty,
    removeFromCart,
    getCartTotals,
    commissionRate,
    appliedCoupon,
    setAppliedCoupon,
    applyCouponCode,
  } = useStore();
  const [couponInput, setCouponInput] = useState('');
  const navigate = useNavigate();

  const totals = getCartTotals();
  const interests=new Set(cart.map(i=>products.find(p=>p.id===i.id)?.category));
  const recommended = products
    .filter((p) => p.approvalStatus === 'Approved' && !cart.some((c) => c.id === p.id))
    .sort((a,b)=>Number(interests.has(b.category))-Number(interests.has(a.category)))
    .slice(0, 4);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    if (await applyCouponCode(couponInput)) setCouponInput('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown-dark">
          Your Cart <span className="text-ink-muted font-normal text-3xl">({cart.reduce((s, i) => s + i.qty, 0)} items)</span>
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="mm-card p-12 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-cream mx-auto flex items-center justify-center text-brown-warm">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-brown-dark">Your cart is waiting for art</h2>
          <p className="text-sm text-ink-muted">Explore paintings, handmade mugs, or curate a custom gift box.</p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/explore" className="mm-btn-primary">Explore Artworks</Link>
            <Link to="/gift-box" className="mm-btn-secondary">Build Gift Box</Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Cart Items matching reference */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div key={item.id} className="mm-card p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-24 h-24 rounded-2xl object-cover bg-cream border border-sand/60 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link to={item.isGiftBox ? '/gift-box' : `/product/${item.id}`}>
                    <h3 className="font-serif text-2xl font-semibold text-brown-dark truncate hover:text-brown-warm">
                      {item.title}
                    </h3>
                  </Link>
                  <p className="text-xs text-ink-muted mt-0.5">by {item.artistName}</p>
                  {item.meta?.items && (
                    <p className="text-[11px] text-brown-warm mt-1">
                      Includes: {item.meta.items.join(', ')}
                    </p>
                  )}
                  <p className="text-base font-semibold text-brown-dark mt-2">{formatCurrency(item.price)}</p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="inline-flex items-center rounded-full border border-sand bg-ivory-deep px-2 py-1 gap-2.5">
                    <button
                      onClick={() => updateCartQty(item.id, -1)}
                      className="w-6 h-6 rounded-full hover:bg-beige flex items-center justify-center text-brown-dark"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-semibold text-brown-dark">{item.qty}</span>
                    <button
                      onClick={() => updateCartQty(item.id, 1)}
                      className="w-6 h-6 rounded-full hover:bg-beige flex items-center justify-center text-brown-dark"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="w-9 h-9 rounded-full hover:bg-[#F3DFD5] text-ink-muted hover:text-[#8B4429] flex items-center justify-center transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary matching reference */}
          <aside className="lg:col-span-4 mm-card-cream p-6 space-y-5 sticky top-24">
            <h2 className="font-serif text-3xl font-semibold text-brown-dark">Order Summary</h2>

            {/* Coupon Box */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-3" />
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Try MUSE10"
                  className="mm-input pl-8 py-2 text-xs rounded-full bg-[#FFFDF9]"
                />
              </div>
              <button type="submit" className="mm-btn-secondary py-2 px-4 text-xs">Apply</button>
            </form>
            {appliedCoupon && (
              <div className="flex items-center justify-between text-xs bg-sage/60 text-sage-deep rounded-xl px-3 py-1.5">
                <span>Coupon <strong>{appliedCoupon.code}</strong> applied</span>
                <button onClick={() => setAppliedCoupon(null)} className="underline">Remove</button>
              </div>
            )}

            <div className="space-y-2.5 text-sm border-b border-sand/60 pb-4">
              <div className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span className="font-medium text-brown-dark">{formatCurrency(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span>Shipping Charges</span>
                <span className="font-medium text-brown-dark">{!totals.configured?'Unavailable':totals.shipping === 0 ? 'Free' : formatCurrency(totals.shipping)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-sage-deep">
                  <span>Discount</span>
                  <span className="font-medium">- {formatCurrency(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-muted text-xs">
                <span>Estimated tax</span>
                <span>{!totals.configured ? 'Unavailable' : formatCurrency(totals.taxes)}</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline">
              <span className="text-base font-semibold text-brown-dark">Estimated total</span>
              <span className="font-serif text-3xl font-semibold text-brown-dark">{totals.configured?formatCurrency(totals.total):'Unavailable'}</span>
            </div>

            <button onClick={() => navigate('/checkout')} className="mm-btn-primary w-full py-3">
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-ink-muted text-center">
              Protected by our <Link to="/policies/return-and-refund-policy" className="underline">Return &amp; Refund Policy</Link>.
            </p>
          </aside>
        </div>
      )}

      {/* You may also like */}
      <section className="space-y-5 pt-4">
        <h2 className="font-serif text-3xl font-semibold text-brown-dark">You may also like</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recommended.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
