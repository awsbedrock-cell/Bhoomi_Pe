/** Button class builder — shared by Button and ButtonLink. */
export type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold' | 'glass'
export type Size = 'sm' | 'md'

const base = 'inline-flex items-center justify-center gap-s2 rounded-pill font-bold tracking-tight transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-50'
const variants: Record<Variant, string> = {
  primary: 'bg-gradient-to-r from-accent to-accent-strong text-on-accent shadow-cta hover:brightness-105 active:scale-[0.98]',
  secondary: 'border-[1.5px] border-primary bg-surface-raised text-primary-strong hover:bg-primary-soft',
  ghost: 'text-primary-strong hover:bg-primary-soft',
  danger: 'bg-danger text-on-primary hover:bg-danger/90',
  gold: 'bg-gradient-to-r from-accent to-accent-strong text-on-accent shadow-cta hover:brightness-105',
  glass: 'border border-on-ink/30 bg-on-ink/10 text-on-ink backdrop-blur hover:bg-on-ink/20',
}
const sizes: Record<Size, string> = { sm: 'px-s4 py-1.5 text-sm', md: 'px-s6 py-3 text-base' }

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`
}

