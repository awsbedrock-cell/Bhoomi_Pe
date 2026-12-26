import { useEffect } from 'react'
import { useSession } from '@shared/store/session'
import { db, useRows } from '@shared/store/store'
import { brand } from '@shared/config/brand'
import { fill, humanize } from '@shared/lib/format'

import { S } from '@shared/strings/en'
import { DealPrices } from '../../components/deal/AgreedPrice'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatCard, StatGrid } from '../../components/ui/StatCard'
import { EntityScreen } from '../../components/entity/EntityScreen'

const HIGHLIGHT = ['LEAD', 'NEGOTIATION', 'DISPUTED'] as const

/** Read-only for brokers — every stage and commission move is staff-only (Deal Dashboard §17). */
export default function Deals() {
  const { persona, actor } = useSession()
  const broker = useRows('broker').find((b) => b.accountId === persona.accountId)
  const deals = useRows('deal').filter((d) => broker && d.brokerId === broker.id)
  const listings = useRows('listing')
  useEffect(() => db.track('deal_dashboard_opened', { entityId: persona.accountId }, 'BROKER'), [persona.accountId])
  return (
    <div>
      <PageHeader title={S.broker.dealsTitle} subtitle={fill(S.broker.dealsSubtitle, { brand: brand.name })} />
      <div className="mb-s6">
        <DealPrices listingIds={listings.filter((l) => broker && l.brokerId === broker.id).map((l) => l.id)} />
      </div>
      <StatGrid>
        <StatCard label={S.common.all} value={deals.length} />
        {HIGHLIGHT.map((st) => (
          <StatCard key={st} label={humanize(st)} value={deals.filter((d) => d.stage === st).length} />
        ))}
      </StatGrid>
      <EntityScreen entity="deal" actor={actor} staffView={false} filter={(r) => Boolean(broker) && r.brokerId === broker?.id} columns={['listingId', 'brokerStageLabel', 'stage', 'commissionStatus', 'blockerCategory', 'updatedAt']} />
    </div>
  )
}
