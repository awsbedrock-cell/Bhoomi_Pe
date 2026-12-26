import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { LAND_SIZE_UNITS, PROPERTY_TYPES, ROAD_TYPES, TRACKED_DOCUMENT_TYPES, listingSpec } from '@shared/data/listing'
import { pinToPlace } from '@shared/config/mapFrame'
import { persist } from '@shared/lib/persist'
import { readImageAsDataUrl } from '../../lib/dom'
import { validateField } from '@shared/lib/validation'
import { fill, humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { db, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { addListingPhoto } from '@shared/store/workflows'
import { OnboardingFrame, ChoiceCard } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { CheckboxField, MultiSelectField, SelectField, TextArea, TextField } from '../../components/ui/Field'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { PinPicker } from '../../components/listing/PinPicker'
import { KeyValueList } from '../../components/ui/KeyValueList'

const ALL_STEPS = ['own', 'type', 'location', 'size', 'price', 'plot', 'owner', 'photos', 'papers', 'review'] as const
type StepId = (typeof ALL_STEPS)[number]
type Draft = {
  mine: boolean
  submitterRole: string
  propertyType: string
  title: string
  district: string
  taluka: string
  village: string
  locationText: string
  pin: { x: number; y: number } | null
  landSizeValue: string
  landSizeUnit: string
  askingPriceInr: string
  priceVisible: boolean
  plotRefs: string
  roadAccess: boolean
  roadType: string
  landmark: string
  disputed: boolean
  ownerName: string
  ownerMobile: string
  photos: string[]
  declaredDocuments: string[]
  description: string
  termsAccepted: boolean
  copyFrom: string
}
const KEY = 'listing:draft'
const EMPTY: Draft = { mine: true, submitterRole: 'OWNER', propertyType: '', title: '', district: '', taluka: '', village: '', locationText: '', pin: null, landSizeValue: '', landSizeUnit: 'ACRE', askingPriceInr: '', priceVisible: true, plotRefs: '', roadAccess: true, roadType: 'KACHA', landmark: '', disputed: false, ownerName: '', ownerMobile: '', photos: [], declaredDocuments: ['ROR'], description: '', termsAccepted: false, copyFrom: '' }

/** Fields each step validates through the listing entity spec (Land Listing Submission FR-001…FR-008). */
const STEP_FIELDS: Partial<Record<StepId, (keyof Draft)[]>> = { type: ['propertyType'], location: ['district', 'locationText'], size: ['landSizeValue', 'landSizeUnit'], price: ['askingPriceInr'], plot: ['plotRefs', 'roadType', 'landmark'] }

/**
 * List land form — multi-step (prototype "Listing · …"): whose land, land type (developer can copy), location,
 * size and unit, price and visibility, plot number/road/dispute, owner contact (broker), photos, papers, review.
 * The draft is kept on this phone; submitting creates the listing and sends it to review (DRAFT → SUBMITTED).
 */
export default function ListingWizard() {
  const { step = 'own' } = useParams()
  const navigate = useNavigate()
  const { persona, actor } = useSession()
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)
  const geos = useRows('geography')
  const mine = useRows('listing').filter((l) => seller && l.sellerId === seller.id)
  const [d, setD] = useState<Draft>(() => persist.get<Draft>(KEY, EMPTY))
  const [errors, setErrors] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const set = (p: Partial<Draft>) => setD((cur) => {
    const next = { ...cur, ...p }
    persist.set(KEY, next)
    return next
  })
  const isBroker = persona.role === 'BROKER'
  const steps = ALL_STEPS.filter((s) => s !== 'owner' || isBroker || !d.mine)
  const i = steps.indexOf(step as StepId)
  if (!seller && !isBroker) return <Navigate to="/sell" replace />
  if (i < 0) return <Navigate to="/seller/listings/new/own" replace />
  const go = (to: number) => navigate(`/seller/listings/new/${steps[to]}`)

  const districts = geos.filter((g) => g.type === 'DISTRICT')
  const talukas = geos.filter((g) => g.type === 'TALUKA' && g.parentId === d.district)
  const villages = geos.filter((g) => g.type === 'VILLAGE' && g.parentId === d.taluka)
  const centreGeo = geos.find((g) => g.id === (d.district || seller?.district)) ?? districts[0]
  const centre = { lat: Number(centreGeo?.lat ?? 20), lng: Number(centreGeo?.lng ?? 85), mapX: Number(centreGeo?.mapX ?? 50), mapY: Number(centreGeo?.mapY ?? 50) }

  const record = () => {
    const place = d.pin ? pinToPlace(d.pin.x, d.pin.y, centre) : { mapX: centre.mapX, mapY: centre.mapY }
    const unitLabel = humanize(d.landSizeUnit).toLowerCase()
    const villageName = String(geos.find((g) => g.id === d.village)?.name ?? d.locationText)
    return {
      sellerId: seller?.id ?? '', brokerId: isBroker ? persona.brokerId : '', submittedByUserId: persona.accountId, source: 'SELF_SERVE', status: 'DRAFT', listingId: '',
      submitterRole: isBroker ? 'BROKER' : d.submitterRole, propertyType: d.propertyType, title: d.title || `${d.landSizeValue} ${unitLabel} ${humanize(d.propertyType).toLowerCase()}, ${villageName}`.slice(0, 120),
      district: d.district, taluka: d.taluka, village: d.village, locationText: d.locationText, geoLat: null, geoLng: null, ...place,
      landSizeValue: Number(d.landSizeValue), landSizeUnit: d.landSizeUnit, language: 'EN', askingPriceInr: d.askingPriceInr ? Number(d.askingPriceInr) : null, priceVisible: d.priceVisible,
      roadAccess: d.roadAccess, roadType: d.roadType, landmark: d.landmark, plotRefs: d.plotRefs, declaredDocuments: d.declaredDocuments, description: d.description, termsAccepted: d.termsAccepted,
      duplicateFlag: false, highRisk: false, isAppeal: false, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', submittedAt: '', verifiedAt: '',
    }
  }
  const missing = [
    !d.propertyType && S.sell.steps.type,
    !d.locationText && !d.pin && S.sell.steps.location,
    !(Number(d.landSizeValue) > 0) && S.sell.steps.size,
    !d.plotRefs && S.sell.plotRefs,
    !d.declaredDocuments.includes('ROR') && 'ROR',
  ].filter(Boolean) as string[]

  const next = () => {
    const fields = STEP_FIELDS[step as StepId] ?? []
    const errs = fields.map((f) => validateField(f, d[f], listingSpec[f] ?? {})).filter(Boolean) as string[]
    if (step === 'plot' && d.disputed) errs.push(S.sell.disputeNote)
    if (step === 'owner' && (!d.ownerName || !/^[6-9]\d{9}$/.test(d.ownerMobile))) errs.push(S.sell.ownerBody)
    setErrors(errs)
    if (!errs.length) go(i + 1)
  }
  const submit = (alsoSubmit: boolean) => {
    setBusy(true)
    const created = db.create('listing', record(), actor)
    if (!created.ok) {
      setBusy(false)
      return setErrors([...created.errors, ...Object.values(created.fieldErrors)])
    }
    d.photos.forEach((p, n) => addListingPhoto(created.record.id, p, `${S.sell.photosTitle} ${n + 1}`, 30 + n * 20, 50, actor))
    persist.remove(KEY)
    if (!alsoSubmit) return navigate(`/seller/listings/${created.record.id}`)
    const moved = db.transition('listing', created.record.id, 'submit', {}, actor)
    setBusy(false)
    if (!moved.ok) {
      if (moved.errors.some((e) => e.includes('already have a listing for this plot'))) {
        db.transition('listing', created.record.id, 'delete_draft', {}, actor)
        return navigate('/seller/listings/duplicate')
      }
      return navigate(`/seller/listings/${created.record.id}`)
    }
    navigate(`/seller/listings/${created.record.id}/submitted`)
  }

  const footer =
    step === 'review' ? (
      <>
        <Button className="w-full" onClick={() => submit(true)} disabled={busy || !d.termsAccepted} data-testid="wizard-submit">
          {busy ? S.common.saving : S.sell.submit}
        </Button>
        <Button variant="ghost" className="w-full" onClick={() => submit(false)} disabled={busy}>
          {S.sell.saveLater}
        </Button>
      </>
    ) : (
      <>
        <Button className="w-full" onClick={next} data-testid="wizard-next">
          {S.onboarding.continue}
        </Button>
        <Button variant="ghost" className="w-full" onClick={() => navigate('/seller')}>
          {S.sell.saveLater}
        </Button>
      </>
    )

  return (
    <OnboardingFrame step={i + 1} total={steps.length} backTo={i > 0 ? `/seller/listings/new/${steps[i - 1]}` : '/seller'} title={S.sell.steps[step as StepId]} footer={footer}>
      {step === 'own' ? (
        <div role="radiogroup" className="space-y-s3">
          <ChoiceCard testId="own-mine" selected={d.mine} onSelect={() => set({ mine: true, submitterRole: seller?.role === 'DEVELOPER' ? 'DEVELOPER' : 'OWNER' })} title={S.sell.ownMine} />
          <ChoiceCard testId="own-other" selected={!d.mine} onSelect={() => set({ mine: false, submitterRole: 'REPRESENTATIVE' })} title={S.sell.ownOther} />
        </div>
      ) : null}
      {step === 'type' ? (
        <>
          <div role="radiogroup" className="grid gap-s3 sm:grid-cols-2">
            {PROPERTY_TYPES.map((t) => (
              <ChoiceCard key={t} testId={`type-${t}`} selected={d.propertyType === t} onSelect={() => set({ propertyType: t })} title={humanize(t)} />
            ))}
          </div>
          {mine.length ? (
            <SelectField id="wz-copy" label={S.sell.copyFrom} hint={S.seller.copyFromHint} value={d.copyFrom} options={mine.map((l) => l.id)} labels={Object.fromEntries(mine.map((l) => [l.id, String(l.title)]))}
              onChange={(copyFrom) => {
                const src = mine.find((l) => l.id === copyFrom)
                set(src ? { copyFrom, propertyType: String(src.propertyType), district: String(src.district), taluka: String(src.taluka), village: String(src.village), locationText: String(src.locationText), roadAccess: Boolean(src.roadAccess), roadType: String(src.roadType), landmark: String(src.landmark), landSizeUnit: String(src.landSizeUnit), description: String(src.description), declaredDocuments: src.declaredDocuments as string[] } : { copyFrom })
              }}
            />
          ) : null}
        </>
      ) : null}
      {step === 'location' ? (
        <>
          <p className="text-content-subtle">{S.sell.locationBody}</p>
          <SelectField id="wz-district" label={S.sell.district} value={d.district} onChange={(district) => set({ district, taluka: '', village: '' })} options={districts.map((g) => g.id)} labels={Object.fromEntries(districts.map((g) => [g.id, String(g.name)]))} required />
          {talukas.length ? <SelectField id="wz-taluka" label={humanize('TALUKA')} value={d.taluka} onChange={(taluka) => set({ taluka, village: '' })} options={talukas.map((g) => g.id)} labels={Object.fromEntries(talukas.map((g) => [g.id, String(g.name)]))} /> : null}
          {villages.length ? <SelectField id="wz-village" label={humanize('VILLAGE')} value={d.village} onChange={(village) => set({ village })} options={villages.map((g) => g.id)} labels={Object.fromEntries(villages.map((g) => [g.id, String(g.name)]))} /> : null}
          <TextField id="wz-loc" label={S.sell.locationText} value={d.locationText} onChange={(locationText) => set({ locationText })} required />
          <PinPicker x={d.pin?.x ?? null} y={d.pin?.y ?? null} onPick={(x, y) => set({ pin: { x, y } })} />
        </>
      ) : null}
      {step === 'size' ? (
        <div className="grid gap-s3 sm:grid-cols-2">
          <TextField id="wz-size" label={S.sell.sizeValue} inputMode="decimal" value={d.landSizeValue} onChange={(landSizeValue) => set({ landSizeValue: landSizeValue.replace(/[^\d.]/g, '') })} required />
          <SelectField id="wz-unit" label={S.sell.sizeUnit} value={d.landSizeUnit} onChange={(landSizeUnit) => set({ landSizeUnit })} options={LAND_SIZE_UNITS} labels={Object.fromEntries(LAND_SIZE_UNITS.map((u) => [u, humanize(u)]))} allowEmpty={false} />
        </div>
      ) : null}
      {step === 'price' ? (
        <>
          <p className="text-content-subtle">{S.sell.priceBody}</p>
          <TextField id="wz-price" label={listingSpec.askingPriceInr?.label ?? S.sell.steps.price} inputMode="numeric" value={d.askingPriceInr} onChange={(askingPriceInr) => set({ askingPriceInr: askingPriceInr.replace(/\D/g, '') })} />
          <CheckboxField id="wz-show" label={S.sell.priceShow} checked={d.priceVisible} onChange={(priceVisible) => set({ priceVisible })} />
        </>
      ) : null}
      {step === 'plot' ? (
        <>
          <TextField id="wz-plot" label={S.sell.plotRefs} value={d.plotRefs} onChange={(plotRefs) => set({ plotRefs })} required />
          <SelectField id="wz-road" label={listingSpec.roadType?.label ?? 'Road'} value={d.roadType} onChange={(roadType) => set({ roadType, roadAccess: roadType !== 'NONE' })} options={ROAD_TYPES} labels={Object.fromEntries(ROAD_TYPES.map((r) => [r, humanize(r)]))} allowEmpty={false} />
          <TextField id="wz-landmark" label={listingSpec.landmark?.label ?? 'Landmark'} value={d.landmark} onChange={(landmark) => set({ landmark })} />
          <p className="pt-s2 text-sm font-bold text-content">{S.sell.dispute}</p>
          <div role="radiogroup" className="grid gap-s3 sm:grid-cols-2">
            <ChoiceCard selected={!d.disputed} onSelect={() => set({ disputed: false })} title={S.sell.disputeNo} />
            <ChoiceCard selected={d.disputed} onSelect={() => set({ disputed: true })} title={S.sell.disputeYes} />
          </div>
          {d.disputed ? <Alert tone="warning">{S.sell.disputeNote}</Alert> : null}
        </>
      ) : null}
      {step === 'owner' ? (
        <>
          <p className="text-content-subtle">{S.sell.ownerBody}</p>
          <TextField id="wz-owner" label={S.sell.ownerName} value={d.ownerName} onChange={(ownerName) => set({ ownerName })} required />
          <TextField id="wz-owner-m" label={S.sell.ownerMobile} type="tel" inputMode="tel" value={d.ownerMobile} onChange={(ownerMobile) => set({ ownerMobile: ownerMobile.replace(/\D/g, '').slice(-10) })} required />
        </>
      ) : null}
      {step === 'photos' ? (
        <>
          <p className="text-content-subtle">{S.sell.photosBody}</p>
          <div className="grid grid-cols-3 gap-s2">
            {d.photos.map((p, n) => (
              <img key={n} src={p} alt="" className="aspect-square w-full rounded-md object-cover" />
            ))}
          </div>
          {d.photos.length < 3 ? (
            <input
              type="file"
              accept="image/*"
              aria-label={S.seller.addPhoto}
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (f) set({ photos: [...d.photos, await readImageAsDataUrl(f, 640)] })
              }}
            />
          ) : null}
        </>
      ) : null}
      {step === 'papers' ? (
        <>
          <p className="text-content-subtle">{S.sell.papersBody}</p>
          <MultiSelectField id="wz-papers" label={S.sell.papersTitle} value={d.declaredDocuments} onChange={(declaredDocuments) => set({ declaredDocuments })} options={TRACKED_DOCUMENT_TYPES} labels={Object.fromEntries(TRACKED_DOCUMENT_TYPES.map((t) => [t, humanize(t)]))} />
          <TextArea id="wz-desc" label={listingSpec.description?.label ?? 'Description'} value={d.description} onChange={(description) => set({ description })} />
        </>
      ) : null}
      {step === 'review' ? (
        <>
          {missing.length ? <Alert tone="warning">{fill(S.sell.reviewMissing, { items: missing.join(', ') })}</Alert> : null}
          <Alert tone="info">{S.sell.reviewDraft}</Alert>
          <Card>
            <KeyValueList items={[
              { key: 't', label: S.sell.steps.type, value: humanize(d.propertyType) || S.common.none },
              { key: 'l', label: S.sell.steps.location, value: d.locationText || S.common.none },
              { key: 's', label: S.sell.steps.size, value: d.landSizeValue ? `${d.landSizeValue} ${humanize(d.landSizeUnit).toLowerCase()}` : S.common.none },
              { key: 'p', label: S.sell.steps.price, value: d.askingPriceInr ? `₹${Number(d.askingPriceInr).toLocaleString('en-IN')}${d.priceVisible ? '' : ' (hidden)'}` : S.common.none },
              { key: 'r', label: S.sell.plotRefs, value: d.plotRefs || S.common.none },
              { key: 'd', label: S.sell.papersTitle, value: d.declaredDocuments.map((x) => humanize(x)).join(', ') || S.common.none },
            ]} />
          </Card>
          <CheckboxField id="wz-terms" label={S.signup.terms} checked={d.termsAccepted} onChange={(termsAccepted) => set({ termsAccepted })} />
        </>
      ) : null}
      {errors.length ? <ErrorList title={S.common.fixErrors} errors={errors} /> : null}
    </OnboardingFrame>
  )
}
