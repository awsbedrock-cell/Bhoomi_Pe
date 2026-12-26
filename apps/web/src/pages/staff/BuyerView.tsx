import { useParams } from 'react-router-dom'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRecord, useRows } from '@shared/store/store'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { EntityTable } from '../../components/entity/EntityTable'

/** Support sees exactly what a buyer sees: saved plots, requests, visits and deals — read only (Support Portal FR-004). */
export default function BuyerView() {
  const { id = '' } = useParams()
  const account = useRecord('account', id)
  const saved = useRows('savedListing').filter((r) => r.buyerId === id)
  const leads = useRows('buyerLead').filter((r) => r.buyerAccountId === id)
  const visits = useRows('siteVisit').filter((r) => r.buyerId === id)
  const deals = useRows('transactionMilestone').filter((r) => r.buyerId === id)
  const name = String(account?.name ?? id)
  const blocks = [
    { title: S.buyer.savedTitle, entity: 'savedListing' as const, rows: saved, cols: ['listingId', 'createdAt'] },
    { title: S.nav.buyerRequests, entity: 'buyerLead' as const, rows: leads, cols: ['listingId', 'actionType', 'status', 'createdAt'] },
    { title: S.nav.adminSiteVisits, entity: 'siteVisit' as const, rows: visits, cols: ['listingId', 'status', 'scheduledAt'] },
    { title: S.nav.buyerBookings, entity: 'transactionMilestone' as const, rows: deals, cols: ['listingId', 'stage', 'updatedAt'] },
  ]
  return (
    <div className="space-y-s6">
      <PageHeader backTo={`/admin/accounts/${id}`} backLabel={S.common.back} title={S.staff.buyerViewTitle} subtitle={fill(S.staff.buyerViewBody, { name })} />
      {blocks.map((b) => (
        <Card key={b.title}>
          <h2 className="mb-s3 text-lg font-extrabold text-content">{b.title}</h2>
          {b.rows.length ? <EntityTable entity={b.entity} rows={b.rows} columns={b.cols} /> : <p className="text-sm text-content-subtle">{S.common.none}</p>}
        </Card>
      ))}
    </div>
  )
}
