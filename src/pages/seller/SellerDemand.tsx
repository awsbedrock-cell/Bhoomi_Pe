import { useSession } from '../../store/session'
import { derived, useRows } from '../../store/store'
import { num } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { StatCard } from '../../components/ui/StatCard'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge } from '../../components/ui/Badge'
import { fieldLabel, refTitle } from '../../components/domain/labels'

const METRICS = [
  ['visitCount7d', 'visitCountTotal'],
  ['shortlistCount7d', 'shortlistCountTotal'],
  ['qualifiedLeadCount7d', 'qualifiedLeadCountTotal'],
  ['visitRequestCount7d', 'visitRequestCountTotal'],
] as const

/** Aggregate-only demand; individual buyers are never shown (Seller Demand Visibility BR-001). */
export default function SellerDemand() {
  const { persona } = useSession()
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)
  const mine = new Set(useRows('listing').filter((l) => seller && l.sellerId === seller.id && l.status === 'VERIFIED').map((l) => l.id))
  const snaps = useRows('demandSnapshot').filter((d) => mine.has(String(d.listingId)))
  return (
    <div>
      <PageHeader title={S.seller.demandTitle} subtitle={S.seller.demandSubtitle} />
      {snaps.length === 0 ? <EmptyState title={S.seller.demandEmpty} /> : null}
      <div className="space-y-s6">
        {snaps.map((s) => {
          const trend = String(derived('demandSnapshot', s).trend)
          return (
            <Card key={s.id}>
              <CardHeader title={refTitle('listing', s.listingId)} action={<StatusBadge value={trend === 'Falling' ? 'WARN' : 'ACTIVE'} label={`${S.seller.trend}: ${trend}`} />} />
              <div className="grid grid-cols-2 gap-s3 md:grid-cols-4">
                {METRICS.map(([w, t]) => (
                  <StatCard key={w} label={fieldLabel('demandSnapshot', t).replace(' (total)', '')} value={num(s[w])} hint={`${S.seller.last7} · ${S.seller.total}: ${num(s[t])}`} />
                ))}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
