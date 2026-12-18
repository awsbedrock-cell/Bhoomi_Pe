import { useSession } from '../../store/session'
import { useRows } from '../../store/store'
import { date, humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge } from '../../components/ui/Badge'
import { refTitle } from '../../components/domain/labels'

export default function Monitoring() {
  const { persona } = useSession()
  const subs = useRows('monitoringSubscription').filter((s) => s.ownerUserId === persona.accountId)
  const reports = useRows('fieldReport')
  return (
    <div>
      <PageHeader title={S.buyer.monitoringTitle} subtitle={S.buyer.monitoringSubtitle} />
      {subs.length === 0 ? <EmptyState title={S.buyer.monitoringEmpty} /> : null}
      <div className="space-y-s6">
        {subs.map((s) => {
          const mine = reports.filter((r) => r.subscriptionId === s.id && r.adminStatus === 'APPROVED')
          return (
            <Card key={s.id}>
              <CardHeader title={refTitle('listing', s.listingId)} subtitle={`${String(s.planName)} · ${humanize(s.visitFrequency)}`} action={<StatusBadge value={s.status} />} />
              <p className="mb-s2 text-xs font-semibold uppercase tracking-wide text-content-subtle">{S.buyer.reports}</p>
              {mine.length === 0 ? (
                <p className="text-sm text-content-subtle">{S.buyer.reportsEmpty}</p>
              ) : (
                <ul className="divide-y divide-border">
                  {mine.map((r) => (
                    <li key={r.id} className="py-s3">
                      <div className="flex flex-wrap items-center gap-s2">
                        <span className="text-sm font-medium text-content">{date(r.visitDate)}</span>
                        <span className="text-xs text-content-subtle">{humanize(r.reportKind)}</span>
                        {(r.statusFlags as string[]).map((f) => (
                          <StatusBadge key={f} value={f} />
                        ))}
                      </div>
                      <p className="mt-s1 text-sm text-content">{String(r.summary)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
