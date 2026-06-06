/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/utils/**/*.{js,ts,jsx,tsx,mdx}', // Inclus au cas où des classes dynamiques y seraient générées
  ],
  theme: {
    extend: {
      // ── Palette Graphique Officielle du Collectif Eau Québec (CEQ) ──
      colors: {
        marine: '#0E3A5D',
        teal: '#1DB7AE',
        'teal-light': '#3ECFC8',
        ceqvert: '#2E8B57',
        'vert-clair': '#4A9D7F',
        'bleu-ciel': '#4A90C4',
        ceqor: '#C9A227',
        ceqfond: '#F0F7FF',
      },
      
      // ── Configuration des Polices Système (Syne & DM Sans) ──
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      
      // ── Arrondis d'angles pour les cartes et conteneurs du Dashboard ──
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      
      // ── Animations fluides pour le chargement des indicateurs (KPIs) ──
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      
      // ── Keyframes associées aux micro-interactions ──
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
