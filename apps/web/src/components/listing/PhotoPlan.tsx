import { useState } from 'react'
import type { EntityRecord } from '@shared/lib/entity'
import { dateTime, humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'

/**
 * Photo plan — the listing's aerial view with a numbered pin where each approved photo was
 * taken, and a strip of time-stamped, geo-tagged photos underneath. Pin and card share a number.
 */
export function PhotoPlan({ photos }: { photos: EntityRecord[] }) {
  const [active, setActive] = useState(0)
  if (!photos.length) return <p className="text-sm text-content-subtle">{S.pdp.galleryEmpty}</p>
  const current = photos[Math.min(active, photos.length - 1)]
  return (
    <div className="space-y-s4" data-testid="photo-plan">
      <div className="relative overflow-hidden rounded-lg bg-ink">
        <img src={String(current.src)} alt={String(current.caption)} className="aspect-[16/9] w-full object-cover" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-overlay/70 via-transparent to-overlay/20" />
        <svg viewBox="0 0 100 56.25" className="absolute inset-0 h-full w-full" role="group" aria-label={S.pdp.gallery}>
          {photos.map((p, i) => {
            const on = i === active
            const cx = Number(p.planX)
            const cy = Number(p.planY) * 0.5625
            return (
              <g key={p.id} role="button" tabIndex={0} aria-label={`${i + 1}. ${String(p.caption)}`} onClick={() => setActive(i)} onKeyDown={(e) => e.key === 'Enter' && setActive(i)} className="cursor-pointer">
                <circle cx={cx} cy={cy} r={on ? 2.6 : 2.1} className={on ? 'fill-accent stroke-on-ink' : 'fill-ink/80 stroke-accent'} strokeWidth="0.5" />
                <text x={cx} y={cy + 0.9} textAnchor="middle" fontSize="2.4" fontWeight="700" className={on ? 'fill-on-accent' : 'fill-on-ink'}>
                  {i + 1}
                </text>
              </g>
            )
          })}
        </svg>
        <div className="absolute bottom-s3 left-s4 right-s4 flex flex-wrap items-end justify-between gap-s2 text-on-ink">
          <div>
            <p className="font-display text-lg">{String(current.caption)}</p>
            <p className="text-xs text-on-ink/80">
              {dateTime(current.capturedAt)} · {Number(current.geoLat).toFixed(4)}, {Number(current.geoLng).toFixed(4)}
            </p>
          </div>
          <span className="rounded-pill bg-overlay/60 px-s3 py-1 text-xs backdrop-blur">{humanize(current.view)}</span>
        </div>
      </div>
      <div className="flex snap-x snap-mandatory gap-s3 overflow-x-auto pb-s1">
        {photos.map((p, i) => (
          <button key={p.id} type="button" onClick={() => setActive(i)} className={`group relative w-44 shrink-0 snap-start overflow-hidden rounded-md border-2 text-left transition ${i === active ? 'border-accent' : 'border-transparent hover:border-border'}`}>
            <img src={String(p.thumbSrc || p.src)} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
            <span className="absolute left-s2 top-s2 flex h-6 w-6 items-center justify-center rounded-pill bg-ink/85 text-xs font-bold text-on-ink">{i + 1}</span>
            <span className="absolute right-s2 top-s2 rounded-pill bg-ink/75 px-s2 py-0.5 text-[11px] text-on-ink">{dateTime(p.capturedAt)}</span>
            <span className="block truncate bg-surface-raised px-s2 py-1.5 text-xs text-content">{String(p.caption)}</span>
          </button>
        ))}
      </div>
      <p className="text-[11px] text-content-subtle">{String(current.credit)}</p>
    </div>
  )
}
