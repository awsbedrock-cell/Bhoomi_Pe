import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { brand } from '../../config/brand'
import { completionScore } from '../../config/completion'
import { LOGIN_REQUIRED_ACTIONS, PHASE1_ACTION_TYPES } from '../../data/buyerLead'
import { REPORT_REASONS } from '../../data/complaint'
import { TRACKED_DOCUMENT_TYPES } from '../../data/listing'
import { AVAILABILITY } from '../../data/listingDocument'
import { db, derived, useRows } from '../../store/store'
import { setReturnTo, useSession } from '../../store/session'
import { notifyMeForDocument, recordShareClick, reportListingIssue, submitHubRequest, toggleSave } from '../../store/workflows'
import { copyText, currentOrigin, openExternal } from '../../lib/dom'
import { date, fill, humanize } from '../../lib/format'
import type { EntityRecord } from '../../lib/entity'
import { S } from '../../strings/en'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Card, CardHeader } from '../../components/ui/Card'
import { CheckboxField, SelectField, TextArea, TextField } from '../../components/ui/Field'
import { KeyValueList } from '../../components/ui/KeyValueList'
import { Modal } from '../../components/ui/Modal'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Table } from '../../components/ui/Table'
import { PlotMap } from '../../components/domain/PlotMap'
import { ListingCard } from '../../components/domain/ListingCard'
import { refTitle } from '../../components/domain/labels'
import { PhotoPlan } from '../../components/domain/PhotoPlan'


function shareUrl(listingId: string) {
  return `${brand.publicBaseUrl || currentOrigin()}/#/listings/${listingId}`
}

