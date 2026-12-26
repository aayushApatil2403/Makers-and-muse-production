import { api } from '../../config/firebase';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Lock,
  Plus,
  ArrowRight,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { MARKETPLACE_CONFIG, formatCurrency } from '../../config/marketplace';

export default function CheckoutPage() {
  const {
    cart,
    addresses,
    setAddresses,
    getCartTotals,
    flush,
    clearCart,
    appliedCoupon,
  } = useStore();
  const { user } = useAuth();

  const [selectedAddressId, setSelectedAddressId] = useState(
    addresses[0]?.id || null,
  );
  const [addingAddress, setAddingAddress] = useState(false);
  const [addrForm, setAddrForm] = useState({
    name: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [deliveryMethod, setDeliveryMethod] = useState('standard');
  const [utr, setUtr] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const attempt = React.useRef({});
  const [placedOrder, setPlacedOrder] = useState(null);

  const totals = getCartTotals(deliveryMethod);
  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  const handleSaveAddress = (e) => {
    e.preventDefault();
    const newAddr = { ...addrForm, id: `addr-${Date.now()}` };
    setAddresses((prev) => [...prev, newAddr]);
    setSelectedAddressId(newAddr.id);
    setAddingAddress(false);
    setAddrForm({
      name: '',
      phone: '',
      line1: '',
      city: '',
      state: '',
      pincode: '',
    });
  };

  async function handlePlaceOrder() {
    if (!user || !selectedAddress) return setError('Sign in, save an address.');
    setBusy(true);
    try {
      await flush();
      const fingerprint = JSON.stringify([
        cart.map((i) => [i.id, i.qty]),
        selectedAddress.id,
        deliveryMethod,
        appliedCoupon?.code,
      ]);
      if (attempt.current.fingerprint !== fingerprint)
        attempt.current = { fingerprint, id: crypto.randomUUID() };
      setPlacedOrder(
        await api('/orders', {
          requestId: attempt.current.id,
          expectedTotal: totals.paise,
          coupon: appliedCoupon?.code,
          items: cart.map(({ id, qty }) => ({ id, qty })),
          addressId: selectedAddress.id,
          delivery: deliveryMethod,
          acceptedTerms: agreedTerms,
        }),
      );
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (placedOrder)
    return (
      <main className="mm-card max-w-lg mx-auto my-10 p-8 space-y-4">
        <h1 className="font-serif text-3xl">
          SBI UPI · {formatCurrency(placedOrder.total / 100)}
        </h1>
        <p>
          Order {placedOrder.id} · {placedOrder.payment}
        </p>
        {placedOrder.payment === 'AWAITING_PAYMENT' ? (
          <>
            <img
              src={placedOrder.settings.qr}
              alt="Merchant QR"
              className="w-52 mx-auto"
            />
            <p>
              Pay {placedOrder.settings.merchant} at {placedOrder.settings.upi}{' '}
              by {new Date(placedOrder.deadline).toLocaleString()}. Check the
              recipient and amount in your UPI app.
            </p>
            <input
              className="mm-input"
              value={utr}
              onChange={(e) => setUtr(e.target.value)}
              placeholder="12-digit UTR"
            />
            <button
              className="mm-btn-primary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const result = await api(
                    '/orders/' + placedOrder.id + '/submissions',
                    { utr },
                  );
                  setPlacedOrder({ ...placedOrder, ...result });
                  clearCart();
                  setError('');
                } catch (e) {
                  setError(e.message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              Submit for manual review
            </button>
          </>
        ) : (
          <p>
            Submitted for manual bank verification. Payment has not yet been
            confirmed.
          </p>
        )}
        <p role="alert">{error}</p>
      </main>
    );

  const currentStep = agreedTerms ? 3 : 2;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top 3-Step Stepper matching Checkout reference */}
      <div className="max-w-xl mx-auto flex items-center justify-between relative">
        <div className="absolute top-4 left-8 right-8 h-0.5 bg-sand -z-0" />
        {[
          { num: 1, label: 'Shipping' },
          { num: 2, label: 'Payment' },
          { num: 3, label: 'Confirmation' },
        ].map((s) => (
          <div
            key={s.num}
            className="relative z-10 flex flex-col items-center gap-1.5 bg-ivory px-3"
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold border transition-colors ${
                currentStep >= s.num
                  ? 'bg-brown-dark text-ivory border-brown-dark'
                  : 'bg-[#FFFDF9] text-ink-muted border-sand'
              }`}
            >
              {s.num < currentStep ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                s.num
              )}
            </div>
            <span className="text-xs font-medium text-brown-dark">
              {s.label}
            </span>
          </div>
        ))}
      </div>

      <p role="alert">{error}</p>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Details Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Address */}
          <div className="mm-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-brown-dark">
                Shipping Address
              </h2>
              <button
                onClick={() => setAddingAddress((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-brown-warm hover:text-brown-dark"
              >
                <Plus className="w-3.5 h-3.5" /> Add New Address
              </button>
            </div>

            {addingAddress && (
              <form
                onSubmit={handleSaveAddress}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-cream/60 border border-sand"
              >
                <input
                  required
                  placeholder="Full Name"
                  value={addrForm.name}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, name: e.target.value })
                  }
                  className="mm-input py-2 text-xs"
                />
                <input
                  required
                  placeholder="Mobile Number"
                  value={addrForm.phone}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, phone: e.target.value })
                  }
                  className="mm-input py-2 text-xs"
                />
                <input
                  required
                  placeholder="Street Address / Landmark"
                  value={addrForm.line1}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, line1: e.target.value })
                  }
                  className="mm-input py-2 text-xs sm:col-span-2"
                />
                <input
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, city: e.target.value })
                  }
                  className="mm-input py-2 text-xs"
                />
                <input
                  required
                  placeholder="State"
                  value={addrForm.state}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, state: e.target.value })
                  }
                  className="mm-input py-2 text-xs"
                />
                <input
                  required
                  placeholder="Pincode"
                  value={addrForm.pincode}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, pincode: e.target.value })
                  }
                  className="mm-input py-2 text-xs"
                />
                <button type="submit" className="mm-btn-primary py-2 text-xs">
                  Save Address
                </button>
              </form>
            )}

            <div className="space-y-2.5">
              {addresses.map((addr) => (
                <label
                  key={addr.id}
                  className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-colors ${
                    selectedAddressId === addr.id
                      ? 'bg-cream/80 border-brown-dark'
                      : 'bg-[#FFFDF9] border-sand/70 hover:bg-cream/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    checked={selectedAddressId === addr.id}
                    onChange={() => setSelectedAddressId(addr.id)}
                    className="mt-1 accent-[#422719]"
                  />
                  <div className="text-sm">
                    <p className="font-semibold text-brown-dark">
                      {addr.name} ·{' '}
                      <span className="font-normal text-ink-muted">
                        {addr.phone}
                      </span>
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {addr.line1}, {addr.city}, {addr.state} {addr.pincode}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Delivery Method */}
          <div className="mm-card p-6 space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-brown-dark inline-flex items-center gap-2">
              <Truck className="w-5 h-5 text-brown-warm" /> Delivery Method
            </h2>
            <div className="space-y-2.5">
              {[
                {
                  id: 'standard',
                  label: 'Standard Delivery (5–7 business days)',
                  fee: getCartTotals('standard').shipping,
                },
                {
                  id: 'express',
                  label:
                    'Express Delivery (2–3 business days, where serviceable)',
                  fee: getCartTotals('express').shipping,
                },
              ].map((m) => (
                <label
                  key={m.id}
                  className={`flex items-center justify-between gap-3 p-4 rounded-2xl border cursor-pointer ${
                    deliveryMethod === m.id
                      ? 'bg-cream/80 border-brown-dark'
                      : 'bg-[#FFFDF9] border-sand/70'
                  }`}
                >
                  <span className="flex items-center gap-3 text-sm text-brown-dark font-medium">
                    <input
                      type="radio"
                      name="delivery"
                      checked={deliveryMethod === m.id}
                      onChange={() => setDeliveryMethod(m.id)}
                      className="accent-[#422719]"
                    />
                    {m.label}
                  </span>
                  <span className="text-sm font-semibold text-brown-dark">
                    {totals.configured ? formatCurrency(m.fee) : 'Unavailable'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <section className="mm-card p-6">
            SBI UPI with manual bank verification. Review the final amount
            before paying. Never share your PIN.
          </section>
        </div>

        {/* Right Order Summary */}
        <aside className="lg:col-span-5 mm-card-cream p-6 space-y-5 sticky top-24">
          <h2 className="font-serif text-2xl font-semibold text-brown-dark">
            Order Summary
          </h2>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1 border-b border-sand/60 pb-4">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-14 h-14 rounded-xl object-cover border border-sand/60 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-brown-dark truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-ink-muted">Qty {item.qty}</p>
                </div>
                <span className="text-sm font-semibold text-brown-dark">
                  {formatCurrency(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm border-b border-sand/60 pb-4">
            <div className="flex justify-between text-ink-muted">
              <span>Subtotal</span>
              <span>{formatCurrency(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Delivery Charges</span>
              <span>
                {totals.shipping === 0
                  ? 'Free'
                  : formatCurrency(totals.shipping)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>{formatCurrency(totals.taxes)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-sage-deep">
                <span>Discount</span>
                <span>- {formatCurrency(totals.discount)}</span>
              </div>
            )}
          </div>

          <div className="flex justify-between items-baseline">
            <span className="font-semibold text-brown-dark">
              Estimated amount
            </span>
            <span className="font-serif text-3xl font-semibold text-brown-dark">
              {totals.configured
                ? formatCurrency(totals.total)
                : 'Checkout unavailable'}
            </span>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-ink-muted cursor-pointer">
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              className="mt-0.5 accent-[#422719]"
            />
            <span>
              I agree to the{' '}
              <Link
                to="/policies/terms-and-conditions"
                className="underline text-brown-warm"
              >
                Terms &amp; Conditions
              </Link>
              ,{' '}
              <Link
                to="/policies/return-and-refund-policy"
                className="underline text-brown-warm"
              >
                Return &amp; Refund Policy
              </Link>
              , and{' '}
              <Link
                to="/policies/privacy-policy"
                className="underline text-brown-warm"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          <button
            onClick={handlePlaceOrder}
            disabled={
              busy || !totals.configured || !agreedTerms || cart.length === 0
            }
            className="mm-btn-primary w-full py-3"
          >
            Reserve and view QR <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-[11px] text-ink-muted flex items-center justify-center gap-1.5">
            <Lock className="w-3.5 h-3.5" /> Manual bank verification
          </p>
        </aside>
      </div>
    </div>
  );
}
