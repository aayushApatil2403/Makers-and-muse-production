import React from 'react';
import { POLICIES_CONTENT } from '../../policies/policiesData';

export default function Agreement({ artist, onChange }) {
  const slugs = artist
    ? ['artist-and-seller-policy', 'return-and-refund-policy']
    : ['terms-and-conditions', 'privacy-policy'];
  return (
    <div className="space-y-3 rounded-2xl border border-sand p-4 text-sm text-brown-dark bg-ivory">
      {slugs.map((slug) => {
        const page = POLICIES_CONTENT[slug];
        return (
          <details key={slug}>
            <summary className="cursor-pointer font-semibold">
              {page.title}
            </summary>
            {page.sections.map((s) => (
              <div key={s.id} className="my-3 text-xs leading-relaxed">
                <strong>{s.heading}</strong>
                <p>{s.paragraphs[0]}</p>
              </div>
            ))}
          </details>
        );
      })}
      <label className="flex items-start gap-2 cursor-pointer">
        <input
          required
          type="checkbox"
          name={artist ? 'artistAgreement' : 'generalAgreement'}
          className="mt-1 accent-[#422719]"
          onChange={(e) => onChange?.(e.target.checked)}
        />
        <span>
          {artist
            ? 'I agree to the Artist Agreement and the return policy.'
            : 'I accept the terms and have read the privacy policy.'}
        </span>
      </label>
    </div>
  );
}
