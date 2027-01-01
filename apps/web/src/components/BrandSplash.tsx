import type { BlockProps } from '@shared/view/types'
import { brand } from '@shared/config/brand'
import { useSplash } from '@shared/view/parts'
import Button from './Button'
import LanguageChoice from './LanguageChoice'

export default function BrandSplash(p: BlockProps) {
  const b = useSplash(p)
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-surface-raised shadow-card">
      <img src={b.photo} alt="" className="h-44 w-full object-cover sm:h-56" />
      <div className="space-y-s4 p-s6">
        <h1 tabIndex={-1} aria-label={b.name} className="font-display text-4xl font-extrabold outline-none"><span aria-hidden="true"><span className="text-logo-blue">{brand.wordmark[0]}</span><span className="text-accent-ink">{brand.wordmark[1]}</span></span></h1>
        <p className="text-lg text-content">{b.line}</p>
        <LanguageChoice />
        <Button wide steps={b.actions} />
        <div id="gis-btn" />
      </div>
    </section>
  )
}
