/** @type {import('tailwindcss').Config} */

// Meridian tokens resolve to CSS variables (see src/index.css) so a
// [data-theme] attribute can switch dark/light on any subtree.
const m = (name) => `rgb(var(--m-${name}) / <alpha-value>)`;

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Meridian design system (DESIGN.md)
        m: {
          bg: m('bg'),
          panel: m('panel'),
          raised: m('raised'),
          line: m('line'),
          'line-strong': m('line-strong'),
          ink: m('ink'),
          body: m('body'),
          muted: m('muted'),
          teal: m('teal'),
          gold: m('gold'),
          coral: m('coral'),
          demo: m('demo'),
          'on-accent': m('on-accent'),
        },
        // Legacy Warm Campus Commons tokens: kept until every screen is migrated.
        campus: {
          canvas: '#FAF9F6',
          subtle: '#F4F2EC',
          muted: '#ECE9E0',
          border: '#E4E1D8',
        },
        forest: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          200: '#BBF7D0',
          600: '#16A34A',
          700: '#15803D',
          800: '#166534',
          900: '#14532D',
          950: '#0D3B1F',
        },
        page: '#FAF9F6',
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'Cambria', 'serif'],
        data: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        // Legacy serif used by not-yet-migrated screens.
        serif: ['"Source Serif 4"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgba(17, 24, 39, 0.04)',
        modal: '0 24px 48px -24px rgb(0 0 0 / 0.6)',
        'glow-teal': '0 0 0 1px rgb(var(--m-teal) / 0.25), 0 0 24px -6px rgb(var(--m-teal) / 0.45)',
        'glow-gold': '0 0 0 1px rgb(var(--m-gold) / 0.25), 0 0 24px -6px rgb(var(--m-gold) / 0.45)',
        'glow-coral': '0 0 0 1px rgb(var(--m-coral) / 0.25), 0 0 24px -6px rgb(var(--m-coral) / 0.45)',
      },
      keyframes: {
        fadeSlideIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        livePulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
      },
      animation: {
        'page-enter': 'fadeSlideIn 180ms ease-out forwards',
        shimmer: 'shimmer 1.4s linear infinite',
        'live-pulse': 'livePulse 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
