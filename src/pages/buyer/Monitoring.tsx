import { useEffect, useState } from 'react'
import { useSession } from '../../store/session'
import { db, derived, useRows } from '../../store/store'
import { requestMonitoring, requestRecheck } from '../../store/workflows'
import { date, fill, humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { SelectField } from '../../components/ui/Field'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge } from '../../components/ui/Badge'
import { refTitle } from '../../components/entity/labels'

/** Owner's monitoring view: request, scope, upcoming / delayed visits, approved reports, recheck (Remote Monitoring, Monitoring Reports). */
export default function Monitoring() {
  const { persona, actor } = useSession()
  const subs = useRows('monitoringSubscription').filter((s) => s.ownerUserId === persona.accountId)
  const reports = useRows('fieldReport')
  const tasks = useRows('monitoringFieldTask')
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)
  const ownListings = useRows('listing').filter((l) => seller && l.sellerId === seller.id && l.status !== 'ARCHIVED')
  const [pick, setPick] = useState('')
  const [msg, setMsg] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  useEffect(() => db.track('monitoring_overview_opened', { entityId: persona.accountId }, actor.role), [persona.accountId, actor.role])

  return (
    <div>
      <PageHeader title={S.buyer.monitoringTitle} subtitle={S.buyer.monitoringSubtitle} />
      <div className="mb-s6">
        <Alert tone="info">{S.buyer.monitoringScope}</Alert>
      </div>
      {ownListings.length ? (
        <Card className="mb-s6">
          <CardHeader title={S.buyer.requestMonitoringTitle} subtitle={S.buyer.requestMonitoringBody} />
          <form
            className="flex flex-wrap items-end gap-s3"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              const res = requestMonitoring(pick, persona.accountId, actor)
              if (res.ok) {
                setMsg(S.buyer.requestMonitoringDone)
                setErrors([])
              } else setErrors([...res.errors, ...Object.values(res.fieldErrors)])
            }}
          >
            <div className="w-72">
              <SelectField id="mon-listing" label={S.buyer.pickListing} value={pick} onChange={setPick} options={ownListings.map((l) => l.id)} labels={Object.fromEntries(ownListings.map((l) => [l.id, String(l.title)]))} />
            </div>
            <Button type="submit" disabled={!pick}>
              {S.buyer.requestMonitoringAction}
            </Button>
          </form>
          <div className="mt-s3 space-y-s2">
            {msg ? <Alert tone="success">{msg}</Alert> : null}
            <ErrorList title={S.common.errorsTitle} errors={errors} />
          </div>
        </Card>
      ) : null}
      {subs.length === 0 ? <EmptyState title={S.buyer.monitoringEmpty} /> : null}
      <div className="space-y-s6">
        {subs.map((s) => {
          const mine = reports.filter((r) => r.subscriptionId === s.id && r.adminStatus === 'APPROVED')
          const upcoming = tasks.filter((t) => t.subscriptionId === s.id && ['SCHEDULED', 'ASSIGNED'].includes(String(t.status)))
          return (
            <Card key={s.id}>
              <CardHeader
                title={refTitle('listing', s.listingId)}
                subtitle={`${String(s.planName)} · ${humanize(s.visitFrequency)}`}
                action={
                  <div className="flex items-center gap-s2">
                    <StatusBadge value={s.status} />
                    {s.status === 'ACTIVE' ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          const res = requestRecheck(s, actor)
                          setMsg(res.ok ? S.buyer.recheckDone : '')
                          setErrors(res.ok ? [] : res.errors)
                        }}
                      >
                        {S.buyer.recheck}
                      </Button>
                    ) : null}
                  </div>
                }
              />
              {s.limited ? (
                <div className="mb-s3">
                  <Alert tone="warning">{String(s.limitationNote)}</Alert>
                </div>
              ) : null}
              <p className="mb-s2 text-xs font-semibold uppercase tracking-wide text-content-subtle">{S.buyer.upcomingVisits}</p>
              {upcoming.length === 0 ? (
                <p className="mb-s4 text-sm text-content-subtle">{S.buyer.noUpcoming}</p>
              ) : (
                <ul className="mb-s4 space-y-s1">
                  {upcoming.map((t) => (
                    <li key={t.id} className="flex flex-wrap items-center gap-s2 text-sm">
                      <span>{date(t.dueDate)}</span>
                      <span className="text-content-subtle">{humanize(t.kind)}</span>
                      <StatusBadge value={String(derived('monitoringFieldTask', t).timeliness)} />
                    </li>
                  ))}
                </ul>
              )}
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
                      {r.mediaRetainUntil ? <p className="mt-s1 text-xs text-content-subtle">{fill(S.buyer.retainedUntil, { date: date(r.mediaRetainUntil) })}</p> : null}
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