function RequestHub({ listing, docs }: { listing: EntityRecord; docs: EntityRecord[] }) {
  const { actor, isGuest, persona } = useSession()
  const account = db.get('account', persona.accountId)
  const initialAction = new URLSearchParams(useLocation().search).get('action')
  const [action, setAction] = useState<string | null>(initialAction && (PHASE1_ACTION_TYPES as readonly string[]).includes(initialAction) ? initialAction : null)
  const [form, setForm] = useState({ name: String(account?.name ?? ''), mobile: String(account?.mobile ?? ''), budget: '', timeline: '', question: '', consent: false, docId: '', visitSlotAt: '' })
  const [errors, setErrors] = useState<string[]>([])
  const [doneId, setDoneId] = useState('')
  const needsLogin = action != null && isGuest && (LOGIN_REQUIRED_ACTIONS as readonly string[]).includes(action)
  const requestableDocs = docs.filter((d) => String(derived('listingDocument', d).availabilityLabel) === AVAILABILITY.AVAILABLE.label)

  const open = (a: string) => {
    setForm((f) => ({ ...f, name: String(account?.name ?? f.name), mobile: String(account?.mobile ?? f.mobile), consent: false, docId: '' }))
    setAction(a)
    setErrors([])
    setDoneId('')
  }

  const submit = () => {
    const res = submitHubRequest(
      { actionType: String(action), listingId: listing.id, buyerAccountId: persona.accountId, name: form.name, mobile: form.mobile, budget: form.budget ? Number(form.budget) : null, timeline: form.timeline, question: form.question, consent: form.consent, docId: form.docId, visitSlotAt: form.visitSlotAt },
      actor,
    )
    if (res.ok) setDoneId(res.record.id)
    else setErrors([...res.errors, ...Object.values(res.fieldErrors)])
  }

  return (
    <Card>
      <CardHeader title={S.pdp.requestHub} subtitle={S.pdp.requestHubBody} />
      <div className="grid gap-s2" data-testid="request-hub">
        {PHASE1_ACTION_TYPES.map((a) => (
          <Button key={a} variant={a === 'BOOKING' ? 'primary' : 'secondary'} onClick={() => open(a)} className="justify-start">
            {S.pdp.actionLabels[a]}
          </Button>
        ))}
      </div>
      <Modal open={action != null} title={fill(S.pdp.hubFormTitle, { action: action ? S.pdp.actionLabels[action] : '' })} onClose={() => setAction(null)}>
        {needsLogin ? (
          <EmptyState title={S.pdp.loginNeeded} body={S.common.signInRequiredBody} action={<ButtonLink to="/signup" onClick={() => setReturnTo(`/listings/${listing.id}?action=${String(action)}`)}>{S.common.goToSignIn}</ButtonLink>} />
        ) : doneId ? (
          <div className="space-y-s3">
            <Alert tone="success" title={fill(S.pdp.hubThanks, { id: doneId })}>
              {action ? S.pdp.hubThanksByAction[action] : null}
            </Alert>
          </div>
        ) : (
          <form
            className="space-y-s4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            <ErrorList title={S.common.errorsTitle} errors={errors} />
            <TextField id="hub-name" label={S.signup.stepName} value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
            <TextField id="hub-mobile" label={S.search.mobileLabel} type="tel" inputMode="tel" value={form.mobile} onChange={(v) => setForm({ ...form, mobile: v })} required />
            {action === 'DOCUMENT_ACCESS' ? (
              <SelectField id="hub-doc" label={S.pdp.documentsTitle} value={form.docId} onChange={(v) => setForm({ ...form, docId: v })} options={requestableDocs.map((d) => d.id)} labels={Object.fromEntries(requestableDocs.map((d) => [d.id, humanize(d.documentType)]))} required />
            ) : null}
            {action === 'SITE_VISIT' ? (
              <TextField id="hub-slot" label={S.pdp.visitSlot} hint={S.pdp.visitSlotHint} type="datetime-local" value={form.visitSlotAt} onChange={(v) => setForm({ ...form, visitSlotAt: v })} required />
            ) : null}
            {action === 'FINANCING' || action === 'BOOKING' || action === 'CALLBACK' ? (
              <div className="grid gap-s4 sm:grid-cols-2">
                <TextField id="hub-budget" label={S.search.budgetMax} type="number" inputMode="numeric" value={form.budget} onChange={(v) => setForm({ ...form, budget: v })} />
                <TextField id="hub-timeline" label={humanize('timeline')} value={form.timeline} onChange={(v) => setForm({ ...form, timeline: v })} />
              </div>
            ) : null}
            <TextArea id="hub-question" label={humanize('question')} value={form.question} onChange={(v) => setForm({ ...form, question: v })} />
            <CheckboxField id="hub-consent" label={S.pdp.consentLabel} checked={form.consent} onChange={(v) => setForm({ ...form, consent: v })} />
            <div className="flex justify-end">
              <Button type="submit">{S.common.submit}</Button>
            </div>
          </form>
        )}
      </Modal>
    </Card>
  )
}

function NotifyMe({ docId, listingId }: { docId: string; listingId: string }) {
  const { actor, persona, guestSessionId } = useSession()
  const [msg, setMsg] = useState('')
  if (msg) return <span className="text-xs text-success">{msg}</span>
  return (
    <Button
      size="sm"
      variant="secondary"
      onClick={() => {
        const res = notifyMeForDocument(docId, listingId, persona.accountId, guestSessionId, actor)
        setMsg(res.ok ? S.pdp.notifyDone : res.errors[0])
      }}
    >
      {S.pdp.notifyMe}
    </Button>
  )
}

