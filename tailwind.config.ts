import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Brand navy blue (extracted from /public/uploads/logo.jpeg).
        // Token name kept as `ocre` for backwards-compat with existing utility classes;
        // semantically it now holds the brand navy.
        ocre: {
          DEFAULT: '#1E4D8C', // medium navy — readable on charcoal hero
          deep: '#012A5E',    // exact logo background blue — used for hover / strong CTAs
          soft: '#E6EAF1',    // light tint for backgrounds
        },
        primary: {
          DEFAULT: '#1E4D8C',
          light: '#012A5E',
        },
        charcoal: '#0E0E0E',
        graphite: '#2A2A2A',
        steel: '#5A5A5A',
        concrete: '#B8B5B0',
        paper: {
          DEFAULT: '#F4F1EC',
          2: '#EAE6DF',
          3: '#DDD8CF',
        },
        whatsapp: {
          DEFAULT: '#25D366',
          dark: '#128C7E',
        },
        warn: '#E8A317',
        stockLow: '#C7501C',
      },
      fontFamily: {
        display: ['var(--font-archivo)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '8px',
      },
    },
  },
  plugins: [],
};

export default config;
