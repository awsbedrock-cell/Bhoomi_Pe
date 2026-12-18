/** Button class builder — shared by Button and ButtonLink. */
export type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type Size = 'sm' | 'md'

const base = 'inline-flex items-center justify-center gap-s2 rounded-md font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-50'
const variants: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-strong',
  secondary: 'border border-border bg-surface-raised text-content hover:bg-muted',
  ghost: 'text-content-subtle hover:bg-muted hover:text-content',
  danger: 'bg-danger text-on-primary hover:bg-danger/90',
}
const sizes: Record<Size, string> = { sm: 'px-s3 py-s1 text-sm', md: 'px-s4 py-s2 text-sm' }

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`
}

