/** lib/look.ts — the few text and box styles the phone uses everywhere (token classes only). */
export const H2 = 'text-lg font-bold text-content'
export const BODY = 'text-base leading-6 text-content'
export const SMALL = 'text-sm leading-5 text-content-subtle'
export const STRONG = 'text-base font-bold text-content'
export const LINK = 'text-base font-bold text-primary-strong'
export const ROW = 'min-h-[52px] flex-row items-center gap-s3 border-b border-border py-s3'
export const GOOD = 'rounded-md bg-success-soft p-s3 text-sm font-semibold text-success'
export const BAD = 'rounded-md bg-danger-soft p-s3 text-sm font-semibold text-danger'
export const TONE = { info: 'bg-info-soft', success: 'bg-success-soft', warning: 'bg-warning-soft', danger: 'bg-danger-soft', neutral: 'bg-neutral-soft' } as const
export const INK = { info: 'text-info', success: 'text-success', warning: 'text-warning', danger: 'text-danger', neutral: 'text-content-subtle' } as const
