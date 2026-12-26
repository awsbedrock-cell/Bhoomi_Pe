import { useNavigate } from 'react-router-dom'
import { useSession } from '@shared/store/session'
import { derived, useRows } from '@shared/store/store'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { ButtonLink } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { EntityTable } from '../../components/entity/EntityTable'

export default function MyListings() {
  const { persona } = useSession()
  const navigate = useNavigate()
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)
  const rows = useRows('listing').filter((l) => seller && l.sellerId === seller.id)
  return (
    <div>
      <PageHeader title={S.seller.listingsTitle} subtitle={S.seller.listingsSubtitle} actions={<ButtonLink to="/seller/listings/new">{S.seller.newListing}</ButtonLink>} />
      <EntityTable
        entity="listing"
        rows={rows}
        onOpen={(r) => navigate(`/seller/listings/${r.id}`)}
        empty={<EmptyState title={S.common.noRecords} action={<ButtonLink to="/seller/listings/new">{S.seller.newListing}</ButtonLink>} />}
        columns={[
          'listingId',
          'title',
          'propertyType',
          { key: 'sellerStatusLabel', render: (r) => <StatusBadge value={r.status} label={String(derived('listing', r).sellerStatusLabel)} /> },
          'priceDisplay',
          'createdAt',
        ]}
      />
    </div>
  )
}
