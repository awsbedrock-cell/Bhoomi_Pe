import { Link } from 'react-router-dom'
import type { EntityRecord } from '../../lib/entity'
import { db, derived } from '../../store/store'
import { S } from '../../strings/en'
import { imagery } from '../../config/imagery'

type Pin = { listing: EntityRecord; boundary?: EntityRecord }

/**
 * Schematic plot map. Boundaries follow the PRD hard rule: drawn only when the derived
 * display treatment allows it (solid = verified, dashed = approximate); otherwise a pin and
 * "Boundary Pending". Map tiles replace the schematic background when a provider is chosen.
 */
export function PlotMap({ listings, focusId, height = 'h-80', linkPins = true }: { listings: EntityRecord[]; focusId?: string; height?: string; linkPins?: boolean }) {
  const pins: Pin[] = listings.map((l) => ({ listing: l, boundary: db.all('boundaryGeometry').find((b) => b.listingId === l.id) }))
  const districts = db.all('geography').filter((g) => g.type === 'DISTRICT')
  return (
    <figure className="overflow-hidden rounded-lg border border-border bg-ink">
      <svg viewBox="0 0 100 100" className={`w-full ${height}`} role="img" aria-label={S.map.title} preserveAspectRatio="xMidYMid slice">
        <image href={imagery.mapBase} x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice" />
        <rect x="0" y="0" width="100" height="100" className="fill-overlay/35" />
        <path d="M40 0 C 45 25, 55 45, 58 100" className="fill-none stroke-on-ink/50" strokeWidth="0.6" />
        <path d="M0 55 C 30 52, 60 56, 100 50" className="fill-none stroke-on-ink/50" strokeWidth="0.5" />
        <path d="M10 90 C 35 70, 60 66, 90 40" className="fill-none stroke-on-ink/40" strokeWidth="0.4" />
        {districts.map((d) => (
          <text key={d.id} x={Number(d.mapX)} y={Number(d.mapY) - 8} textAnchor="middle" className="fill-on-ink font-display" fontSize="3.2">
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
                <polygon points={String(boundary?.polygon)} className={`stroke-accent ${focus ? 'fill-accent/35' : 'fill-accent/20'}`} strokeWidth={focus ? 0.8 : 0.5} strokeDasharray={dashed ? '1.5 1' : undefined} />
              ) : null}
              <circle cx={x} cy={y} r={focus ? 2.2 : 1.6} className={focus ? 'fill-accent stroke-on-ink' : 'fill-on-ink stroke-ink'} strokeWidth="0.6" />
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
