import { Link } from 'react-router-dom'
import { useSession } from '@shared/store/session'
import { useRows } from '@shared/store/store'
import { StatusBadge } from '../../components/ui/Badge'
import { Card, CardHeader } from '../../components/ui/Card'
import { S } from '@shared/strings/en'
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
          { id: 'queue', path: '/admin/verification', label: S.nav.adminVerification, render: () => <EntityScreen entity="listing" detailPath="/admin/verification/:id" actor={actor} staffView filter={(r) => !r.isAppeal} columns={['listingId', 'title', 'sellerId', 'district', 'status', 'highRisk', 'duplicateFlag', 'submittedAt']} canEdit editFields={['highRisk', 'mapX', 'mapY']} /> },
          { id: 'appeals', path: '/admin/appeals', label: S.admin.tabAppeals, render: () => <EntityScreen entity="listing" detailPath="/admin/appeals/:id" actor={actor} staffView filter={(r) => Boolean(r.isAppeal) || Number(r.appealCount ?? 0) > 0} columns={['listingId', 'title', 'status', 'appealCount', 'appealReason', 'rejectedBy']} /> },
          { id: 'decisions', path: '/admin/verification/decisions', label: S.admin.decisions, render: () => <EntityScreen entity="verificationDecision" detailPath="/admin/verification/decisions/:id" actor={actor} staffView columns={['listingId', 'decision', 'adminId', 'secondReviewerId', 'decidedAt']} statusTabs={false} /> },
          { id: 'next', path: '/admin/verification/next-actions', label: S.admin.reviewNext, render: () => <EntityScreen entity="verificationNextAction" detailPath="/admin/verification/next-actions/:id" actor={actor} staffView columns={['listingId', 'decision', 'action', 'ownerRole', 'status']} /> },
          { id: 'ai', path: '/admin/verification/ai', label: S.nav.adminAi, render: () => <EntityScreen entity="aiSuggestion" detailPath="/admin/ai/suggestions/:id" actor={actor} staffView filter={(r) => r.surface === 'LISTING_REVIEW'} columns={['listingId', 'suggestionType', 'state', 'assistLabel']} /> },
          { id: 'score', path: '/admin/verification/completion', label: S.admin.tabCompletion, render: () => <EntityScreen entity="completionItem" detailPath="/admin/verification/completion/:id" actor={actor} staffView canEdit statusTabs={false} editFields={['label', 'points', 'active']} columns={['label', 'key', 'points', 'active']} /> },
        ]}
      />
    </div>
  )
}
