import React, { useState } from 'react';
import { Plus, Trash2, Edit3, Check, ImagePlus, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function MoodboardPage() {
  const { moodboards, setMoodboards, products, wishlist, showToast } = useStore();
  const [selectedId, setSelectedId] = useState(moodboards[0]?.id || null);
  const [newBoardName, setNewBoardName] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [customImgUrl, setCustomImgUrl] = useState('');
  const [customCaption, setCustomCaption] = useState('');

  const activeBoard = moodboards.find((b) => b.id === selectedId) || moodboards[0];
  const savedProducts = products.filter((p) => wishlist.includes(p.id) || p.featured);

  const createBoard = (e) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    const id = `mb-${Date.now()}`;
    setMoodboards((prev) => [...prev, { id, title: newBoardName.trim(), items: [] }]);
    setSelectedId(id);
    setNewBoardName('');
    showToast('Moodboard created!');
  };

  const renameBoard = () => {
    if (!titleDraft.trim() || !activeBoard) return;
    setMoodboards((prev) => prev.map((b) => (b.id === activeBoard.id ? { ...b, title: titleDraft.trim() } : b)));
    setEditingTitle(false);
    showToast('Moodboard renamed');
  };

  const addProductToBoard = (product) => {
    if (!activeBoard) return;
    if (activeBoard.items.some((i) => i.id === product.id)) {
      showToast('Already on this moodboard', 'neutral');
      return;
    }
    setMoodboards((prev) =>
      prev.map((b) =>
        b.id === activeBoard.id
          ? { ...b, items: [...b.items, { id: product.id, title: product.title, image: product.image, type: 'product' }] }
          : b
      )
    );
    showToast(`Pinned "${product.title}"`);
  };

  const addInspirationImage = (e) => {
    e.preventDefault();
    if (!customImgUrl.trim() || !activeBoard) return;
    setMoodboards((prev) =>
      prev.map((b) =>
        b.id === activeBoard.id
          ? {
              ...b,
              items: [
                ...b.items,
                { id: `insp-${Date.now()}`, title: customCaption.trim() || 'Inspiration Swatch', image: customImgUrl.trim(), type: 'inspiration' },
              ],
            }
          : b
      )
    );
    setCustomImgUrl('');
    setCustomCaption('');
    showToast('Added inspiration image!');
  };

  const removeItem = (itemId) => {
    setMoodboards((prev) =>
      prev.map((b) => (b.id === activeBoard.id ? { ...b, items: b.items.filter((i) => i.id !== itemId) } : b))
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="mm-badge-gold mb-2"><Sparkles className="w-3 h-3" /> Room &amp; Gift Curation</span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown-dark">My Moodboards</h1>
          <p className="text-sm text-ink-muted mt-1">Pair paintings, ceramics, and colour inspirations side by side.</p>
        </div>

        <form onSubmit={createBoard} className="flex gap-2 w-full md:w-auto">
          <input
            type="text"
            value={newBoardName}
            onChange={(e) => setNewBoardName(e.target.value)}
            placeholder="New moodboard title..."
            className="mm-input rounded-full md:w-56"
          />
          <button type="submit" className="mm-btn-primary px-5 shrink-0">
            <Plus className="w-4 h-4" /> Create
          </button>
        </form>
      </div>

      {/* Board Tabs */}
      <div className="flex flex-wrap gap-2">
        {moodboards.map((board) => (
          <button
            key={board.id}
            onClick={() => {
              setSelectedId(board.id);
              setEditingTitle(false);
            }}
            className={`rounded-full px-4 py-2 text-xs font-medium border transition-colors ${
              activeBoard?.id === board.id
                ? 'bg-brown-dark text-ivory border-brown-dark'
                : 'bg-[#FFFDF9] text-brown-dark border-sand hover:bg-cream'
            }`}
          >
            {board.title} ({board.items.length})
          </button>
        ))}
      </div>

      {activeBoard && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Canvas */}
          <div className="lg:col-span-8 mm-card-cream p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              {editingTitle ? (
                <div className="flex items-center gap-2">
                  <input
                    value={titleDraft}
                    onChange={(e) => setTitleDraft(e.target.value)}
                    className="mm-input py-1.5 w-60"
                    autoFocus
                  />
                  <button onClick={renameBoard} className="mm-btn-primary py-1.5 px-3 text-xs">
                    <Check className="w-3.5 h-3.5" /> Save
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-3xl font-semibold text-brown-dark">{activeBoard.title}</h2>
                  <button
                    onClick={() => {
                      setTitleDraft(activeBoard.title);
                      setEditingTitle(true);
                    }}
                    className="p-1.5 rounded-full hover:bg-beige text-brown-warm"
                    aria-label="Rename moodboard"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              )}
              <button onClick={() => showToast('Moodboard saved to browser storage!')} className="mm-btn-secondary py-1.5 px-4 text-xs">
                Save Moodboard
              </button>
            </div>

            {activeBoard.items.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-sand p-12 text-center text-sm text-ink-muted">
                Pin saved artworks from the right panel or add an inspiration image URL below.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {activeBoard.items.map((item) => (
                  <div key={item.id} className="group relative rounded-2xl overflow-hidden bg-[#FFFDF9] border border-sand/70 shadow-card">
                    <div className="aspect-square overflow-hidden">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-2.5 flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-brown-dark truncate">{item.title}</p>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-[#8B4429] hover:bg-[#F3DFD5] p-1 rounded-full shrink-0"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Panel: Add Saved Products & Inspiration */}
          <div className="lg:col-span-4 space-y-5">
            <div className="mm-card p-5 space-y-3">
              <h3 className="font-serif text-xl font-semibold text-brown-dark">Add Saved Products</h3>
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {savedProducts.slice(0, 6).map((p) => (
                  <div key={p.id} className="flex items-center gap-3 p-2 rounded-xl bg-ivory-deep border border-sand/50">
                    <img src={p.image} alt={p.title} className="w-11 h-11 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-brown-dark truncate">{p.title}</p>
                      <p className="text-[11px] text-ink-muted">{p.category}</p>
                    </div>
                    <button onClick={() => addProductToBoard(p)} className="mm-btn-secondary py-1 px-2.5 text-[11px]">
                      <Plus className="w-3 h-3" /> Pin
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={addInspirationImage} className="mm-card p-5 space-y-3">
              <h3 className="font-serif text-xl font-semibold text-brown-dark inline-flex items-center gap-1.5">
                <ImagePlus className="w-4 h-4 text-gold" /> Add Inspiration Image
              </h3>
              <input
                type="url"
                value={customImgUrl}
                onChange={(e) => setCustomImgUrl(e.target.value)}
                placeholder="Paste image URL (https://...)"
                className="mm-input text-xs py-2"
              />
              <input
                type="text"
                value={customCaption}
                onChange={(e) => setCustomCaption(e.target.value)}
                placeholder="Short note (e.g. Oak shelf mood)"
                className="mm-input text-xs py-2"
              />
              <button type="submit" className="mm-btn-primary w-full py-2 text-xs">Add to Board</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
