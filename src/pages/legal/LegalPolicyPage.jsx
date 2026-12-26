import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FileText, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { POLICIES_INDEX, POLICIES_CONTENT } from '../../policies/policiesData';
import { MARKETPLACE_CONFIG } from '../../config/marketplace';

export default function LegalPolicyPage() {
  const { slug } = useParams();
  const activeSlug = Object.hasOwn(POLICIES_CONTENT, slug) ? slug : 'terms-and-conditions';
  const policy = POLICIES_CONTENT[activeSlug];


  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeSlug]);

  const related = POLICIES_INDEX.filter((p) => p.slug !== activeSlug).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sticky Section Navigation & All 10 Policies */}
        <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-24">
          <div className="mm-card-cream p-5 space-y-3">
            <h2 className="font-serif text-xl font-semibold text-brown-dark inline-flex items-center gap-2">
              <FileText className="w-4 h-4 text-gold" /> On This Page
            </h2>
            <nav className="space-y-1.5 text-xs">
              {policy.sections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="block py-1 text-ink-muted hover:text-brown-dark transition-colors leading-snug"
                >
                  {sec.heading}
                </a>
              ))}
            </nav>
          </div>

          <div className="mm-card p-5 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-brown-warm">Shop policies</h3>
            <nav className="space-y-1 text-xs">
              {POLICIES_INDEX.map((p) => (
                <Link
                  key={p.slug}
                  to={`/policies/${p.slug}`}
                  className={`block px-2.5 py-1.5 rounded-lg transition-colors ${
                    p.slug === activeSlug
                      ? 'bg-beige text-brown-dark font-semibold'
                      : 'text-ink-muted hover:bg-cream hover:text-brown-dark'
                  }`}
                >
                  {p.title}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Policy Content */}
        <article className="lg:col-span-9 space-y-8">
          <div className="mm-card p-6 sm:p-10 space-y-6">
            <header className="space-y-3 border-b border-sand/60 pb-6">
              <span className="mm-badge-gold">
                <ShieldCheck className="w-3.5 h-3.5" /> {policy.badge}
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown-dark leading-tight">
                {policy.title}
              </h1>
              <p className="text-xs text-ink-muted">
                Last Updated: <strong className="text-brown-dark">{policy.lastUpdated}</strong>
              </p>
              <p className="text-sm sm:text-base text-ink leading-relaxed pt-1">{policy.intro}</p>
            </header>

            <div className="space-y-8">
              {policy.sections.map((sec) => (
                <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-3">
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-brown-dark">
                    {sec.heading}
                  </h2>
                  <div className="space-y-3 text-sm sm:text-[15px] text-ink/90 leading-relaxed">
                    {sec.paragraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            </div>
          {/* Related Policies */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((r) => (
              <Link
                key={r.slug}
                to={`/policies/${r.slug}`}
                className="mm-card p-4 flex items-center justify-between gap-2 hover:border-gold transition-colors"
              >
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-ink-muted">{r.category}</p>
                  <p className="font-serif text-xl font-semibold text-brown-dark">{r.title}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-brown-warm shrink-0" />
              </Link>
            ))}
          </div>

          <Link to="/orders" className="mm-btn-primary">My Orders</Link>
        </article>
      </div>
    </div>
  );
}
