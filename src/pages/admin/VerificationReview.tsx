import { useParams } from 'react-router-dom'
import { useSession } from '../../store/session'
import { derived, useRecord, useRows } from '../../store/store'
import { requestFieldCheck } from '../../store/workflows'
import { date, dateTime, humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { Button, ButtonLink } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge } from '../../components/ui/Badge'
import { KeyValueList } from '../../components/ui/KeyValueList'
import { TransitionActions } from '../../components/entity/TransitionActions'
import { RecordDetail } from '../../components/entity/RecordDetail'
import { refTitle } from '../../components/entity/labels'

type Row = { id: string; title: string; status?: unknown; meta?: string }

function Block({ title, rows, empty }: { title: string; rows: Row[]; empty: string }) {
  return (
    <Card>
      <CardHeader title={title} />
      {rows.length === 0 ? (
        <p className="text-sm text-content-subtle">{empty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-s2 py-s2 text-sm">
              <span className="min-w-0">
                <span className="font-medium text-content">{r.title}</span>
                {r.meta ? <span className="ml-s2 text-xs text-content-subtle">{r.meta}</span> : null}
              </span>
              {r.status ? <StatusBadge value={r.status} /> : null}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

/** One listing's review in one place (Admin Listing Verification Decision FR-001…FR-008). */
export default function VerificationReview() {
  const { id } = useParams()
  const { actor } = useSession()
  const listing = useRecord('listing', id)
  const sellers = useRows('seller')
  const docs = useRows('listingDocument').filter((d) => d.listingId === id)
  const bounds = useRows('boundaryGeometry').filter((b) => b.listingId === id)
  const media = useRows('mediaAsset').filter((m) => m.listingId === id)
  const complaints = useRows('complaint').filter((c) => c.listingId === id)
  const ai = useRows('aiSuggestion').filter((a) => a.listingId === id)
  const decisions = useRows('verificationDecision').filter((d) => d.listingId === id)
  const next = useRows('verificationNextAction').filter((n) => n.listingId === id)
  const info = useRows('moreInfoRequest').filter((m) => m.listingId === id)
  const checks = useRows('fieldCheckTask').filter((f) => f.listingId === id)
  const all = useRows('listing')
  if (!listing) return <EmptyState title={S.pdp.notFound} action={<ButtonLink to="/admin/verification">{S.common.back}</ButtonLink>} />

  const seller = sellers.find((s) => s.id === listing.sellerId)
  const refs = String(listing.plotRefs ?? '').trim().toLowerCase()
  const dups = all.filter((l) => l.id !== listing.id && refs && String(l.plotRefs ?? '').trim().toLowerCase() === refs)
  const d = derived('listing', listing)
  const major = bounds.some((b) => b.mismatchSeverity === 'MAJOR')
  const blockers = [
    seller?.kycStatus !== 'KYC_APPROVED' ? S.admin.blockKyc : '',
    !docs.some((x) => x.documentType === 'ROR') ? S.admin.blockRor : '',
    major ? S.admin.blockBoundary : '',
  ].filter(Boolean)

  return (
    <div>
      <PageHeader title={String(listing.title)} subtitle={`${String(listing.listingId || listing.id)} · ${String(listing.locationText)}`} actions={<ButtonLink to="/admin/verification" variant="secondary">{S.common.back}</ButtonLink>} />
      <div className="mb-s6 space-y-s2">
        {blockers.length ? (
          <Alert tone="warning" title={S.admin.goLiveBlocked}>
            <ul className="list-disc pl-s4">
              {blockers.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </Alert>
        ) : (
          <Alert tone="success">{S.admin.goLiveReady}</Alert>
        )}
        {listing.highRisk ? <Alert tone="info">{S.admin.secondReviewNeeded}</Alert> : null}
        {dups.length ? <Alert tone="danger">{S.admin.duplicateFound}</Alert> : null}
      </div>
      <div className="grid gap-s6 lg:grid-cols-3">
        <div className="space-y-s6 lg:col-span-2">
          <Card>
            <CardHeader title={S.admin.reviewSummary} action={<StatusBadge value={listing.status} />} />
            <KeyValueList
              items={[
                { key: 'seller', label: S.admin.reviewSeller, value: seller ? `${refTitle('seller', seller.id)} · ${humanize(seller.kycStatus)}` : '—' },
                { key: 'role', label: S.admin.reviewSubmitter, value: humanize(listing.submitterRole) },
                { key: 'type', label: S.admin.reviewType, value: `${humanize(listing.propertyType)} · ${String(d.sizeDisplay)}` },
                { key: 'price', label: S.admin.reviewPrice, value: String(d.priceDisplay) },
                { key: 'plot', label: S.admin.reviewPlot, value: String(listing.plotRefs || '—') },
                { key: 'comp', label: S.seller.completeness, value: String(d.completeness) },
                { key: 'sub', label: S.admin.reviewSubmitted, value: dateTime(listing.submittedAt) },
                { key: 'risk', label: S.admin.reviewRisk, value: listing.highRisk ? S.common.yes : S.common.no },
              ]}
            />
            <div className="mt-s6 border-t border-border pt-s4">
              <TransitionActions entity="listing" record={listing} actor={actor} />
            </div>
          </Card>
          <div className="grid gap-s6 md:grid-cols-2">
            <Block title={S.admin.reviewDocs} empty={S.admin.reviewNone} rows={docs.map((x) => ({ id: x.id, title: humanize(x.documentType), status: x.reviewStatus, meta: String(x.fileName) }))} />
            <Block title={S.admin.reviewBoundary} empty={S.admin.reviewNone} rows={bounds.map((b) => ({ id: b.id, title: humanize(b.confidenceLevel), status: b.mismatchSeverity || (b.displayApproved ? 'APPROVED' : 'PENDING'), meta: String(b.source) }))} />
            <Block title={S.admin.reviewMedia} empty={S.admin.reviewNone} rows={media.map((m) => ({ id: m.id, title: String(m.caption), status: m.reviewStatus, meta: humanize(m.mediaType) }))} />
            <Block title={S.admin.reviewComplaints} empty={S.admin.reviewNone} rows={complaints.map((c) => ({ id: c.id, title: String(c.ticketNo), status: c.status, meta: humanize(c.complaintType) }))} />
            <Block title={S.admin.reviewDuplicates} empty={S.admin.reviewNone} rows={dups.map((l) => ({ id: l.id, title: String(l.title), status: l.status, meta: String(l.listingId) }))} />
            <Block title={S.admin.reviewAi} empty={S.admin.reviewNone} rows={ai.map((a) => ({ id: a.id, title: humanize(a.suggestionType), status: a.state, meta: S.admin.aiAdvisory }))} />
          </div>
        </div>
        <div className="space-y-s6">
          <Card>
            <CardHeader title={S.admin.reviewFieldCheck} />
            <Button variant="secondary" size="sm" onClick={() => requestFieldCheck(listing.id, 'BOUNDARY_UNCLEAR', S.admin.fieldCheckNote, actor)}>
              {S.admin.requestFieldCheck}
            </Button>
            <ul className="mt-s3 space-y-s1 text-sm">
              {checks.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-s2">
                  <span>{humanize(c.reason)}</span>
                  <StatusBadge value={c.status} />
                </li>
              ))}
            </ul>
          </Card>
          <Block title={S.admin.reviewNext} empty={S.admin.reviewNone} rows={next.map((n) => ({ id: n.id, title: String(n.action), status: n.status, meta: humanize(n.ownerRole) }))} />
          <Block title={S.admin.reviewInfo} empty={S.admin.reviewNone} rows={info.map((m) => ({ id: m.id, title: humanize(m.category), status: m.status, meta: date(m.raisedAt) }))} />
          <Block title={S.admin.decisions} empty={S.admin.reviewNone} rows={decisions.map((x) => ({ id: x.id, title: humanize(x.decision), meta: `${refTitle('employee', x.adminId)} · ${date(x.decidedAt)}` }))} />
          <Card>
            <CardHeader title={S.admin.reviewRecord} />
            <RecordDetail entity="listing" record={listing} staffView />
          </Card>
        </div>
      </div>
    </div>
  )
}
