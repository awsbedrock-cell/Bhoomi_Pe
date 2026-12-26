import { useParams } from 'react-router-dom'
import { dateTime } from '../../lib/format'
import { S } from '../../strings/en'
import { useRecord } from '../../store/store'
import { useSession } from '../../store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Alert } from '../../components/ui/Alert'
import { refTitle } from '../../components/entity/labels'

/** View only, watermarked with the buyer name, last 4 digits and time; no download (Document Access PD-003, BR-005). */
export default function DocView() {
  const { requestId = '' } = useParams()
  const { persona } = useSession()
  const req = useRecord('documentAccessRequest', requestId)
  const account = useRecord('account', persona.accountId)
  const mine = req && req.buyerId === persona.accountId
  const expired = req ? Boolean(req.expiresAt) && Date.parse(String(req.expiresAt)) < Date.now() : false
  return (
    <div className="max-w-3xl space-y-s4">
      <PageHeader backTo={`/buyer/document-requests/${requestId}`} backLabel={S.common.back} title={req ? refTitle('listingDocument', String(req.docId)) : S.common.notFound} subtitle={S.buyer.docViewOnly} />
      {!mine || req?.status !== 'APPROVED' ? <Alert tone="warning">{S.buyer.docViewerHint}</Alert> : expired ? <Alert tone="warning">{S.buyer.docExpired}</Alert> : (
        <div className="relative select-none overflow-hidden rounded-lg border border-border bg-surface-raised p-s6" onContextMenu={(e) => e.preventDefault()} data-testid="doc-viewer">
          <div className="space-y-s2 text-sm text-content">
            <p className="text-lg font-bold">{refTitle('listingDocument', String(req.docId))}</p>
            <p className="text-content-subtle">{S.buyer.docPlaceholder}</p>
            <div className="h-72 rounded-md bg-muted" />
          </div>
          <div className="pointer-events-none absolute inset-0 flex rotate-[-24deg] items-center justify-center text-center font-semibold uppercase tracking-widest text-content/15">
            {`${String(account?.name ?? persona.label)} · ${String(account?.mobile ?? '').slice(-4)} · ${dateTime(new Date().toISOString())}`}
          </div>
        </div>
      )}
      <p className="text-xs text-content-subtle">{S.buyer.docNoDownload}</p>
    </div>
  )
}
