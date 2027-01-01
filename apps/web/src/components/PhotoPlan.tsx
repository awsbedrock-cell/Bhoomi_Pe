import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { usePhotoPlan } from '@shared/view/land'
import Icon from './Icon'

export default function PhotoPlan(p: BlockProps) {
  const v = usePhotoPlan(p)
  if (v.hidden) return null
  return (
    <section className="space-y-s3">
      <div><h2 className="font-display text-lg font-bold text-content">{v.title}</h2><p className="text-sm text-content-subtle">{v.text}</p></div>
      {v.before.length ? <div><h3 className="font-bold text-content">{t('From the visits before')}</h3><div className="mt-s2 flex flex-wrap gap-s2">{v.before.map((x) => <img key={x.slice(-40)} src={x} alt={t('A photo from a visit before')} className="h-20 w-24 rounded-md object-cover" />)}</div></div> : null}
      <ul className="grid gap-s3 sm:grid-cols-2">
        {v.slots.map((s) => (
          <li key={s.view} className="rounded-lg border-2 border-dashed border-border bg-surface-raised p-s3">
            <button type="button" onClick={() => void v.add(s.view)} className="flex min-h-[44px] w-full items-center gap-s3 text-left font-bold text-content"><span className="flex h-11 w-11 items-center justify-center rounded-pill bg-primary-soft text-primary-strong"><Icon name={s.photos.length ? 'check' : 'sell'} /></span><span>{s.label}<span className="block text-sm font-normal text-content-subtle">{t(s.photos.length ? 'Add another photo' : 'Add a photo')}</span></span></button>
            {s.photos.length ? <div className="mt-s2 flex flex-wrap gap-s2">{s.photos.map((x, i) => <span key={`${x.src.slice(-20)}${i}`} className="relative"><img src={x.src} alt={x.caption} className="h-20 w-24 rounded-md object-cover" />{v.remove ? <button type="button" aria-label={t('Remove this photo')} onClick={() => v.remove?.(x)} className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-pill bg-surface-raised text-danger shadow-card"><Icon name="close" className="h-4 w-4" /></button> : null}</span>)}</div> : null}
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => void v.add('SURROUNDINGS', 'VIDEO')} className="flex min-h-[44px] items-center gap-s2 font-bold text-primary-strong"><Icon name="play" />{t('Add a short video')}</button>
      <p className="text-sm text-content-subtle">{v.count}</p>
      {v.message ? <p role="status" className="rounded-md bg-info-soft p-s3 text-sm text-content">{v.message}</p> : null}
    </section>
  )
}
