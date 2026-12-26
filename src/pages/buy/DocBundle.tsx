import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { useRows } from '../../store/store'
import { setReturnTo, useSession } from '../../store/session'
import { submitHubRequest } from '../../store/workflows'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { ErrorList } from '../../components/ui/Alert'
import { refTitle } from '../../components/entity/labels'

/** Document bundle: the free list and status; full documents need sign-in and a paid pack (Document Access PD-001, PD-002). */
export default function DocBundle() {
  const { listingId = '' } = useParams()
  const { persona, actor, isGuest } = useSession()
  const navigate = useNavigate()
  const docs = useRows('listingDocument').filter((d) => d.listingId === listingId)
  const mine = useRows('documentAccessRequest').filter((r) => r.listingId === listingId && r.buyerId === persona.accountId)
  const accounts = useRows('account')
  const [errors, setErrors] = useState<string[]>([])
  return (
    <div className="max-w-2xl space-y-s6">
      <PageHeader backTo={`/listings/${listingId}`} backLabel={S.common.back} eyebrow={refTitle('listing', listingId)} title={S.buy.bundleTitle} subtitle={S.buy.bundleBody} />
      <Card padded={false} className="divide-y divide-border">
        {docs.length ? docs.map((d) => (
          <div key={d.id} className="flex items-center justify-between gap-s3 p-s4">
            <span className="font-bold text-content">{humanize(String(d.documentType))}</span>
            <StatusBadge value={d.reviewStatus} />
          </div>
        )) : <p className="p-s4 text-sm text-content-subtle">{S.buy.bundleNone}</p>}
      </Card>
      {mine.length ? <p className="text-sm font-bold text-primary">{S.buy.bundleRequested}</p> : null}
      {errors.length ? <ErrorList title={S.common.fixErrors} errors={errors} /> : null}
      {isGuest ? (
        <Button onClick={() => { setReturnTo(`/buyer/documents/${listingId}`); navigate('/signup/language') }}>{S.buy.bundleSignIn}</Button>
      ) : (
        <Button
          disabled={!docs.length}
          onClick={() => {
            const account = accounts.find((a) => a.id === persona.accountId)
            const r = submitHubRequest({ listingId, actionType: 'DOCUMENT_ACCESS', buyerAccountId: persona.accountId, name: String(account?.name ?? ''), mobile: String(account?.mobile ?? ''), budget: null, timeline: '', question: '', consent: true, docId: String(docs[0]?.id ?? '') }, actor)
            if (!r.ok) return setErrors([...r.errors, ...Object.values(r.fieldErrors)])
            navigate('/buyer/document-requests')
          }}
        >
          {S.buy.bundleBuy}
        </Button>
      )}
    </div>
  )
}
