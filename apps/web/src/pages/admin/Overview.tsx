import { useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatCard } from '../../components/ui/StatCard'
import { Section } from '../../components/ui/Section'
import { EntityScreen } from '../../components/entity/EntityScreen'
import { HighDemand } from '../../components/operations/OpsPanels'

export default function Overview() {
  const { actor } = useSession()
  const listings = useRows('listing')
  const sellers = useRows('seller')
  const brokers = useRows('broker')
  const visits = useRows('siteVisit')
  const complaints = useRows('complaint')
  const refunds = useRows('refundCase')
  const reports = useRows('fieldReport')
  const claims = useRows('attributionClaim')
  const content = useRows('trustContent')
  const queues = [
    { id: 'verification', to: '/admin/verification', n: listings.filter((l) => ['SUBMITTED', 'UNDER_REVIEW'].includes(String(l.status))).length },
    { id: 'kyc', to: '/admin/kyc', n: sellers.filter((s) => s.kycStatus === 'KYC_SUBMITTED').length + brokers.filter((b) => b.status === 'KYC_SUBMITTED').length },
    { id: 'visits', to: '/admin/site-visits', n: visits.filter((v) => ['REQUESTED', 'PENDING_READINESS'].includes(String(v.status))).length },
    { id: 'complaints', to: '/admin/complaints', n: complaints.filter((c) => c.status !== 'CLOSED' && c.status !== 'MERGED').length },
    { id: 'refunds', to: '/admin/payments', n: refunds.filter((r) => ['REQUESTED', 'UNDER_REVIEW'].includes(String(r.status))).length },
    { id: 'fieldReports', to: '/admin/monitoring', n: reports.filter((r) => r.adminStatus === 'PENDING').length },
    { id: 'claims', to: '/admin/brokers', n: claims.filter((c) => ['SUBMITTED', 'DUPLICATE_REVIEW', 'DISPUTED'].includes(String(c.status))).length },
    { id: 'content', to: '/admin/trust-content', n: content.filter((c) => c.status === 'UNDER_REVIEW').length },
  ]
  return (
    <div>
      <PageHeader title={S.admin.overviewTitle} subtitle={S.admin.overviewSubtitle} />
      <div className="mb-s8 grid grid-cols-2 gap-s3 md:grid-cols-4">
        {queues.map((q) => (
          <StatCard key={q.id} label={S.admin.queues[q.id]} value={q.n} to={q.to} />
        ))}
      </div>
      <Section>
        <HighDemand />
      </Section>
      <Section title={S.admin.recentAudit}>
        <EntityScreen entity="auditLog" actor={actor} staffView columns={['createdAt', 'actorLabel', 'action', 'targetId', 'fromState', 'toState', 'result']} statusTabs={false} />
      </Section>
    </div>
  )
}
