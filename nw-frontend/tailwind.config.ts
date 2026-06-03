import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';
import typography from '@tailwindcss/typography';

// ── NetaWin Brand Tokens ───────────────────────────────────────────────────────
// IMPORTANT: Never use Tailwind's default gray-900 or standard dark-mode colors.
// All backgrounds and UI colors must come from this custom palette.

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Primary — brand blue palette (trust, clarity)
        primary: {
          50:  '#E8EFFC',
          100: '#C7D8F7',
          200: '#A2BEF1',
          300: '#7C9EEA',
          400: '#577FD7',
          500: '#2563EB',  // base
          600: '#1F54C0',
          700: '#1A45A5',
          800: '#16367A',
          900: '#10244D',  // darkest — use instead of gray-900
          950: '#081B33',
        },
        // Secondary — warm orange supporting accent and CTA states
        secondary: {
          50:  '#FFF4EC',
          100: '#FFE3D0',
          200: '#FFCCB0',
          300: '#FFAD86',
          400: '#FF8F5F',
          500: '#FF7138',  // base
          600: '#DC5D29',
          700: '#B0491F',
          800: '#803916',
          900: '#58280F',
        },
        // Accent — NetaWin CTA highlight
        accent: {
          50:  '#FFF6EB',
          100: '#FFE6CC',
          200: '#FFD1A0',
          300: '#FFB97A',
          400: '#FF9D50',
          500: '#F97316',  // base
          600: '#D96214',
          700: '#B04F11',
          800: '#8B3F0E',
          900: '#642D0A',
        },
        // Surface — neutral UI palette for accessible contrast
        surface: {
          50:  '#F8F7F5',
          100: '#F1F0EC',
          200: '#E6E4DC',
          300: '#D7D5CA',
          400: '#BFBDB0',
          500: '#918F81',
          600: '#6F6D61',
          700: '#515049',
          800: '#343539',
          900: '#1F2126',
          950: '#121418',
        },
        // Semantic
        success: { DEFAULT: '#10B981', light: '#D1FAE5', dark: '#065F46' },
        warning: { DEFAULT: '#F59E0B', light: '#FEF3C7', dark: '#92400E' },
        error:   { DEFAULT: '#EF4444', light: '#FEE2E2', dark: '#7F1D1D' },
        info:    { DEFAULT: '#3B82F6', light: '#DBEAFE', dark: '#1E3A8A' },
      },
      spacing: {
        1: '4px',
        2: '8px',
        3: '12px',
        4: '16px',
        6: '24px',
        8: '32px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        hindi: ['"Noto Sans Devanagari"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        brand: '16px',
        'brand-lg': '20px',
        'brand-xl': '24px',
      },
      boxShadow: {
        card: '0 12px 24px rgba(37, 99, 235, 0.08)',
        'card-hover': '0 20px 40px rgba(37, 99, 235, 0.10)',
        modal: '0 20px 60px -10px rgb(0 0 0 / 0.25)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(90deg, #2563EB 0%, #F97316 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
        shimmer: 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeIn:   { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp:  { from: { transform: 'translateY(8px)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
        shimmer:  { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
    },
  },
  plugins: [forms, typography],
};

export default config;
