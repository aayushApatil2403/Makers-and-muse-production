import {upload} from '../../config/files';
import {api} from '../../config/firebase';
import React, { useState } from 'react';
import { UploadCloud, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import StatusBadge from '../../components/common/StatusBadge';

export function ArtistProfileEditPage() {
  const { showToast } = useStore();
  const [photo,setPhoto]=useState(null);
  const [form,setForm]=useState(null);
  React.useEffect(()=>{api('/artist/profile').then(setForm).catch(e=>showToast(e.message,'neutral'))},[]);
  if(!form)return <p>Loading studio…</p>;

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-serif text-4xl font-semibold text-brown-dark">Artist Profile</h1>
      <div className="mm-card p-6 sm:p-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="mm-label">Artist Name</label><input value={form.artistName} onChange={(e) => setForm({ ...form, artistName: e.target.value })} className="mm-input" /></div>
          <div><label className="mm-label">Studio Name</label><input value={form.studioName} onChange={(e) => setForm({ ...form, studioName: e.target.value })} className="mm-input" /></div>
        </div>
        <div><label className="mm-label">Short Biography</label><textarea rows={2} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="mm-input resize-none" /></div>
        <div><label className="mm-label">Creative Journey</label><textarea rows={3} value={form.journey} onChange={(e) => setForm({ ...form, journey: e.target.value })} className="mm-input resize-none" /></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="mm-label">Instagram</label><input value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} className="mm-input" /></div>
          <div><label className="mm-label">Contact Email</label><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mm-input" /></div>
        </div>
        {form.avatar&&<img src={form.avatar} alt="Studio" className="w-16 h-16 rounded-full"/>}
        <label className="mm-label block">Studio photo<input className="mm-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files[0])}/></label>
        <button onClick={async()=>{try{const avatarId=photo?await upload(photo,'portfolio'):undefined;await api('/artist/profile',{...form,avatarId},'PUT');setForm(await api('/artist/profile'));setPhoto(null);showToast('Studio profile saved')}catch(e){showToast(e.message,'neutral')}}} className="mm-btn-primary">Save Studio Profile</button>
      </div>
    </div>
  );
}

export function ArtistVerificationPage() {
  const { showToast } = useStore();
  const [file,setFile]=useState();
  const [busy,setBusy]=useState(false);
  const [samples, setSamples] = useState([]);
  const [profile, setProfile] = useState(null);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  React.useEffect(() => {
    api('/artist/profile').then(p => {
      setProfile(p);
      setDescription(p.description || p.bio || '');
    }).catch(e => setError(e.message));
  }, []);
  async function submit() {
    setBusy(true);
    setError('');
    try {
      if (samples.length > 3) throw Error('Choose up to three artwork images.');
      if (file && samples.some(image => image.name === file.name && image.size === file.size && image.lastModified === file.lastModified))
        throw Error('Choose a different image for studio proof and artwork.');
      const artwork = samples.length ? [] : profile.artwork;
      for (const image of samples) artwork.push(await upload(image, 'verification'));
      const proof = file ? await upload(file, 'verification') : profile.proof;
      await api('/artist/verification', { file: proof, artwork, description: description.trim() });
      setProfile({ ...profile, proof, artwork, status: 'Pending' });
      showToast('Verification submitted');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (!profile) return <p role="status">{error || 'Loading application…'}</p>;
  const status = profile.status;
  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-serif text-4xl font-semibold text-brown-dark">Onboarding &amp; Verification</h1>
          <p className="text-sm text-ink-muted mt-1">Use test images only until the storage and privacy review is complete.</p>
        </div>
        <StatusBadge status={status} />
      </div>

      {error && <p role="alert">{error}</p>}
      {status === 'Approved' ? <p>Your application was approved. You can list products.</p>
        : status === 'Pending' ? (
          <div className="mm-card p-5 space-y-2">
            <p role="status">Application submitted. An admin will review your description, artwork and proof.</p>
            <p className="whitespace-pre-wrap break-words">{description}</p>
          </div>
        ) : (
      <div className="mm-card p-4 sm:p-6 space-y-5">
        {status === 'Rejected' && <p>Review your description, artwork and proof, then submit again.</p>}
        <label className="block text-sm font-semibold" htmlFor="artist-description">Artist description</label>
        <p className="text-sm">Tell the reviewer what you make, the materials you use and how you create your work. This submission stays private.</p>
        <textarea id="artist-description" required maxLength={1000} rows={5} className="mm-input"
          value={description} disabled={busy} onChange={e => setDescription(e.target.value)} />
        <p className="text-xs">{description.length}/1000 characters</p>
        <div className="rounded-2xl bg-cream/70 border border-dashed border-sand p-3 sm:p-6 space-y-2">
          <label className="block text-sm font-semibold" htmlFor="artwork-samples">Artwork samples (required)</label>
          <p id="artwork-help">Choose 1–3 photos of your own finished work for private review. JPEG, PNG or WebP, up to 5 MB each.</p>
          <input id="artwork-samples" type="file" multiple required={!profile.artwork?.length}
            aria-describedby="artwork-help" className="block w-full min-w-0 max-w-full text-sm"
            accept="image/jpeg,image/png,image/webp" disabled={busy}
            onChange={e => setSamples(Array.from(e.target.files))} />
          {samples.length > 3 && <p role="alert">Choose at most three images.</p>}
          {!!profile.artwork?.length && <p>Existing samples will be kept unless you choose replacements.</p>}
        </div>
        {profile.proof && <p>Your existing proof will be reused unless you choose another image.</p>}
        <div className="rounded-2xl bg-cream/70 border border-dashed border-sand p-3 sm:p-6 text-center space-y-2">
          <UploadCloud className="w-8 h-8 text-gold mx-auto" />
          <label htmlFor="verification-proof" className="block text-sm font-semibold text-brown-dark">
            Upload Identity &amp; Studio Proof
          </label>
          <p id="verification-formats">JPEG, PNG or WebP up to 5 MB</p>
          <input
            disabled={busy} id="verification-proof"
            aria-describedby="verification-formats"
            className="block w-full min-w-0 max-w-full text-sm"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </div>
        <button disabled={samples.length > 3 || (!samples.length && !profile.artwork?.length) || !description.trim() || (!file && !profile.proof) || busy} onClick={submit} className="mm-btn-primary max-w-full w-full sm:w-auto">
          <ShieldCheck className="w-4 h-4"/> Submit Verification Request
        </button>
      </div>)}
    </div>
  );
}

export function ArtistSimplePage({ title, subtitle, children }) {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-brown-dark">{title}</h1>
        <p className="text-sm text-ink-muted mt-1">{subtitle}</p>
      </div>
      <div className="mm-card p-6">{children}</div>
    </div>
  );
}
