import { useState } from 'react'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useGallery } from '@shared/view/land'

export default function PhotoGallery(p: BlockProps) {
  const g = useGallery(p)
  const [at, setAt] = useState(0)
  const now = g.photos[Math.min(at, g.photos.length - 1)]
  return (
    <section aria-label={g.title || t('Photos')} className="space-y-s3">
      {g.title ? <h2 className="font-display text-lg font-bold text-content">{g.title}</h2> : null}
      {now ? (
        <>
          <figure className="relative overflow-hidden rounded-lg bg-muted">
            <img src={now.src} alt={now.caption} className="aspect-[4/3] w-full object-cover sm:aspect-[16/9]" />
            <figcaption className="bg-surface-raised px-s4 py-s2 text-sm text-content"><span className="font-bold">{now.caption}</span> <span className="text-content-subtle">{now.note} · {now.place}</span></figcaption>
          </figure>
          {g.photos.length > 1 ? <div className="flex gap-s2 overflow-x-auto pb-s1">{g.photos.map((x, i) => <button key={x.id} type="button" aria-label={x.caption || t('Photo {n}', { n: i + 1 })} aria-pressed={x === now} onClick={() => setAt(i)} className={`h-16 w-20 shrink-0 overflow-hidden rounded-md border-2 ${x === now ? 'border-primary' : 'border-transparent'}`}><img src={x.src} alt="" className="h-full w-full object-cover" /></button>)}</div> : null}
        </>
      ) : <p className="rounded-lg bg-muted p-s6 text-center text-content-subtle">{g.empty}</p>}
    </section>
  )
}