function SaveShareReport({ listing }: { listing: EntityRecord }) {
  const { actor, persona, isGuest, guestSessionId } = useSession()
  const saves = useRows('savedListing')
  const saved = saves.some((s) => s.listingId === listing.id && !s.deletedAt && (persona.accountId ? s.buyerId === persona.accountId : s.sessionId === guestSessionId))
  const [sharing, setSharing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [reporting, setReporting] = useState(false)
  const [rType, setRType] = useState('')
  const [rText, setRText] = useState('')
  const [rErrors, setRErrors] = useState<string[]>([])
  const [ticket, setTicket] = useState('')
  const [saveError, setSaveError] = useState('')
  const d = derived('listing', listing)
  const text = `${String(listing.title)} · ${String(d.sizeDisplay)} · ${String(d.priceDisplay)} · ${S.search.verifiedBadge} — ${shareUrl(listing.id)}?shared_by=buyer`

  return (
    <div className="flex flex-wrap gap-s2">
      <Button variant={saved ? 'primary' : 'secondary'} size="sm" onClick={() => setSaveError(toggleSave(listing.id, persona.accountId, guestSessionId, actor).ok ? '' : S.pdp.saveFailed)} aria-pressed={saved} data-testid="save-button">
        {saved ? S.pdp.unsave : S.pdp.save}
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          setSharing(true)
          db.track('buyer_share_generated', { entityId: listing.id }, persona.role)
        }}
      >
        {S.pdp.share}
      </Button>
      <Button variant="ghost" size="sm" onClick={() => setReporting(true)}>
        {S.pdp.report}
      </Button>
      {saveError ? <p className="w-full text-sm text-danger" role="alert">{saveError}</p> : null}

      <Modal open={sharing} title={S.pdp.shareTitle} onClose={() => setSharing(false)}>
        <p className="text-sm text-content-subtle">{S.pdp.shareBody}</p>
        <p className="mt-s4 rounded-md bg-muted p-s3 text-sm text-content">{text}</p>
        <div className="mt-s4 flex flex-wrap gap-s2">
          <Button onClick={() => openExternal(`https://wa.me/?text=${encodeURIComponent(text)}`)}>{S.pdp.shareWhatsApp}</Button>
          <Button variant="secondary" onClick={() => copyText(shareUrl(listing.id)).then(setCopied)}>
            {copied ? S.common.copied : S.pdp.shareCopy}
          </Button>
        </div>
      </Modal>

      <Modal open={reporting} title={S.pdp.reportTitle} onClose={() => setReporting(false)}>
        {isGuest ? (
          <EmptyState title={S.common.signInRequired} body={S.pdp.reportBody} action={<ButtonLink to="/signup" onClick={() => setReturnTo(`/listings/${listing.id}`)}>{S.common.goToSignIn}</ButtonLink>} />
        ) : ticket ? (
          <Alert tone="success">{fill(S.pdp.reportThanks, { ticket })}</Alert>
        ) : (
          <form
            className="space-y-s4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              const res = reportListingIssue(listing.id, persona.accountId, rType, rText, actor)
              if (res.ok) setTicket(String(res.record.ticketNo))
              else setRErrors([...res.errors, ...Object.values(res.fieldErrors)])
            }}
          >
            <p className="text-sm text-content-subtle">{S.pdp.reportBody}</p>
            <ErrorList title={S.common.errorsTitle} errors={rErrors} />
            <SelectField id="report-type" label={S.pdp.reportType} value={rType} onChange={setRType} options={REPORT_REASONS} required />
            <TextArea id="report-text" label={S.pdp.reportDetails} value={rText} onChange={setRText} required />
            <div className="flex justify-end">
              <Button type="submit">{S.common.submit}</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}

