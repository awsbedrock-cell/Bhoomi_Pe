import { S } from '@shared/strings/en'
import { useRows } from '@shared/store/store'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatCard } from '../../components/ui/StatCard'

/** Broker desk: one door to everything about brokers (claims, disputes, deals, payouts, rules, routing, shares, settings). */
export default function BrokerDesk() {
  const claims = useRows('attributionClaim')
  const disputes = useRows('attributionDispute')
  const deals = useRows('deal')
  const payouts = useRows('commissionPayout')
  const rules = useRows('commissionRule')
  const leads = useRows('buyerLead')
  const shares = useRows('brokerShareEvent')
  const tiles = [
    { label: S.admin.tabClaims, n: claims.filter((c) => ['SUBMITTED', 'DUPLICATE_REVIEW'].includes(String(c.status))).length, to: '/admin/brokers/claims' },
    { label: S.admin.tabDisputes, n: disputes.filter((d) => !['RESOLVED', 'REJECTED'].includes(String(d.status))).length, to: '/admin/brokers/disputes' },
    { label: S.admin.tabDeals, n: deals.length, to: '/admin/brokers/deals' },
    { label: S.admin.tabPayouts, n: payouts.filter((p) => p.status !== 'PAID').length, to: '/admin/brokers/payouts' },
    { label: S.admin.tabRules, n: rules.length, to: '/admin/brokers/commission-rules' },
    { label: S.admin.tabRouting, n: leads.filter((l) => l.status === 'ROUTING_FAILED').length, to: '/admin/brokers/routing' },
    { label: S.admin.tabShareMessages, n: shares.filter((s) => s.messageStatus === 'HELD').length, to: '/admin/brokers/shares' },
    { label: S.admin.tabRoutingSettings, n: 1, to: '/admin/brokers/settings' },
  ]
  return (
    <div>
      <PageHeader title={S.ops.brokerDeskTitle} subtitle={S.ops.brokerDeskBody} />
      <div className="grid grid-cols-2 gap-s3 md:grid-cols-4">
        {tiles.map((t) => <StatCard key={t.to} label={t.label} value={t.n} to={t.to} />)}
      </div>
    </div>
  )
}
