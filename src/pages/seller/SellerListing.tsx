import { useParams } from 'react-router-dom'
import { useSession } from '../../store/session'
import { derived, useRecord, useRows } from '../../store/store'
import { fill, humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { StatusBadge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { ButtonLink } from '../../components/ui/Button'
import { RecordDetail } from '../../components/domain/RecordDetail'
import { TransitionActions } from '../../components/domain/TransitionActions'

/** One listing from the seller's side: seller-facing status, actions and open more-info requests (Listing Verification Status Tracking). */
export default function SellerListing() {
  const { id } = useParams()
  const { persona, actor } = useSession()
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)
  const listing = useRecord('listing', id)
  const requests = useRows('moreInfoRequest').filter((m) => m.listingId === id && m.status === 'OPEN')
  if (!seller || !listing || listing.sellerId !== seller.id) return <EmptyState title={S.pdp.notFound} />
  const d = derived('listing', listing)
  const canSubmit = Boolean(derived('seller', seller).canSubmitListing)

  return (
    <div>
      <PageHeader
        eyebrow={String(listing.listingId || listing.id)}
        title={String(listing.title)}
        actions={
          <>
            {['DRAFT', 'PENDING_INFO', 'VERIFIED', 'PAUSED'].includes(String(listing.status)) ? (
              <ButtonLink to={`/seller/listings/${listing.id}/edit`} variant="secondary">
                {S.common.edit}
              </ButtonLink>
            ) : null}
            {listing.status === 'VERIFIED' ? <ButtonLink to={`/listings/${listing.id}`}>{S.common.view}</ButtonLink> : null}
          </>
        }
      />
      <div className="grid gap-s6 lg:grid-cols-3">
        <div className="space-y-s6 lg:col-span-2">
          <Card>
            <CardHeader title={S.seller.statusTitle} action={<StatusBadge value={listing.status} label={String(d.sellerStatusLabel)} />} />
            {listing.statusReasonCategory ? (
              <div className="mb-s4">
                <Alert tone="warning">{fill(S.seller.reasonShown, { reason: humanize(listing.statusReasonCategory) })}</Alert>
              </div>
            ) : null}
            {listing.status === 'DRAFT' && !canSubmit ? (
              <div className="mb-s4">
                <Alert tone="info">{S.seller.cannotList}</Alert>
              </div>
            ) : null}
            {listing.status !== 'DRAFT' || canSubmit ? <TransitionActions entity="listing" record={listing} actor={actor} /> : null}
          </Card>
          <Card>
            <CardHeader title={S.seller.moreInfoTitle} />
            {requests.length === 0 ? <p className="text-sm text-content-subtle">{S.seller.noMoreInfo}</p> : null}
            <div className="space-y-s4">
              {requests.map((r) => (
                <div key={r.id} className="rounded-md border border-border p-s4">
                  <div className="mb-s2 flex items-center gap-s2">
                    <StatusBadge value={r.status} />
                    <span className="text-sm font-medium text-content">{humanize(r.category)}</span>
                  </div>
                  <p className="mb-s3 text-sm text-content">{String(derived('moreInfoRequest', r).sellerView)}</p>
                  <TransitionActions entity="moreInfoRequest" record={r} actor={actor} />
                </div>
              ))}
            </div>
          </Card>
        </div>
        <Card>
          <CardHeader title={S.common.details} />
          <RecordDetail entity="listing" record={listing} staffView={false} />
        </Card>
      </div>
    </div>
  )
}
