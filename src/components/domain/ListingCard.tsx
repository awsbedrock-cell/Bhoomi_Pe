import { Link } from 'react-router-dom'
import type { EntityRecord } from '../../lib/entity'
import { derived } from '../../store/store'
import { humanize } from '../../lib/format'
import { Badge } from '../ui/Badge'
import { S } from '../../strings/en'
import { refTitle } from './labels'

const tones: Record<string, string> = { land: 'bg-map-land', road: 'bg-map-road', water: 'bg-map-water' }

/** Buyer-facing listing card — public fields only (title, place, size, price, type, verified badge). */
export function ListingCard({ listing, cover = 'land' }: { listing: EntityRecord; cover?: string }) {
  const d = derived('listing', listing)
  return (
    <Link to={`/listings/${listing.id}`} className="group block overflow-hidden rounded-lg border border-border bg-surface-raised shadow-card transition-shadow hover:shadow-pop" data-testid="listing-card">
      <div className={`relative h-36 ${tones[cover] ?? tones.land}`}>
        <div className="absolute inset-0 bg-gradient-to-t from-overlay/30 to-transparent" />
        <div className="absolute left-s3 top-s3">
          <Badge tone="success">{S.search.verifiedBadge}</Badge>
        </div>
      </div>
      <div className="space-y-s1 p-s4">
        <p className="text-xs font-medium uppercase tracking-wide text-content-subtle">{humanize(listing.propertyType)}</p>
        <h3 className="line-clamp-2 font-semibold text-content group-hover:text-primary">{String(listing.title)}</h3>
        <p className="text-sm text-content-subtle">{String(listing.locationText || refTitle('geography', listing.district))}</p>
        <div className="flex items-center justify-between pt-s2">
          <span className="text-base font-bold text-content">{String(d.priceDisplay)}</span>
          <span className="text-sm text-content-subtle">{String(d.sizeDisplay)}</span>
        </div>
      </div>
    </Link>
  )
}
