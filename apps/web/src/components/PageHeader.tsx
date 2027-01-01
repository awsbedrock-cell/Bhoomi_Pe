import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useHeader } from '@shared/view/parts'
import Badge from './Badge'
import Button from './Button'
import Icon from './Icon'
import LanguageChoice from './LanguageChoice'

export default function PageHeader(p: BlockProps) {
  const h = useHeader(p)
  if (h.hidden) return null
  return (
    <header className="space-y-s3">
      <div className="flex flex-wrap items-center gap-s3">
        {h.back ? <button type="button" onClick={h.back} aria-label={t('Back')} className="-ml-s2 flex h-11 w-11 items-center justify-center rounded-pill text-content hover:bg-muted"><Icon name="back" /></button> : null}
        {h.progress ? (
          <span className="flex items-center gap-s2 text-sm font-bold text-content-subtle">
            {t('Step {n} of {total}', { n: h.progress.at, total: h.progress.of })}
            <span className="flex gap-1" aria-hidden="true">{Array.from({ length: h.progress.of }, (_, i) => <span key={i} className={`h-1.5 w-4 rounded-pill ${i < (h.progress?.at ?? 0) ? 'bg-accent' : 'bg-border'}`} />)}</span>
          </span>
        ) : null}
        {h.eyebrow ? <span className="text-sm font-bold text-content-subtle">{h.eyebrow}</span> : null}
        {h.language ? <span className="ml-auto"><LanguageChoice /></span> : null}
      </div>
      <div className="flex flex-wrap items-start justify-between gap-s4">
        <div className="min-w-0 max-w-3xl">
          <h1 tabIndex={-1} className="break-words font-display text-2xl font-extrabold tracking-tight text-content outline-none sm:text-3xl">{h.title}</h1>
          {h.status ? <p className="mt-s2"><Badge {...h.status} /></p> : null}
          {h.text ? <p className="mt-s2 text-base text-content-subtle">{h.text}</p> : null}
        </div>
        <Button steps={h.actions} />
      </div>
    </header>
  )
}
