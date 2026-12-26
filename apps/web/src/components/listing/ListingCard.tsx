import { Link } from 'react-router-dom'
import type { EntityRecord } from '@shared/lib/entity'
import { derived } from '@shared/store/store'
import { humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { refTitle } from '@shared/lib/labels'

/** Buyer-facing listing card — public fields only (title, place, size, price, type, verified badge). */
export function ListingCard({ listing, cover }: { listing: EntityRecord; cover?: EntityRecord }) {
  const d = derived('listing', listing)
  return (
    <Link to={`/listings/${listing.id}`} className="group block overflow-hidden rounded-lg border border-border bg-surface-raised shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-pop" data-testid="listing-card">
      <div className="relative aspect-[16/10] overflow-hidden bg-map-land">
        {cover ? <img src={String(cover.thumbSrc || cover.src)} alt={String(cover.caption)} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : null}
        <div className="absolute inset-0 bg-gradient-to-t from-overlay/80 via-overlay/10 to-transparent" />
        <span className="absolute left-s3 top-s3 inline-flex items-center gap-s1 rounded-pill bg-surface-raised/95 px-s3 py-1 text-xs font-semibold text-primary shadow-card">
          <span className="h-1.5 w-1.5 rounded-pill bg-accent" aria-hidden="true" />
          {S.search.verifiedBadge}
        </span>
        <div className="absolute inset-x-s4 bottom-s3 flex items-end justify-between gap-s3 text-on-ink">
          <span className="font-display text-2xl font-extrabold tracking-tight">{String(d.priceDisplay)}</span>
          <span className="text-sm text-on-ink/85">{String(d.sizeDisplay)}</span>
        </div>
      </div>
      <div className="space-y-1 p-s4 sm:p-s6">
        <p className="text-xs font-semibold text-accent-ink">{humanize(listing.propertyType)}</p>
        <h3 className="line-clamp-2 font-display text-lg font-extrabold tracking-tight leading-snug text-content group-hover:text-primary">{String(listing.title)}</h3>
        <p className="text-sm text-content-subtle">{String(listing.locationText || refTitle('geography', listing.district))}</p>
      </div>
    </Link>
  )
}
