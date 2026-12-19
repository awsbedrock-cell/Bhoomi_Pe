import { useSession } from '../../store/session'
import { markLeadContacted, registerBroker } from '../../store/workflows'
import { dateTime, humanize } from '../../lib/format'
import { Button } from '../../components/ui/Button'
import { refTitle } from '../../components/domain/labels'
import { derived, useRows } from '../../store/store'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/Badge'
import { Alert } from '../../components/ui/Alert'
import { EntityForm } from '../../components/domain/EntityForm'
import { RecordDetail } from '../../components/domain/RecordDetail'
import { TransitionActions } from '../../components/domain/TransitionActions'

/** Leads routed to me, with the 2-working-hour response window (Lead Routing PD-005). */
function MyLeads({ brokerId }: { brokerId: string }) {
  const { actor } = useSession()
  const leads = useRows('buyerLead').filter((l) => l.routedBrokerId === brokerId && l.status === 'ROUTED')
  return (
    <Card>
      <CardHeader title={S.broker.myLeads} subtitle={S.broker.myLeadsHint} />
      {leads.length === 0 ? (
        <p className="text-sm text-content-subtle">{S.broker.noLeads}</p>
      ) : (
        <ul className="divide-y divide-border">
          {leads.map((l) => {
            const status = String(derived('buyerLead', l).responseStatus)
            return (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-s3 py-s3 text-sm">
                <span className="min-w-0">
                  <span className="font-medium text-content">{String(l.name)}</span> · <a className="text-primary hover:underline" href={`tel:${String(l.mobile)}`}>{String(l.mobile)}</a>
                  <span className="block text-xs text-content-subtle">
                    {humanize(l.actionType)} · {refTitle('listing', l.listingId)}
                    {l.brokerRespondBy && !l.brokerRespondedAt ? ` · ${S.broker.respondBy} ${dateTime(l.brokerRespondBy)}` : ''}
                  </span>
                </span>
                <span className="flex items-center gap-s2">
                  <StatusBadge value={status} />
                  {!l.brokerRespondedAt ? (
                    <Button size="sm" onClick={() => markLeadContacted(l, actor)}>
                      {S.broker.markContacted}
                    </Button>
                  ) : null}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

export default function BrokerHome() {
  const { persona, actor } = useSession()
  const broker = useRows('broker').find((b) => b.accountId === persona.accountId)
  const account = useRows('account').find((a) => a.id === persona.accountId)

  if (!broker) {
    return (
      <div>
        <PageHeader title={S.broker.homeTitle} subtitle={S.broker.homeSubtitle} />
        <Card>
          <CardHeader title={S.broker.createProfile} subtitle={S.broker.noProfile} />
          <EntityForm
            entity="broker"
            actor={actor}
            staffView={false}
            defaults={{ name: account?.name ?? '', mobileNumber: account?.mobile ?? '', languages: [account?.language ?? 'EN'] }}
            only={['name', 'mobileNumber', 'operatingDistrict', 'pincodes', 'languages']}
            fixed={{ accountId: persona.accountId, status: 'MOBILE_VERIFIED', previousStatus: '', isVerified: false, isPayoutEligible: false, responseTimeHours: 0, closureRatePercent: 0, rating: 0, rejectionCount: 0, reapplyAllowedAt: '', internalReason: '' }}
            submitLabel={S.broker.createProfile}
            submitWith={(data) => registerBroker(data, actor)}
            onDone={() => undefined}
          />
        </Card>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title={S.broker.homeTitle} subtitle={S.broker.homeSubtitle} />
      <div className="grid gap-s6 lg:grid-cols-3">
        <div className="space-y-s6 lg:col-span-2">
          <Card>
            <CardHeader title={S.seller.kycTitle} action={<StatusBadge value={broker.status} />} />
            <TransitionActions entity="broker" record={broker} actor={actor} />
          </Card>
          <MyLeads brokerId={String(broker.id)} />
          <Card>
            <CardHeader title={S.broker.serviceArea} subtitle={S.broker.serviceAreaBody} />
            <Alert tone={broker.isVerified ? 'success' : 'warning'}>{String(derived('broker', broker).routingScore)}</Alert>
            <div className="mt-s4">
              <EntityForm entity="broker" actor={actor} staffView={false} initial={broker} only={['operatingDistrict', 'pincodes', 'languages']} onDone={() => undefined} />
            </div>
          </Card>
        </div>
        <Card>
          <CardHeader title={S.account.profile} />
          <RecordDetail entity="broker" record={broker} staffView={false} />
        </Card>
      </div>
    </div>
  )
}
