import {upload} from '../../config/files';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { DEFAULT_CATEGORY_NAMES, STYLES } from '../../data/products/products';

export default function ArtistProductFormPage() {
  const { addProduct, configuredCategories: categories, showToast } = useStore();
  const [photo,setPhoto]=useState(null);
  const [saving,setSaving]=useState(false);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: '',
    style: STYLES[0],
    description: '',

    price: 1499,
    originalPrice: 1899,
    materials: '',
    dimensions: '',
    stock: 5,
    preparationTime: '3–4 business days',
    shippingCharges: 50,
    customisationAvailable: true,
    customisationOptions: 'Gift note or colour preference on request',
    returnEligibility: '7-day return eligible; full defect protection',
  });

  const choices = categories.length ? categories : DEFAULT_CATEGORY_NAMES;
  const category = choices.includes(form.category) ? form.category : choices[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(saving)return;
    setSaving(true);
    try{
      const imageId=await upload(photo,'product');
      const saved=await addProduct({...form,category,imageId,stock:Number(form.stock),price:Number(form.price),originalPricePaise:Number(form.originalPrice)*100});
      if(saved)navigate('/artist/products');
    }catch(e){showToast(e.message,'neutral')}finally{setSaving(false)}
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-brown-dark">Add New Handmade Product</h1>
        <p className="text-sm text-ink-muted mt-1">New listings enter the Admin approval queue before appearing publicly.</p>
      </div>

      <form onSubmit={handleSubmit} className="mm-card p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="mm-label">Product Name</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g., Sunset Ceramic Bowl" className="mm-input" />
          </div>

          <div>
            <label className="mm-label">Category</label>
            <select value={category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mm-input">
              {choices.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="mm-label">Style</label>
            <select value={form.style} onChange={(e) => setForm({ ...form, style: e.target.value })} className="mm-input">
              {STYLES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mm-label">Description</label>
            <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tell the story behind your handmade piece..." className="mm-input resize-none" />
          </div>

          <div>
            <label className="mm-label">Selling Price (₹)</label>
            <input required type="number" min={1} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="mm-input" />
          </div>
          <div>
            <label className="mm-label">Original Price / MRP (₹)</label>
            <input type="number" min={1} value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} className="mm-input" />
          </div>

          <div>
            <label className="mm-label">Materials</label>
            <input required value={form.materials} onChange={(e) => setForm({ ...form, materials: e.target.value })} placeholder="Stoneware clay, matte glaze" className="mm-input" />
          </div>
          <div>
            <label className="mm-label">Dimensions</label>
            <input required value={form.dimensions} onChange={(e) => setForm({ ...form, dimensions: e.target.value })} placeholder="10 × 12 in" className="mm-input" />
          </div>

          <div>
            <label className="mm-label">Available Stock</label>
            <input required type="number" min={1} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="mm-input" />
          </div>
          <div>
            <label className="mm-label">Preparation Time</label>
            <input value={form.preparationTime} onChange={(e) => setForm({ ...form, preparationTime: e.target.value })} className="mm-input" />
          </div>

          <div>
            <label className="mm-label">Shipping charges</label>
            <p className="text-sm">Calculated at checkout by the marketplace.</p>
          </div>
          <div>
            <label className="mm-label">Return Eligibility</label>
            <input value={form.returnEligibility} onChange={(e) => setForm({ ...form, returnEligibility: e.target.value })} className="mm-input" />
          </div>
        </div>

        <label className="mm-label block">Product image · JPEG, PNG or WebP up to 5 MB
          <input className="mm-input mt-2" required type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files[0])}/>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-brown-dark cursor-pointer">
          <input
            type="checkbox"
            checked={form.customisationAvailable}
            onChange={(e) => setForm({ ...form, customisationAvailable: e.target.checked })}
            className="accent-[#422719]"
          />
          Customisation available for buyers
        </label>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate('/artist/products')} className="mm-btn-secondary">Cancel</button>
          <button disabled={saving} type="submit" className="mm-btn-primary">
            Submit for Approval <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
