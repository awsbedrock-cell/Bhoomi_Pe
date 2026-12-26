import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { S } from '@shared/strings/en'
import { db, derived, useRows } from '@shared/store/store'
import { recordShareClick } from '@shared/store/workflows'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { ButtonLink } from '../../components/ui/Button'
import { KeyValueList } from '../../components/ui/KeyValueList'
import { Badge } from '../../components/ui/Badge'

/** What a family member sees from a shared link: public details only, no contacts or documents (Share & Save BR-002). */
export default function SharedLink() {
  const { shareId = '' } = useParams()
  const broker = useRows('brokerShareEvent').find((e) => e.id === shareId)
  const buyer = useRows('buyerShareEvent').find((e) => e.id === shareId)
  const listingId = String(broker?.listingId ?? buyer?.listingId ?? '')
  const listing = db.get('listing', listingId)
  useEffect(() => {
    if (broker) recordShareClick(String(broker.brokerId), listingId)
    else if (buyer) db.create('buyerShareClickEvent', { shareEventId: buyer.id, listingId, clickedAt: new Date().toISOString() }, { role: 'GUEST', label: 'Shared link', id: '' })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- count one open per visit
  }, [shareId])
  if (!listing || listing.status !== 'VERIFIED') return <EmptyState title={S.buy.sharedGone} body={S.buy.sharedGoneBody} action={<ButtonLink to="/">{S.tabs.buy}</ButtonLink>} />
  const d = derived('listing', listing)
  return (
    <div className="max-w-2xl">
      <PageHeader eyebrow={S.buy.sharedTitle} title={String(listing.title)} subtitle={S.buy.sharedBody} />
      <Card>
        <Badge tone="success">{S.search.verifiedBadge}</Badge>
        <KeyValueList items={[
          { key: 'p', label: S.sell.steps.price, value: String(d.priceDisplay) },
          { key: 's', label: S.sell.steps.size, value: String(d.sizeDisplay) },
          { key: 'l', label: S.sell.steps.location, value: String(listing.locationText) },
        ]} />
        <ButtonLink to={`/listings/${listing.id}${broker ? `?ref=${String(broker.brokerId)}` : ''}`} className="mt-s4">{S.buy.sharedOpen}</ButtonLink>
      </Card>
    </div>
  )
}
