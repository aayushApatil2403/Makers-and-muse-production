import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Trash2, Edit3 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';
import StatusBadge from '../../components/common/StatusBadge';

export default function ArtistProductsPage() {
  const { products, deleteProduct, updateProduct } = useStore();
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? products : products.filter((p) => p.approvalStatus === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold text-brown-dark">My Products</h1>
          <p className="text-sm text-ink-muted mt-1">Manage your handmade catalogue and track approval status.</p>
        </div>
        <Link to="/artist/products/new" className="mm-btn-primary">
          <PlusCircle className="w-4 h-4" /> Add Product
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'Approved', 'Pending', 'Rejected'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium border ${
              filter === tab ? 'bg-brown-dark text-ivory border-brown-dark' : 'bg-[#FFFDF9] text-brown-dark border-sand hover:bg-cream'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="mm-card overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[640px]">
          <thead className="bg-cream/80 text-xs uppercase tracking-wider text-brown-warm">
            <tr>
              <th className="p-4">Artwork</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand/50">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-ivory-deep/60">
                <td className="p-4 flex items-center gap-3">
                  <img loading="lazy" decoding="async" src={p.image} alt={p.title} className="w-11 h-11 rounded-xl object-cover border border-sand/60" />
                  <span className="font-medium text-brown-dark">{p.title}</span>
                </td>
                <td className="p-4 text-ink-muted">{p.category}</td>
                <td className="p-4 font-semibold text-brown-dark">{formatCurrency(p.price)}</td>
                <td className="p-4 text-ink-muted">{p.stock}</td>
                <td className="p-4"><StatusBadge status={p.approvalStatus} /></td>
                <td className="p-4 text-right">
                  <div className="inline-flex gap-1.5">
                    <button
                      onClick={() => {
                        const value = window.prompt('New price in rupees for approval', String(p.price));
                        if (value === null || Number(value) === p.price) return;
                        if (!/^\d+(\.\d{1,2})?$/.test(value) || Number(value) <= 0) return window.alert('Enter a positive price with up to two decimal places.');
                        updateProduct(p.id, { price: Number(value) });
                      }}
                      className="p-2 rounded-full hover:bg-cream text-brown-warm"
                      title="Edit price and request approval"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteProduct(p.id)}
                      className="p-2 rounded-full hover:bg-[#F3DFD5] text-[#8B4429]"
                      title="Archive product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
