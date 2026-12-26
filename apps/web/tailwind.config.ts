import type { Config } from 'tailwindcss'

// Every value comes from the repo-root tokens.css — no literal colors here.
const c = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}', '../../src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: c('primary'), strong: c('primary-strong'), soft: c('primary-soft') },
        'on-primary': c('on-primary'),
        accent: { DEFAULT: c('accent'), strong: c('accent-strong'), soft: c('accent-soft'), ink: c('accent-ink') },
        logo: { blue: c('logo-blue'), orange: c('logo-orange') },
        ink: c('ink'),
        'on-ink': c('on-ink'),
        'on-accent': c('on-accent'),
        surface: { DEFAULT: c('surface'), raised: c('surface-raised') },
        muted: c('muted'),
        border: c('border'),
        content: { DEFAULT: c('content'), subtle: c('content-subtle') },
        overlay: c('overlay'),
        success: { DEFAULT: c('success'), soft: c('success-soft') },
        warning: { DEFAULT: c('warning'), soft: c('warning-soft') },
        danger: { DEFAULT: c('danger'), soft: c('danger-soft') },
        info: { DEFAULT: c('info'), soft: c('info-soft') },
        neutral: { DEFAULT: c('neutral'), soft: c('neutral-soft') },
        map: { land: c('map-land'), road: c('map-road'), water: c('map-water') },
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: { card: 'var(--shadow-card)', pop: 'var(--shadow-pop)', cta: 'var(--shadow-cta)' },
      fontFamily: { sans: 'var(--font-sans)', display: 'var(--font-display)', mono: 'var(--font-mono)' },
      keyframes: { progress: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(300%)' } } },
      spacing: {
        's1': 'var(--space-1)',
        's2': 'var(--space-2)',
        's3': 'var(--space-3)',
        's4': 'var(--space-4)',
        's6': 'var(--space-6)',
        's8': 'var(--space-8)',
        's12': 'var(--space-12)',
      },
    },
  },
  plugins: [],
} satisfies Config
