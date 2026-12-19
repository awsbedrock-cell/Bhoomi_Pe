import { Link } from 'react-router-dom'
import { useSession } from '../../store/session'
import { useRows } from '../../store/store'
import { StatusBadge } from '../../components/ui/Badge'
import { Card, CardHeader } from '../../components/ui/Card'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'

export default function Verification() {
  const { actor } = useSession()
  const queue = useRows('listing').filter((l) => ['SUBMITTED', 'UNDER_REVIEW', 'PENDING_INFO', 'HOLD', 'INTERNAL_APPROVED', 'VERIFIED', 'REJECTED'].includes(String(l.status)))
  return (
    <div>
      <PageHeader title={S.admin.verificationTitle} subtitle={S.admin.verificationSubtitle} />
      <Card className="mb-s6">
        <CardHeader title={S.admin.reviewQueue} subtitle={S.admin.reviewQueueHint} />
        <ul className="divide-y divide-border">
          {queue.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-s2 py-s2 text-sm">
              <span className="min-w-0 truncate">
                <span className="font-medium text-content">{String(l.title)}</span> <span className="text-xs text-content-subtle">{String(l.listingId || l.id)}</span>
              </span>
              <span className="flex items-center gap-s3">
                <StatusBadge value={l.status} />
                <Link to={`/admin/verification/${l.id}`} className="font-semibold text-primary hover:underline" data-testid={`review-${l.id}`}>
                  {S.admin.openReview}
                </Link>
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <TabbedEntityScreens
        tabs={[
          { id: 'queue', label: S.nav.adminVerification, render: () => <EntityScreen entity="listing" actor={actor} staffView filter={(r) => !r.isAppeal} columns={['listingId', 'title', 'sellerId', 'district', 'status', 'highRisk', 'duplicateFlag', 'submittedAt']} canEdit editFields={['highRisk', 'mapX', 'mapY']} /> },
          { id: 'appeals', label: S.admin.tabAppeals, render: () => <EntityScreen entity="listing" actor={actor} staffView filter={(r) => Boolean(r.isAppeal) || Number(r.appealCount ?? 0) > 0} columns={['listingId', 'title', 'status', 'appealCount', 'appealReason', 'rejectedBy']} /> },
          { id: 'decisions', label: S.admin.decisions, render: () => <EntityScreen entity="verificationDecision" actor={actor} staffView columns={['listingId', 'decision', 'adminId', 'secondReviewerId', 'decidedAt']} statusTabs={false} /> },
          { id: 'next', label: S.admin.reviewNext, render: () => <EntityScreen entity="verificationNextAction" actor={actor} staffView columns={['listingId', 'decision', 'action', 'ownerRole', 'status']} /> },
          { id: 'ai', label: S.nav.adminAi, render: () => <EntityScreen entity="aiSuggestion" actor={actor} staffView filter={(r) => r.surface === 'LISTING_REVIEW'} columns={['listingId', 'suggestionType', 'state', 'assistLabel']} /> },
          { id: 'score', label: S.admin.tabCompletion, render: () => <EntityScreen entity="completionItem" actor={actor} staffView canEdit statusTabs={false} editFields={['label', 'points', 'active']} columns={['label', 'key', 'points', 'active']} /> },
        ]}
      />
    </div>
  )
}