export default function ListingDetail() {
  const { id } = useParams()
  const listings = useRows('listing')
  const media = useRows('mediaAsset')
  const docs = useRows('listingDocument')
  const trust = useRows('trustContent')
  const boundaries = useRows('boundaryGeometry')
  const listing = listings.find((l) => l.id === id)
  const live = listings.filter((l) => l.status === 'VERIFIED' && l.id !== id)
  const { persona } = useSession()
  const ref = new URLSearchParams(useLocation().search).get('ref')
  useEffect(() => {
    if (id && ref) recordShareClick(ref, id)
  }, [id, ref])
  useEffect(() => {
    if (id) db.track(listing ? 'pdp_viewed' : 'pdp_load_failed', { entityId: id, status: listing?.status ?? 'NOT_FOUND' }, persona.role)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- log once per page open, not on every listing edit
  }, [id, persona.role])

  if (!listing) return <EmptyState title={S.pdp.notFound} action={<ButtonLink to="/search">{S.pdp.back}</ButtonLink>} />

  if (listing.status !== 'VERIFIED') {
    return (
      <div className="space-y-s6">
        <EmptyState title={S.pdp.unavailableTitle} body={S.pdp.unavailableBody} action={<ButtonLink to="/search">{S.pdp.back}</ButtonLink>} />
        <div className="grid gap-s4 sm:grid-cols-2 lg:grid-cols-3">
          {live.slice(0, 3).map((l) => (
            <ListingCard key={l.id} listing={l} cover={media.find((m) => m.listingId === l.id && m.reviewStatus === 'APPROVED')} />
          ))}
        </div>
      </div>
    )
  }

  const d = derived('listing', listing)
  const boundary = boundaries.find((b) => b.listingId === listing.id)
  const bd = derived('boundaryGeometry', boundary)
  const gallery = media.filter((m) => m.listingId === listing.id && m.reviewStatus === 'APPROVED').sort((a, b) => String(a.capturedAt).localeCompare(String(b.capturedAt)))
  const listingDocs = docs.filter((x) => x.listingId === listing.id)
  const docRows = TRACKED_DOCUMENT_TYPES.map((t) => {
    const doc = listingDocs.find((x) => x.documentType === t)
    return { id: t, type: t, doc, label: doc ? String(derived('listingDocument', doc).availabilityLabel) : AVAILABILITY.NOT_YET.label }
  })
  const reviewed = listingDocs.filter((x) => x.reviewStatus === 'APPROVED').length
  const own = trust.filter((t) => t.listingId === listing.id && t.status === 'PUBLISHED')
  const area = trust.filter((t) => !t.listingId && t.status === 'PUBLISHED' && [listing.taluka, listing.district].includes(t.geographyId))
  const published = own.length ? own : area

  return (
    <div>
      <ButtonLink to="/search" variant="ghost" size="sm" className="mb-s4">
        {S.pdp.back}
      </ButtonLink>
      <div className="mb-s6 flex flex-wrap items-start justify-between gap-s4">
        <div>
          <div className="flex flex-wrap items-center gap-s2">
            <Badge tone="success">{S.search.verifiedBadge}</Badge>
            <span className="text-xs text-content-subtle">{fill(S.pdp.verifiedOn, { date: date(listing.verifiedAt) })}</span>
          </div>
          <h1 className="mt-s3 font-display text-3xl font-medium leading-tight text-content sm:text-5xl">{String(listing.title)}</h1>
          <p className="mt-s1 text-content-subtle">{String(listing.locationText)}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-3xl font-medium text-primary sm:text-4xl" data-testid="price-display">
            {String(d.priceDisplay)}
          </p>
          <p className="text-sm text-content-subtle">{String(d.sizeDisplay)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-s6 lg:grid-cols-3">
        <div className="min-w-0 space-y-s6 lg:col-span-2">
          <Card>
            <CardHeader title={S.pdp.gallery} action={<SaveShareReport listing={listing} />} />
            <p className="-mt-s2 mb-s4 text-sm text-content-subtle">{S.pdp.galleryHint}</p>
            <PhotoPlan photos={gallery} />
            {String(listing.description) ? <p className="mt-s4 text-sm text-content">{String(listing.description)}</p> : null}
          </Card>

          <Card>
            <CardHeader title={S.pdp.facts} />
            <KeyValueList
              items={[
                { key: 'price', label: S.pdp.price, value: String(d.priceDisplay) },
                { key: 'size', label: S.pdp.size, value: String(d.sizeDisplay) },
                { key: 'type', label: S.pdp.type, value: humanize(listing.propertyType) },
                { key: 'loc', label: S.pdp.location, value: `${String(listing.locationText)} · ${refTitle('geography', listing.district)}` },
                { key: 'road', label: S.pdp.road, value: listing.roadAccess ? humanize(listing.roadType) : S.common.no },
                { key: 'landmark', label: S.pdp.landmark, value: String(listing.landmark || '—') },
                { key: 'id', label: S.pdp.listingId, value: String(listing.listingId) },
                { key: 'comp', label: S.pdp.completeness, value: completionScore(listing, docs.filter((x) => x.listingId === listing.id && x.reviewStatus !== 'REJECTED').map((x) => String(x.documentType))).band },
              ]}
            />
          </Card>

          <Card>
            <CardHeader title={S.pdp.boundaryTitle} action={<StatusBadge value={bd.buyerBoundaryState ?? 'PENDING'} label={String(bd.confidenceLabel ?? S.pdp.boundaryPending)} />} />
            <PlotMap listings={[listing]} focusId={listing.id} linkPins={false} />
            <p className="mt-s3 text-sm text-content-subtle" data-testid="map-text">
              {fill(S.pdp.mapFallback, { location: `${String(listing.locationText)}, ${refTitle('geography', listing.district)}`, landmark: listing.landmark ? ` · ${String(listing.landmark)}` : '', road: listing.roadAccess ? fill(S.pdp.roadSuffix, { type: humanize(listing.roadType) }) : '' })}
            </p>
          </Card>

          <Card>
            <CardHeader title={S.pdp.documentsTitle} />
            {listingDocs.length === 0 ? <Alert tone="neutral">{S.pdp.documentsEmpty}</Alert> : null}
            <div className="mt-s3">
              <Table
                columns={[
                  { key: 'type', header: S.pdp.documentsTitle, render: (r) => humanize(r.type) },
                  { key: 'label', header: S.common.status, render: (r) => <StatusBadge value={Object.values(AVAILABILITY).find((a) => a.label === r.label)?.tone ?? 'NOT_YET'} label={r.label} /> },
                  { key: 'act', header: '', render: (r) => (r.doc && r.label === AVAILABILITY.UNDER_REVIEW.label ? <NotifyMe docId={r.doc.id} listingId={listing.id} /> : null) },
                ]}
                rows={docRows}
              />
            </div>
            <p className="mt-s3 text-xs text-content-subtle">{fill(S.pdp.documentsCaution, { brand: brand.name })}</p>
          </Card>

          <Card>
            <CardHeader title={S.pdp.trustContentTitle} />
            {published.length ? (
              <ul className="divide-y divide-border">
                {published.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-s3 py-s3">
                    <div>
                      <p className="text-sm font-medium text-content">{String(t.title)}</p>
                      <p className="text-xs text-content-subtle">
                        {humanize(t.contentType)} · {String(t.language)}
                        {!t.listingId ? ` · ${S.pdp.areaContent}` : ''}
                      </p>
                    </div>
                    <span className="flex items-center gap-s2">
                      {Number(t.durationSeconds) ? <span className="text-xs text-content-subtle">{fill(S.pdp.seconds, { n: t.durationSeconds })}</span> : null}
                      <Button size="sm" variant="secondary" onClick={() => db.track('trust_content_played', { entityId: t.id })}>
                        {S.pdp.play}
                      </Button>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-content-subtle">{S.pdp.trustContentEmpty}</p>
            )}
          </Card>
        </div>

        <div className="space-y-s6">
          <RequestHub listing={listing} docs={listingDocs} />
          <Card>
            <CardHeader title={S.pdp.trustBlock} />
            <ul className="space-y-s2 text-sm text-content">
              <li>✓ {S.pdp.trustItems.identity}</li>
              <li>✓ {S.pdp.trustItems.decision}</li>
              <li>✓ {fill(S.pdp.trustItems.boundary, { label: bd.confidenceLabel ?? S.pdp.boundaryPending })}</li>
              <li>✓ {fill(S.pdp.trustItems.documents, { count: reviewed })}</li>
            </ul>
          </Card>
        </div>
      </div>

      {live.length ? (
        <section className="mt-s12">
          <h2 className="mb-s4 font-display text-2xl font-medium text-content">{S.pdp.similar}</h2>
          <div className="grid gap-s4 sm:grid-cols-2 lg:grid-cols-3">
            {live.slice(0, 3).map((l) => (
              <ListingCard key={l.id} listing={l} cover={media.find((m) => m.listingId === l.id && m.reviewStatus === 'APPROVED')} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
