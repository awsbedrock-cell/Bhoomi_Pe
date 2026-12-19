import { useEffect } from 'react'
import { useSession } from '../../store/session'
import { peerBands } from '../../store/workflows'
import { db, derived, useRows } from '../../store/store'
import { num } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { StatCard } from '../../components/ui/StatCard'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge } from '../../components/ui/Badge'
import { fieldLabel, refTitle } from '../../components/domain/labels'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'

const METRICS = [
  ['visitCount7d', 'visitCountTotal'],
  ['shortlistCount7d', 'shortlistCountTotal'],
  ['qualifiedLeadCount7d', 'qualifiedLeadCountTotal'],
  ['visitRequestCount7d', 'visitRequestCountTotal'],
] as const

/** Aggregate-only demand; individual buyers are never shown (Seller Demand Visibility BR-001). */
export default function SellerDemand() {
  const { persona, actor } = useSession()
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)
  const listings = useRows('listing')
  const mine = new Set(listings.filter((l) => seller && l.sellerId === seller.id && ['VERIFIED', 'PAUSED'].includes(String(l.status))).map((l) => l.id))
  const snaps = useRows('demandSnapshot').filter((d) => mine.has(String(d.listingId)))
  useEffect(() => db.track('seller_demand_opened', { entityId: persona.sellerId }, 'SELLER'), [persona.sellerId])
  return (
    <div>
      <PageHeader title={S.seller.demandTitle} subtitle={S.seller.demandSubtitle} />
      {snaps.length === 0 ? <EmptyState title={S.seller.demandEmpty} /> : null}
      <div className="space-y-s6">
        {snaps.map((s) => {
          const trend = String(derived('demandSnapshot', s).trend)
          const paused = listings.find((l) => l.id === s.listingId)?.status === 'PAUSED'
          const bands = peerBands(s)
          return (
            <Card key={s.id}>
              <CardHeader title={refTitle('listing', s.listingId)} action={<StatusBadge value={trend === 'Falling' ? 'WARN' : 'ACTIVE'} label={`${S.seller.trend}: ${trend}`} />} />
              {paused ? (
                <div className="mb-s4">
                  <Alert tone="info">{S.seller.demandPaused}</Alert>
                </div>
              ) : null}
              {String(derived('demandSnapshot', s).readinessPrompt) ? (
                <div className="mb-s4">
                  <Alert tone="success">{String(derived('demandSnapshot', s).readinessPrompt)}</Alert>
                </div>
              ) : null}
              {String(derived('demandSnapshot', s).nudge) ? (
                <div className="mb-s4 flex flex-wrap items-center justify-between gap-s3 rounded-md border border-warning/30 bg-warning-soft px-s4 py-s3 text-sm text-warning">
                  <span>{String(derived('demandSnapshot', s).nudge)}</span>
                  <Button size="sm" variant="ghost" onClick={() => db.update('demandSnapshot', s.id, { nudgeDismissed: true }, actor)}>
                    {S.seller.nudgeDismiss}
                  </Button>
                </div>
              ) : null}
              <div className="grid grid-cols-2 gap-s3 md:grid-cols-4">
                {METRICS.map(([w, t]) => (
                  <StatCard key={w} label={fieldLabel('demandSnapshot', t).replace(' (total)', '')} value={num(s[w])} hint={`${S.seller.last7} · ${S.seller.total}: ${num(s[t])}`} />
                ))}
              </div>
              <div className="mt-s4 rounded-md bg-muted/60 px-s4 py-s3 text-sm" data-testid="peer-band">
                <p className="mb-s1 font-medium text-content">{S.seller.peerTitle}</p>
                {bands ? (
                  <ul className="flex flex-wrap gap-x-s6 gap-y-s1 text-content-subtle">
                    {(['visits', 'shortlists', 'interest'] as const).map((k) => (
                      <li key={k}>
                        {S.seller.peerMeasures[k]}: <span className="font-semibold text-content">{S.seller.peerBands[bands[k]]}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-content-subtle">{S.seller.peerNotEnough}</p>
                )}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
