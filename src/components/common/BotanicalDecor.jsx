import React from 'react';

// Subtle botanical sprig SVG decorations matching the reference cream/sage aesthetic
export function BotanicalCornerLeft({ className = '' }) {
  return (
    <svg
      viewBox="0 0 180 260"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none opacity-45 ${className}`}
    >
      <path d="M12 250 C20 190, 58 110, 128 24" stroke="#A7947A" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M35 190 C10 175, 4 148, 22 135 C34 152, 42 172, 35 190Z" fill="#C9C5B1" />
      <path d="M52 152 C74 142, 98 150, 108 168 C86 174, 65 166, 52 152Z" fill="#B8AC97" />
      <path d="M68 122 C44 106, 36 80, 52 64 C66 84, 74 102, 68 122Z" fill="#D5CCB8" />
      <path d="M88 86 C112 76, 134 86, 146 102 C122 108, 102 100, 88 86Z" fill="#DDE3D0" />
      <path d="M110 50 C96 32, 98 12, 114 4 C122 20, 122 36, 110 50Z" fill="#C9C5B1" />
      <path d="M124 30 C142 18, 160 22, 168 34 C150 42, 136 38, 124 30Z" fill="#D8C7AE" />
    </svg>
  );
}

export function BotanicalCornerRight({ className = '' }) {
  return (
    <svg
      viewBox="0 0 180 220"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none opacity-40 ${className}`}
    >
      <path d="M168 20 C148 80, 114 142, 42 200" stroke="#9B876C" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M140 72 C164 78, 176 98, 166 118 C148 106, 138 92, 140 72Z" fill="#DDE3D0" />
      <path d="M120 112 C94 102, 74 110, 62 126 C84 134, 106 128, 120 112Z" fill="#C9C5B1" />
      <path d="M98 148 C118 160, 124 184, 112 200 C98 184, 92 168, 98 148Z" fill="#D8C7AE" />
      <path d="M72 176 C46 164, 28 172, 16 186 C38 196, 56 190, 72 176Z" fill="#B8AC97" />
    </svg>
  );
}
