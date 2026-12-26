import { useNavigate, useParams } from 'react-router-dom'
import { S } from '../../strings/en'
import { useRecord } from '../../store/store'
import { useSession } from '../../store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { TransitionActions } from '../../components/entity/TransitionActions'
import { refTitle } from '../../components/entity/labels'

/** Record a visit outcome: completed, no-show (who did not come), failed or cancelled with a reason (Site Visit FR-006). */
export default function VisitOutcome() {
  const { id = '' } = useParams()
  const { actor } = useSession()
  const navigate = useNavigate()
  const visit = useRecord('siteVisit', id)
  return (
    <div className="max-w-2xl space-y-s4">
      <PageHeader backTo={`/admin/site-visits/${id}`} backLabel={S.common.back} eyebrow={visit ? refTitle('listing', String(visit.listingId)) : ''} title={S.ops.outcomeTitle} subtitle={S.ops.outcomeBody} />
      {visit ? (
        visit.status === 'SCHEDULED' || visit.status === 'PENDING_READINESS' ? (
          <Card>
            <TransitionActions entity="siteVisit" record={visit} actor={actor} only={['complete', 'no_show', 'fail', 'cancel']} onDone={() => navigate(`/admin/site-visits/${id}`)} />
          </Card>
        ) : (
          <Alert tone="info">{refTitle('siteVisit', id)}</Alert>
        )
      ) : null}
    </div>
  )
}
