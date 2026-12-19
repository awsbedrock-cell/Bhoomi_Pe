import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useSession } from '../../store/session'
import { derived, useRecord, useRows } from '../../store/store'
import { fill, humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { addListingPhoto } from '../../store/workflows'
import { readImageAsDataUrl } from '../../lib/dom'
import { DealPrices } from '../../components/domain/AgreedPrice'
import { completionScore } from '../../config/completion'
import { StatusBadge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { ButtonLink } from '../../components/ui/Button'
import { RecordDetail } from '../../components/domain/RecordDetail'
import { TransitionActions } from '../../components/domain/TransitionActions'

/** Owner adds geo-tagged photos; each waits for media review (Land Listing Submission FR-003). */
function ListingPhotos({ listingId }: { listingId: string }) {
  const { actor } = useSession()
  const photos = useRows('mediaAsset').filter((m) => m.listingId === listingId)
  const [caption, setCaption] = useState('')
  const [pending, setPending] = useState<string>('')
  const [errors, setErrors] = useState<string[]>([])
  return (
    <Card>
      <CardHeader title={S.seller.photosTitle} subtitle={S.seller.photosHint} />
      <div className="mb-s4 grid grid-cols-2 gap-s3 sm:grid-cols-3">
        {photos.map((p) => (
          <figure key={p.id} className="overflow-hidden rounded-md border border-border">
            <img src={String(p.thumbSrc || p.src)} alt={String(p.caption)} className="aspect-[16/10] w-full object-cover" />
            <figcaption className="flex items-center justify-between gap-s2 px-s2 py-1 text-xs">
              <span className="truncate">{String(p.caption)}</span>
              <StatusBadge value={p.reviewStatus} />
            </figcaption>
          </figure>
        ))}
      </div>
      <form
        className="grid gap-s3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          const res = addListingPhoto(listingId, pending, caption, 50, 50, actor)
          if (res.ok) {
            setCaption('')
            setPending('')
            setErrors([])
          } else setErrors([...res.errors, ...Object.values(res.fieldErrors)])
        }}
      >
        <label className="text-sm text-content">
          <span className="mb-s1 block font-medium">{S.seller.addPhoto}</span>
          <input
            type="file"
            accept="image/*"
            className="block w-full text-sm"
            data-testid="photo-input"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) readImageAsDataUrl(f).then(setPending, (err: Error) => setErrors([err.message]))
            }}
          />
        </label>
        <TextField id="photo-caption" label={S.seller.photoCaption} value={caption} onChange={setCaption} />
        <Button type="submit" disabled={!pending}>
          {S.common.add}
        </Button>
      </form>
      <div className="mt-s3">
        <ErrorList title={S.common.errorsTitle} errors={errors} />
      </div>
    </Card>
  )
}

/** One listing from the seller's side: seller-facing status, actions and open more-info requests (Listing Verification Status Tracking). */
export default function SellerListing() {
  const { id } = useParams()
  const { persona, actor } = useSession()
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)
  const uploaded = useRows('listingDocument').filter((x) => x.listingId === id && x.reviewStatus !== 'REJECTED').map((x) => String(x.documentType))
  const listing = useRecord('listing', id)
  const requests = useRows('moreInfoRequest').filter((m) => m.listingId === id && m.status === 'OPEN')
  if (!seller || !listing || listing.sellerId !== seller.id) return <EmptyState title={S.pdp.notFound} />
  const d = derived('listing', listing)
  const score = completionScore(listing, uploaded)
  const canSubmit = Boolean(derived('seller', seller).canSubmitListing)

  return (
    <div>
      <PageHeader
        eyebrow={String(listing.listingId || listing.id)}
        title={String(listing.title)}
        actions={
          <>
            {['DRAFT', 'SUBMITTED', 'PENDING_INFO', 'VERIFIED', 'PAUSED'].includes(String(listing.status)) ? (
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
            <div className="mb-s4 space-y-s2">
              <Alert tone={d.completeness === 'Complete' ? 'success' : 'warning'} title={S.seller.completeness}>
                {d.completeness === 'Complete' ? S.seller.complete : String(d.completeness)}
              </Alert>
              <div className="rounded-md border border-border p-s4" data-testid="completion-score">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-content">{S.seller.scoreTitle}</span>
                  <span className="font-display text-2xl text-primary">{score.percent}%</span>
                </div>
                <progress className="mt-s2 h-2 w-full overflow-hidden rounded-pill accent-primary" value={score.percent} max={100} aria-label={S.seller.scoreTitle} />
                {score.missing.length ? (
                  <p className="mt-s2 text-xs text-content-subtle">{fill(S.seller.scoreRaise, { items: score.missing.slice(0, 3).map((m) => `${m.label} (+${m.points})`).join(', ') })}</p>
                ) : null}
                <p className="mt-s1 text-xs text-content-subtle">{S.seller.scoreNote}</p>
              </div>
              {!canSubmit ? <Alert tone="info">{S.seller.kycToGoLive}</Alert> : null}
            </div>
            <TransitionActions entity="listing" record={listing} actor={actor} />
          </Card>
          <DealPrices listingIds={[listing.id]} />
          <ListingPhotos listingId={listing.id} />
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
