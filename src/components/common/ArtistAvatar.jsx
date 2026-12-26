import React, { useState } from 'react';

const PALETTE = [
  'bg-[#EEDCC7] text-[#422719]',
  'bg-[#DDE3D0] text-[#4A5A3C]',
  'bg-[#E8D5C4] text-[#633B24]',
  'bg-[#E4CBB0] text-[#422719]',
  'bg-[#F0E2CE] text-[#6B4A2E]',
];

export default function ArtistAvatar({ name = 'Artist', src, size = 'md', className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const colorIdx = name.charCodeAt(0) % PALETTE.length;

  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-16 h-16 text-lg',
    xl: 'w-24 h-24 text-2xl',
  };

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setImgFailed(true)}
        className={`${sizes[size] || sizes.md} rounded-full object-cover border-2 border-ivory shadow-sm shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size] || sizes.md} ${PALETTE[colorIdx]} rounded-full flex items-center justify-center font-serif font-semibold border-2 border-ivory shadow-sm shrink-0 ${className}`}
      aria-label={name}
    >
      {initials || 'MM'}
    </div>
  );
}
