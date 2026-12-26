// NativeWind theme. Every value is read from the repo-root tokens.css (THE design truth) at build time, so the
// mobile app uses the same token vocabulary as web: bg-primary, text-content-subtle, rounded-lg, p-s4 …
const fs = require('node:fs')
const path = require('node:path')

const css = fs.readFileSync(path.join(__dirname, '../../tokens.css'), 'utf8')
const root = css.slice(css.indexOf(':root'), css.indexOf('}', css.indexOf(':root')))
const vars = Object.fromEntries([...root.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
const c = (name) => `rgb(${vars[`color-${name}`].split(/\s+/).join(' ')} / <alpha-value>)`
const rem = (v) => (v && v.endsWith('rem') ? `${parseFloat(v) * 16}px` : v)
const spacing = Object.fromEntries(Object.keys(vars).filter((k) => /^space-\d+$/.test(k)).map((k) => [k.replace('space-', 's'), rem(vars[k])]))

module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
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
      },
      borderRadius: { sm: rem(vars['radius-sm']), md: rem(vars['radius-md']), lg: rem(vars['radius-lg']), pill: rem(vars['radius-pill']) },
      spacing,
    },
  },
}
