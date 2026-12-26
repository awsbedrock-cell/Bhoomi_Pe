import { S } from '@shared/strings/en'
import { useRows } from '@shared/store/store'
import { EmptyState } from '../../components/ui/EmptyState'
import { ButtonLink } from '../../components/ui/Button'
import { ListingCard } from '../../components/listing/ListingCard'

/** A land that stopped being live while you browsed shows a plain message and similar land (PDP EC-001). */
export default function ListingUnavailable() {
  const live = useRows('listing').filter((l) => l.status === 'VERIFIED')
  const media = useRows('mediaAsset')
  return (
    <div className="space-y-s6">
      <EmptyState title={S.pdp.unavailableTitle} body={S.pdp.unavailableBody} action={<ButtonLink to="/search">{S.pdp.back}</ButtonLink>} />
      <div className="grid gap-s4 sm:grid-cols-2 lg:grid-cols-3">
        {live.slice(0, 3).map((l) => (
          <ListingCard key={l.id} listing={l} cover={media.find((m) => m.listingId === l.id && m.reviewStatus === 'APPROVED')} />
        ))}
      </div>
    </div>
  )
}
