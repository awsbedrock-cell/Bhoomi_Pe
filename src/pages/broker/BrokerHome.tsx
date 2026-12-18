import { useSession } from '../../store/session'
import { registerBroker } from '../../store/workflows'
import { derived, useRows } from '../../store/store'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/Badge'
import { Alert } from '../../components/ui/Alert'
import { EntityForm } from '../../components/domain/EntityForm'
import { RecordDetail } from '../../components/domain/RecordDetail'
import { TransitionActions } from '../../components/domain/TransitionActions'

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
