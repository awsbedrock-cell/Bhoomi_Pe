import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { pinToPlace } from '@shared/config/mapFrame'
import { useSession } from '@shared/store/session'
import { useRecord, useRows } from '@shared/store/store'
import { saveListingEdit } from '@shared/store/workflows'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { ButtonLink } from '../../components/ui/Button'
import { EntityForm } from '../../components/entity/EntityForm'
import { PinPicker } from '../../components/listing/PinPicker'
import { SelectField } from '../../components/ui/Field'

const SELLER_FIELDS = ['submitterRole', 'title', 'propertyType', 'district', 'taluka', 'village', 'locationText', 'geoLat', 'geoLng', 'landSizeValue', 'landSizeUnit', 'language', 'askingPriceInr', 'priceVisible', 'roadAccess', 'roadType', 'landmark', 'plotRefs', 'declaredDocuments', 'description', 'termsAccepted'] as const
/** Details common to plots of one project; plot number, pin, direction and size are entered fresh (Land Listing Submission US-005). */
const COPYABLE = ['submitterRole', 'propertyType', 'district', 'taluka', 'village', 'locationText', 'roadAccess', 'roadType', 'landmark', 'landSizeUnit', 'description', 'declaredDocuments'] as const
const copied = (src: Record<string, unknown> | undefined) => (src ? Object.fromEntries(COPYABLE.map((k) => [k, src[k]])) : {})
const EDITABLE_STATES = ['DRAFT', 'SUBMITTED', 'PENDING_INFO', 'VERIFIED', 'PAUSED']

/** Create or edit a listing as the signed-in seller (Land Listing Submission). New listings start as DRAFT. */
export default function ListingForm() {
  const { id } = useParams()
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)
  const existing = useRecord('listing', id)
  const geos = useRows('geography')
  const mineAll = useRows('listing').filter((l) => seller && l.sellerId === seller.id && l.id !== id)
  const [copyFrom, setCopyFrom] = useState('')
  const [pin, setPin] = useState<{ x: number; y: number } | null>(null)

  if (!seller) return <EmptyState title={S.seller.noProfile} action={<ButtonLink to="/seller">{S.seller.createProfile}</ButtonLink>} />
  if (id && (!existing || existing.sellerId !== seller.id)) return <EmptyState title={S.pdp.notFound} />
  if (existing && !EDITABLE_STATES.includes(String(existing.status))) return <EmptyState title={S.seller.formTitleEdit} body={S.seller.notEditable} />

  const centreGeo = geos.find((g) => g.id === (existing?.district ?? seller.district)) ?? geos.find((g) => g.type === 'DISTRICT')
  const centre = { lat: Number(centreGeo?.lat ?? 20), lng: Number(centreGeo?.lng ?? 85), mapX: Number(centreGeo?.mapX ?? 50), mapY: Number(centreGeo?.mapY ?? 50) }
  const pinFields = pin ? pinToPlace(pin.x, pin.y, centre) : {}
  const base = existing
    ? pinFields
    : { sellerId: seller.id, submittedByUserId: persona.accountId, source: 'SELF_SERVE', status: 'DRAFT', listingId: '', brokerId: '', duplicateFlag: false, highRisk: false, isAppeal: false, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', mapX: centre.mapX, mapY: centre.mapY, submittedAt: '', verifiedAt: '', ...pinFields }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={existing ? S.seller.formTitleEdit : S.seller.formTitleNew} />
      <div className="mb-s4 space-y-s2">
        <Alert tone="info">{S.seller.formHint}</Alert>
        {existing?.status === 'VERIFIED' ? <Alert tone="warning">{S.seller.liveEditHint}</Alert> : null}
      </div>
      <Card className="space-y-s6">
        {!existing && mineAll.length ? (
          <div className="rounded-md border border-border p-s4">
            <SelectField id="copy-from" label={S.seller.copyFrom} hint={S.seller.copyFromHint} value={copyFrom} onChange={setCopyFrom} options={mineAll.map((l) => l.id)} labels={Object.fromEntries(mineAll.map((l) => [l.id, String(l.title)]))} />
          </div>
        ) : null}
        <PinPicker x={pin?.x ?? null} y={pin?.y ?? null} onPick={(x, y) => setPin({ x, y })} />
        <EntityForm
          key={`${pin ? `${pin.x}-${pin.y}` : 'nopin'}-${copyFrom}`}
          entity="listing"
          actor={actor}
          initial={existing}
          defaults={{ submitterRole: 'OWNER', priceVisible: true, language: 'EN', ...copied(mineAll.find((l) => l.id === copyFrom)) }}
          only={SELLER_FIELDS}
          staffView={false}
          fixed={base}
          submitWith={existing ? (data) => saveListingEdit(existing, data, actor) : undefined}
          submitLabel={existing ? S.common.save : S.seller.saveDraft}
          onDone={(r) => navigate(`/seller/listings/${r.id}`)}
          onCancel={() => navigate('/seller/listings')}
        />
      </Card>
    </div>
  )
}
