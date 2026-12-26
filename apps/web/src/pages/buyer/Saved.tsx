import { useSession } from '@shared/store/session'
import { useRows } from '@shared/store/store'
import { toggleSave } from '@shared/store/workflows'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { EmptyState } from '../../components/ui/EmptyState'
import { Button, ButtonLink } from '../../components/ui/Button'
import { ListingCard } from '../../components/listing/ListingCard'

export default function Saved() {
  const { persona, actor, guestSessionId } = useSession()
  const saves = useRows('savedListing').filter((s) => !s.deletedAt && s.buyerId === persona.accountId)
  const listings = useRows('listing')
  const media = useRows('mediaAsset')
  return (
    <div>
      <PageHeader title={S.buyer.savedTitle} subtitle={S.buyer.savedSubtitle} />
      {saves.length === 0 ? (
        <EmptyState title={S.buyer.savedEmpty} action={<ButtonLink to="/search">{S.nav.search}</ButtonLink>} />
      ) : (
        <div className="grid gap-s4 sm:grid-cols-2 xl:grid-cols-3">
          {saves.map((s) => {
            const l = listings.find((x) => x.id === s.listingId)
            if (!l) return null
            return (
              <div key={s.id} className="space-y-s2">
                {l.status === 'VERIFIED' ? <ListingCard listing={l} cover={media.find((m) => m.listingId === l.id && m.reviewStatus === 'APPROVED')} /> : <EmptyState title={S.pdp.unavailableTitle} />}
                <Button variant="ghost" size="sm" onClick={() => toggleSave(l.id, persona.accountId, guestSessionId, actor)}>
                  {S.buyer.remove}
                </Button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
