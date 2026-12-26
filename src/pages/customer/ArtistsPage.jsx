import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, MapPin, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import ArtistAvatar from '../../components/common/ArtistAvatar';

export default function ArtistsPage() {
  const { artists, categories } = useStore();
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState('All');

  const filtered = useMemo(() => {
    return artists.filter((a) => {
      const matchSpec = specialty === 'All' || a.specialty === specialty;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.studioName.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.specialty.toLowerCase().includes(q);
      return matchSpec && matchQ;
    });
  }, [artists, query, specialty]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <span className="mm-badge-gold mb-2">Independent Makers</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown-dark">Discover Our Artists</h1>
        <p className="text-sm text-ink-muted mt-2">
          Meet the painters, studio potters, weavers, and jewellers crafting timeless pieces across India.
        </p>
      </div>

      {/* Search & Specialty Pills */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="w-4 h-4 text-ink-muted absolute left-4 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search artists, studios, or cities..."
            className="mm-input pl-11 rounded-full"
          />
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {['All', ...categories].map((cat) => (
            <button
              key={cat}
              onClick={() => setSpecialty(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all border ${
                specialty === cat
                  ? 'bg-brown-dark text-ivory border-brown-dark'
                  : 'bg-[#FFFDF9] text-brown-warm border-sand hover:bg-cream'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((artist) => (
          <div key={artist.id} className="mm-card p-6 flex flex-col hover:shadow-elevated transition-all">
            <div className="flex items-start gap-4">
              <ArtistAvatar name={artist.name} src={artist.avatar} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-serif text-2xl font-semibold text-brown-dark truncate">{artist.name}</h2>
                  {artist.verified && <CheckCircle2 className="w-4 h-4 text-sage-deep shrink-0" title="Verified Artist" />}
                </div>
                <p className="text-xs font-medium text-gold uppercase tracking-wider truncate">{artist.studioName}</p>
                <p className="text-xs text-ink-muted inline-flex items-center gap-1 mt-1">
                  <MapPin className="w-3 h-3" /> {artist.city}
                </p>
              </div>
            </div>

            <p className="text-sm text-ink-muted mt-4 leading-relaxed flex-1">{artist.bio}</p>

            <div className="flex items-center justify-between text-xs text-brown-warm mt-4 pt-4 border-t border-sand/50">
              <span className="mm-badge-cream">{artist.specialty}</span>
              <span className="inline-flex items-center gap-1 font-medium">
                <Star className="w-3.5 h-3.5 fill-gold text-gold" /> {artist.rating} ({artist.reviewCount})
              </span>
            </div>

            <Link to={`/artists/${artist.id}`} className="mm-btn-primary w-full mt-4 py-2.5 text-xs">
              Explore Artist <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
