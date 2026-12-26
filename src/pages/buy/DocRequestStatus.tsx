import { useParams } from 'react-router-dom'
import { fill, humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { useRecord, useRows } from '../../store/store'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { ButtonLink } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { refTitle } from '../../components/entity/labels'

/** Document request status: waiting for payment, being checked, ready, not approved with a reason, expired (Document Access FR-004). */
export default function DocRequestStatus() {
  const { id = '' } = useParams()
  const req = useRecord('documentAccessRequest', id)
  const order = useRows('paidServiceOrder').find((o) => o.listingId === req?.listingId && o.buyerId === req?.buyerId)
  if (!req) return <PageHeader backTo="/buyer/document-requests" backLabel={S.common.back} title={S.common.notFound} />
  const status = String(req.status) as keyof typeof S.buy.docStatus
  return (
    <div className="max-w-2xl space-y-s6">
      <PageHeader backTo="/buyer/document-requests" backLabel={S.common.back} eyebrow={refTitle('listing', String(req.listingId))} title={S.buy.docStatusTitle} actions={<StatusBadge value={req.status} />} />
      <Card>
        <p className="font-bold text-content">{refTitle('listingDocument', String(req.docId))}</p>
        <div className="mt-s3">
          <Alert tone={status === 'APPROVED' ? 'success' : status === 'REJECTED' || status === 'EXPIRED' ? 'warning' : 'info'}>{fill(S.buy.docStatus[status] ?? humanize(status), { reason: humanize(String(req.rejectionReasonCategory || req.decisionReason || '')) })}</Alert>
        </div>
        <div className="mt-s4 flex flex-wrap gap-s2">
          {status === 'APPROVED' ? <ButtonLink to={`/buyer/documents/view/${req.id}`}>{S.buy.docOpen}</ButtonLink> : null}
          {status === 'PENDING_PAYMENT' && order ? <ButtonLink to={`/buyer/payments/${order.id}`}>{S.buy.payNow}</ButtonLink> : null}
        </div>
      </Card>
    </div>
  )
}
