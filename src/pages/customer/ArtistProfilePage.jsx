import {api} from '../../config/firebase';
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Star, CheckCircle2, Heart, Mail, Send, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import ArtistAvatar from '../../components/common/ArtistAvatar';
import ProductCard from '../../components/common/ProductCard';

export default function ArtistProfilePage() {
  const { id } = useParams();
  const { artists, products, followedArtists, toggleFollowArtist, showToast } = useStore();
  const artist = artists.find((a) => a.id === id);
  const [contactOpen, setContactOpen] = useState(false);
  const [message, setMessage] = useState('');

  if (!artist) return <div className="p-8 text-center">This artist is unavailable. <Link className="underline" to="/artists">Continue browsing</Link></div>;

  const isFollowing = followedArtists.includes(artist.id);
  const artistProducts = products.filter((p) => p.artistId === artist.id && p.approvalStatus === 'Approved');

  const handleSendInquiry = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    try{
      const chat=await api('/conversations',{artistId:artist.id});
      await api('/conversations/'+chat.id+'/messages',{text:message});
      showToast('Message sent');
    }catch(e){showToast(e.message,'neutral');return}
    setMessage('');
    setContactOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Studio Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#FBF2E6] via-[#F6E8D8] to-[#EDE2D0] border border-sand/70 shadow-soft p-6 sm:p-10">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6 justify-between">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <ArtistAvatar name={artist.name} src={artist.avatar} size="xl" />
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-serif text-4xl font-semibold text-brown-dark">{artist.name}</h1>
                {artist.verified && (
                  <span className="mm-badge-sage">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified Studio
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-gold uppercase tracking-wider">{artist.studioName}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted pt-1">
                <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {artist.city}</span>
                <span className="inline-flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-gold text-gold" /> {artist.rating} ({artist.reviewCount} reviews)</span>
                <span>{artist.followers + (isFollowing ? 1 : 0)} followers</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => toggleFollowArtist(artist.id)}
              className={isFollowing ? 'mm-btn-secondary' : 'mm-btn-primary'}
            >
              <Heart className="w-4 h-4" fill={isFollowing ? 'currentColor' : 'none'} />
              {isFollowing ? 'Following' : 'Follow Artist'}
            </button>
            <button onClick={() => setContactOpen(true)} className="mm-btn-secondary">
              <Mail className="w-4 h-4" /> Contact Artist
            </button>
          </div>
        </div>
      </div>

      {/* Bio + Journey */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 mm-card p-6 space-y-4">
          <h2 className="font-serif text-3xl font-semibold text-brown-dark">Creative Journey</h2>
          <p className="text-sm text-ink leading-relaxed">{artist.bio}</p>
          <p className="text-sm text-ink-muted leading-relaxed">{artist.journey}</p>
        </div>

        <div className="lg:col-span-5 mm-card-cream p-6 space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-brown-dark">Studio Highlights</h2>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-2xl bg-[#FFFDF9] border border-sand/60 p-3.5 text-center">
              <p className="font-serif text-2xl font-semibold text-brown-dark">{artistProducts.length || artist.productsCount}</p>
              <p className="text-xs text-ink-muted">Artworks Listed</p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF9] border border-sand/60 p-3.5 text-center">
              <p className="font-serif text-2xl font-semibold text-brown-dark">{artist.rating}</p>
              <p className="text-xs text-ink-muted">Avg Rating</p>
            </div>
          </div>
          <p className="text-xs text-ink-muted pt-2">
            Specialty: <strong className="text-brown-dark">{artist.specialty}</strong> · Instagram: <span className="text-brown-warm">{artist.social?.instagram}</span>
          </p>
        </div>
      </div>

      {/* Product Collection */}
      <section>
        <div className="flex items-end justify-between mb-5">
          <h2 className="font-serif text-3xl font-semibold text-brown-dark">Studio Collection</h2>
          <Link to="/explore" className="text-xs font-medium text-brown-warm hover:underline">Explore Marketplace</Link>
        </div>
        {artistProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {artistProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="mm-card p-8 text-center text-sm text-ink-muted">
            New handcrafted editions are currently awaiting approval in this studio.
          </div>
        )}
      </section>

      {/* Customer Reviews */}
      <section className="space-y-4">
        <h2 className="font-serif text-3xl font-semibold text-brown-dark">Collector Reviews</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(artist.reviews || []).map((r) => (
            <div key={r.id} className="mm-card-cream p-5 space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm text-brown-dark">{r.customer}</p>
                <span className="text-xs text-ink-muted">{r.date}</span>
              </div>
              <div className="flex gap-0.5">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-gold text-gold" />
                ))}
              </div>
              <p className="text-sm text-ink-muted">{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Artist Modal */}
      {contactOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brown-dark/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#FFFDF9] border border-sand shadow-elevated p-6 animate-fade-up">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-serif text-2xl font-semibold text-brown-dark">Message {artist.name}</h3>
              <button onClick={() => setContactOpen(false)} className="p-1 text-ink-muted hover:text-brown-dark">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-ink-muted mb-4">
              Ask about custom dimensions, framing options, or gift wrapping.
            </p>
            <form onSubmit={handleSendInquiry} className="space-y-3">
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your customisation note or question..."
                className="mm-input resize-none"
                required
              />
              <button type="submit" className="mm-btn-primary w-full">
                <Send className="w-4 h-4" /> Send Message
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
