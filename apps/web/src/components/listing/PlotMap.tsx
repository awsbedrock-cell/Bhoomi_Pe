import { Link } from 'react-router-dom'
import type { EntityRecord } from '@shared/lib/entity'
import { db, derived } from '@shared/store/store'
import { S } from '@shared/strings/en'
import { imagery } from '@shared/config/imagery'

type Pin = { listing: EntityRecord; boundary?: EntityRecord }

/**
 * Schematic plot map. Boundaries follow the PRD hard rule: drawn only when the derived
 * display treatment allows it (solid = verified, dashed = approximate); otherwise a pin and
 * "Boundary Pending". Map tiles replace the schematic background when a provider is chosen.
 */
export function PlotMap({ listings, focusId, height = 'h-80', linkPins = true, aspect = 3 }: { listings: EntityRecord[]; focusId?: string; height?: string; linkPins?: boolean; aspect?: number }) {
  const pins: Pin[] = listings.map((l) => ({ listing: l, boundary: db.all('boundaryGeometry').find((b) => b.listingId === l.id) }))
  const districts = db.all('geography').filter((g) => g.type === 'DISTRICT')
  // Fit the view to the pins shown (one plot → close-up; a search → its region), shaped to the map's wide frame.
  const pts = pins.flatMap(({ listing, boundary }) => [
    [Number(listing.mapX), Number(listing.mapY)],
    ...String(boundary?.polygon ?? '').split(' ').filter(Boolean).map((p) => p.split(',').map(Number)),
  ]).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y))
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const PAD = 7
  const minW = pins.length <= 1 ? 16 : 28
  const spanX = pts.length ? Math.max(...xs) - Math.min(...xs) + PAD * 2 : 100
  const spanY = pts.length ? Math.max(...ys) - Math.min(...ys) + PAD * 2 : 100 / aspect
  const w = Math.max(minW, spanX, spanY * aspect)
  const h = w / aspect
  const cx = pts.length ? (Math.max(...xs) + Math.min(...xs)) / 2 : 50
  const cy = pts.length ? (Math.max(...ys) + Math.min(...ys)) / 2 : 50
  const x0 = cx - w / 2
  const y0 = cy - h / 2
  const k = w / 100
  return (
    <figure className="overflow-hidden rounded-lg border border-border bg-ink">
      <svg viewBox={`${x0} ${y0} ${w} ${h}`} className={`w-full ${height}`} role="img" aria-label={S.map.title} preserveAspectRatio="xMidYMid slice">
        <image href={imagery.mapBase} x={x0} y={y0} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
        <rect x={x0} y={y0} width={w} height={h} className="fill-overlay/35" />
        <path d="M40 0 C 45 25, 55 45, 58 100" className="fill-none stroke-on-ink/50" strokeWidth="0.6" />
        <path d="M0 55 C 30 52, 60 56, 100 50" className="fill-none stroke-on-ink/50" strokeWidth="0.5" />
        <path d="M10 90 C 35 70, 60 66, 90 40" className="fill-none stroke-on-ink/40" strokeWidth="0.4" />
        {districts.map((d) => (
          <text key={d.id} x={Number(d.mapX)} y={Number(d.mapY) - 4.5 * k} textAnchor="middle" className="fill-on-ink font-display" fontSize={2.2 * k}>
            {String(d.name)}
          </text>
        ))}
        {pins.map(({ listing, boundary }) => {
          const treatment = boundary ? String(derived('boundaryGeometry', boundary).displayTreatment) : 'NO_BOUNDARY'
          const focus = listing.id === focusId
          const showPolygon = treatment !== 'NO_BOUNDARY' && boundary?.polygon
          const dashed = treatment === 'SUBMITTED_DASHED'
          const x = Number(listing.mapX)
          const y = Number(listing.mapY)
          const pin = (
            <g key={listing.id} data-treatment={treatment}>
              {showPolygon ? (
                <polygon points={String(boundary?.polygon)} className={`stroke-accent ${focus ? 'fill-accent/35' : 'fill-accent/20'}`} strokeWidth={(focus ? 0.8 : 0.5) * k} strokeDasharray={dashed ? `${1.5 * k} ${k}` : undefined} />
              ) : null}
              <circle cx={x} cy={y} r={(focus ? 1.5 : 1.1) * k} className={focus ? 'fill-accent stroke-on-ink' : 'fill-on-ink stroke-ink'} strokeWidth={0.4 * k} />
            </g>
          )
          return linkPins ? (
            <Link key={listing.id} to={`/listings/${listing.id}`} aria-label={String(listing.title)} onClick={() => db.track('map_pin_clicked', { entityId: listing.id })}>
              {pin}
            </Link>
          ) : (
            pin
          )
        })}
      </svg>
      <figcaption className="flex flex-wrap items-center gap-x-s4 gap-y-s1 border-t border-border bg-surface-raised px-s3 py-s2 text-xs text-content-subtle">
        <span className="flex items-center gap-s1">
          <span className="inline-block h-3 w-4 border border-accent bg-accent/30" />
          {S.map.legendExact}
        </span>
        <span className="flex items-center gap-s1">
          <span className="inline-block h-3 w-4 border border-dashed border-accent bg-accent/15" />
          {S.map.legendApprox}
        </span>
        <span className="flex items-center gap-s1">
          <span className="inline-block h-2.5 w-2.5 rounded-pill bg-accent" />
          {S.map.legendPending}
        </span>
        <span className="ml-auto">{S.map.tileNote}</span>
      </figcaption>
    </figure>
  )
}
