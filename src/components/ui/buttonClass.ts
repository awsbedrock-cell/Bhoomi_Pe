/** Button class builder — shared by Button and ButtonLink. */
export type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold' | 'glass'
export type Size = 'sm' | 'md'

const base = 'inline-flex items-center justify-center gap-s2 rounded-pill font-semibold tracking-tight transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-50'
const variants: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-strong',
  secondary: 'border border-border bg-surface-raised text-content hover:border-accent hover:bg-accent-soft/40',
  ghost: 'text-content-subtle hover:bg-muted hover:text-content',
  danger: 'bg-danger text-on-primary hover:bg-danger/90',
  gold: 'bg-accent text-on-accent shadow-card hover:brightness-105',
  glass: 'border border-on-ink/30 bg-on-ink/10 text-on-ink backdrop-blur hover:bg-on-ink/20',
}
const sizes: Record<Size, string> = { sm: 'px-s4 py-1.5 text-sm', md: 'px-s6 py-2.5 text-sm' }

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`
}

