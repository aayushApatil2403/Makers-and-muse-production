import React, { useState } from 'react';
import { Gift, Package, Palette, PenLine, CheckCircle2, ShoppingCart, ArrowRight, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';

const BOXES = [
  { id: 'box-classic', name: 'Classic Linen Keepsake Box', capacity: 2, price: 299, desc: 'Ivory textured board box ideal for 2 gifts.' },
  { id: 'box-grand', name: 'Grand Botanical Hamper Box', capacity: 3, price: 449, desc: 'Deep rigid gift box with kraft tissue for 3 gifts.' },
  { id: 'box-heirloom', name: 'Artisan Pinewood Crate', capacity: 4, price: 699, desc: 'Reusable hand-sanded wood crate for 4 treasures.' },
];

const PACKAGING = [
  { id: 'pack-linen', name: 'Natural Linen Ribbon & Eucalyptus', price: 0, swatch: '#D8C7AE' },
  { id: 'pack-gold', name: 'Muted Gold Silk Tie & Wax Seal', price: 120, swatch: '#B58A52' },
  { id: 'pack-sage', name: 'Sage Cotton Wrap & Pressed Flowers', price: 90, swatch: '#C9D3B8' },
];

export default function GiftBoxBuilderPage() {
  const { products, addToCart, setSavedGiftBoxes, showToast } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedBox, setSelectedBox] = useState(BOXES[0]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedPack, setSelectedPack] = useState(PACKAGING[0]);
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState('');

  const eligible = products.filter((p) => p.approvalStatus === 'Approved');

  const toggleItem = (prod) => {
    setSelectedItems((prev) => {
      if (prev.some((i) => i.id === prod.id)) return prev.filter((i) => i.id !== prod.id);
      if (prev.length >= selectedBox.capacity) {
        showToast(`This box fits up to ${selectedBox.capacity} handmade pieces.`, 'neutral');
        return prev;
      }
      return [...prev, prod];
    });
  };

  const itemsTotal = selectedItems.reduce((sum, i) => sum + i.price, 0);
  const grandTotal = selectedBox.price + itemsTotal + selectedPack.price;

  const handleAddGiftBox = () => {
    const giftBox = {
      id: `giftbox-${Date.now()}`,
      title: `Custom Gift Box (${selectedBox.name})`,
      artistName: 'Curated Makers & Muse Studios',
      price: grandTotal,
      image: '/assets/products/gift-box.jpg',
      isGiftBox: true,
      meta: {
        box: selectedBox.name,
        packaging: selectedPack.name,
        ids: selectedItems.map(i=>i.id),
        items: selectedItems.map((i) => i.title),
        recipient,
        message,
      },
    };
    setSavedGiftBoxes((prev) => [giftBox, ...prev]);
    addToCart(giftBox, 1);
    navigate('/cart');
  };

  const steps = [
    { num: 1, label: 'Select Box', icon: Package },
    { num: 2, label: 'Pick Products', icon: Gift },
    { num: 3, label: 'Packaging', icon: Palette },
    { num: 4, label: 'Note & Preview', icon: PenLine },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <span className="mm-badge-gold mb-2">Mindful Gifting</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown-dark">Gift Box Builder</h1>
        <p className="text-sm text-ink-muted mt-2">
          Build a heartfelt handmade gift box in four simple steps—packed sustainably with botanical touches.
        </p>
      </div>

      {/* Stepper */}
      <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
        {steps.map((s) => {
          const Icon = s.icon;
          const active = step === s.num;
          const done = step > s.num;
          return (
            <button
              key={s.num}
              onClick={() => setStep(s.num)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium border transition-all ${
                active
                  ? 'bg-brown-dark text-ivory border-brown-dark shadow-pill'
                  : done
                  ? 'bg-sage text-sage-deep border-sage'
                  : 'bg-[#FFFDF9] text-ink-muted border-sand'
              }`}
            >
              {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
              {s.num}. {s.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-8">
          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {BOXES.map((box) => (
                <button
                  key={box.id}
                  onClick={() => {
                    setSelectedBox(box);
                    setSelectedItems((prev) => prev.slice(0, box.capacity));
                  }}
                  className={`text-left mm-card p-5 space-y-2 transition-all border-2 ${
                    selectedBox.id === box.id ? 'border-brown-dark bg-cream/60' : 'border-sand/60 hover:border-gold'
                  }`}
                >
                  <img src="/assets/products/gift-box.jpg" alt={box.name} className="w-full h-36 object-cover rounded-xl mb-2" />
                  <h3 className="font-serif text-xl font-semibold text-brown-dark">{box.name}</h3>
                  <p className="text-xs text-ink-muted">{box.desc}</p>
                  <div className="flex items-center justify-between pt-2">
                    <span className="mm-badge-cream">Up to {box.capacity} items</span>
                    <span className="text-sm font-semibold text-brown-dark">{formatCurrency(box.price)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-ink-muted">
                Selected <strong className="text-brown-dark">{selectedItems.length} / {selectedBox.capacity}</strong> handmade pieces for your {selectedBox.name}.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {eligible.slice(0, 9).map((prod) => {
                  const picked = selectedItems.some((i) => i.id === prod.id);
                  return (
                    <button
                      key={prod.id}
                      onClick={() => toggleItem(prod)}
                      className={`text-left mm-card p-3 transition-all border-2 ${
                        picked ? 'border-brown-dark bg-cream/70' : 'border-sand/50 hover:border-gold'
                      }`}
                    >
                      <div className="relative">
                        <img src={prod.image} alt={prod.title} className="w-full aspect-square object-cover rounded-xl" />
                        {picked && (
                          <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-brown-dark text-ivory flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4" />
                          </span>
                        )}
                      </div>
                      <p className="font-serif text-lg font-semibold text-brown-dark mt-2 truncate">{prod.title}</p>
                      <p className="text-xs text-brown-warm font-medium">{formatCurrency(prod.price)}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {PACKAGING.map((pack) => (
                <button
                  key={pack.id}
                  onClick={() => setSelectedPack(pack)}
                  className={`text-left mm-card p-5 space-y-3 border-2 transition-all ${
                    selectedPack.id === pack.id ? 'border-brown-dark bg-cream/60' : 'border-sand/60 hover:border-gold'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full border border-sand shadow-inner" style={{ backgroundColor: pack.swatch }} />
                  <h3 className="font-serif text-xl font-semibold text-brown-dark">{pack.name}</h3>
                  <p className="text-sm font-semibold text-brown-warm">
                    {pack.price === 0 ? 'Complimentary' : `+ ${formatCurrency(pack.price)}`}
                  </p>
                </button>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="mm-card p-6 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-brown-dark">Personalised Calligraphy Note</h2>
              <div>
                <label className="mm-label">Recipient Name</label>
                <input
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="e.g., Dear Ananya"
                  className="mm-input"
                />
              </div>
              <div>
                <label className="mm-label">Message Inside Box</label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write a warm note to be handwritten on cotton rag cardstock..."
                  className="mm-input resize-none"
                />
              </div>
              {(recipient || message) && (
                <div className="rounded-2xl bg-cream border border-sand p-5 text-center space-y-1">
                  <p className="font-script text-2xl text-brown-dark">{recipient || 'With warmth,'}</p>
                  <p className="font-serif italic text-base text-ink-muted">{message}</p>
                </div>
              )}
            </div>
          )}

          {/* Nav Controls */}
          <div className="flex items-center justify-between mt-6">
            <button
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="mm-btn-secondary disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>
            {step < 4 ? (
              <button onClick={() => setStep((s) => Math.min(4, s + 1))} className="mm-btn-primary">
                Next Step <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleAddGiftBox} disabled={selectedItems.length === 0} className="mm-btn-primary">
                <ShoppingCart className="w-4 h-4" /> Add Gift Box to Cart
              </button>
            )}
          </div>
        </div>

        {/* Live Preview Summary */}
        <aside className="lg:col-span-4 mm-card-cream p-6 space-y-4 sticky top-24">
          <h2 className="font-serif text-2xl font-semibold text-brown-dark">Gift Box Preview</h2>
          <img src="/assets/products/gift-box.jpg" alt="Gift box preview" className="w-full h-40 object-cover rounded-2xl border border-sand/60" />

          <div className="space-y-2 text-xs text-ink-muted border-b border-sand/60 pb-3">
            <div className="flex justify-between">
              <span className="font-medium text-brown-dark">{selectedBox.name}</span>
              <span>{formatCurrency(selectedBox.price)}</span>
            </div>
            <div className="flex justify-between">
              <span>{selectedPack.name}</span>
              <span>{selectedPack.price === 0 ? 'Free' : formatCurrency(selectedPack.price)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-brown-warm">Included Items ({selectedItems.length})</p>
            {selectedItems.length === 0 ? (
              <p className="text-xs text-ink-muted italic">No artworks selected yet — choose items in Step 2.</p>
            ) : (
              selectedItems.map((i) => (
                <div key={i.id} className="flex justify-between text-xs text-ink">
                  <span className="truncate pr-2">{i.title}</span>
                  <span className="font-medium">{formatCurrency(i.price)}</span>
                </div>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-sand/70 flex justify-between items-baseline">
            <span className="text-sm font-semibold text-brown-dark">Estimated Total</span>
            <span className="font-serif text-3xl font-semibold text-brown-dark">{formatCurrency(grandTotal)}</span>
          </div>

          <button
            onClick={handleAddGiftBox}
            disabled={selectedItems.length === 0}
            className="mm-btn-primary w-full"
          >
            <ShoppingCart className="w-4 h-4" /> Add Completed Box
          </button>
        </aside>
      </div>
    </div>
  );
}
