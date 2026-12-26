import { Link } from 'react-router-dom'
import { S } from '@shared/strings/en'
import { useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Alert } from '../../components/ui/Alert'
import { StatCard } from '../../components/ui/StatCard'
import { EmptyState } from '../../components/ui/EmptyState'
import { ButtonLink } from '../../components/ui/Button'

/** One place for the broker: claims, deals, leads (prototype "Broker: my work"). */
export default function BrokerWork() {
  const { persona } = useSession()
  const broker = useRows('broker').find((b) => b.accountId === persona.accountId)
  const claims = useRows('attributionClaim').filter((c) => c.brokerId === broker?.id)
  const deals = useRows('deal').filter((d) => d.brokerId === broker?.id)
  const leads = useRows('buyerLead').filter((l) => l.routedBrokerId === broker?.id && l.status === 'ROUTED' && !l.brokerRespondedAt)
  if (!broker) return <EmptyState title={S.broker.noProfile} action={<ButtonLink to="/sell/broker-area">{S.broker.createProfile}</ButtonLink>} />
  return (
    <div>
      <PageHeader title={S.brokerWork.workTitle} subtitle={S.brokerWork.workBody} actions={<ButtonLink to="/broker/claims/new">{S.brokerWork.newClaimTitle}</ButtonLink>} />
      {!broker.isVerified ? <div className="mb-s6"><Alert tone="warning">{S.brokerWork.limited}</Alert></div> : null}
      <div className="grid grid-cols-1 gap-s3 sm:grid-cols-3">
        <StatCard label={S.brokerWork.claimsOpen} value={claims.filter((c) => ['SUBMITTED', 'DUPLICATE_REVIEW', 'DISPUTED'].includes(String(c.status))).length} to="/broker/claims" />
        <StatCard label={S.brokerWork.dealsLive} value={deals.filter((d) => d.status !== 'CLOSED').length} to="/broker/deals" />
        <StatCard label={S.brokerWork.leadsWaiting} value={leads.length} to="/broker/leads" />
      </div>
      <p className="mt-s6 text-sm">
        <Link to="/broker/share" className="font-bold text-primary hover:underline">{S.nav.brokerShare}</Link> · <Link to="/broker/payouts" className="font-bold text-primary hover:underline">{S.nav.brokerPayouts}</Link> · <Link to="/broker/area" className="font-bold text-primary hover:underline">{S.brokerWork.areaTitle}</Link>
      </p>
    </div>
  )
}
