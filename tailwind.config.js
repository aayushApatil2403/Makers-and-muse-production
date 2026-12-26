/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FFF8F0',
        'ivory-deep': '#FBF3E8',
        cream: '#F8EBDD',
        beige: '#EEDCC7',
        sand: '#E4CBB0',
        'brown-warm': '#633B24',
        'brown-dark': '#422719',
        'brown-soft': '#806D5B',
        gold: '#B58A52',
        'gold-soft': '#D8BA92',
        sage: '#DDE3D0',
        'sage-deep': '#5A6A4A',
        ink: '#30251E',
        'ink-muted': '#806D5B',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        script: ['"Caveat"', '"Cormorant Garamond"', 'cursive'],
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(66, 39, 25, 0.12)',
        card: '0 4px 20px -8px rgba(66, 39, 25, 0.10)',
        elevated: '0 14px 40px -16px rgba(66, 39, 25, 0.18)',
        pill: '0 6px 18px -6px rgba(66, 39, 25, 0.25)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
};
