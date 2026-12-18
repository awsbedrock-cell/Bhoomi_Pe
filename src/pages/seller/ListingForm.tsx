import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toLatLng } from '../../config/mapFrame'
import { useSession } from '../../store/session'
import { useRecord, useRows } from '../../store/store'
import { saveListingEdit } from '../../store/workflows'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { ButtonLink } from '../../components/ui/Button'
import { EntityForm } from '../../components/domain/EntityForm'
import { PinPicker } from '../../components/domain/PinPicker'

const SELLER_FIELDS = ['submitterRole', 'title', 'propertyType', 'district', 'taluka', 'village', 'locationText', 'geoLat', 'geoLng', 'landSizeValue', 'landSizeUnit', 'askingPriceInr', 'priceVisible', 'roadAccess', 'roadType', 'landmark', 'plotRefs', 'declaredDocuments', 'description', 'termsAccepted'] as const
const EDITABLE_STATES = ['DRAFT', 'SUBMITTED', 'PENDING_INFO', 'VERIFIED', 'PAUSED']

/** Create or edit a listing as the signed-in seller (Land Listing Submission). New listings start as DRAFT. */
export default function ListingForm() {
  const { id } = useParams()
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)
  const existing = useRecord('listing', id)
  const [pin, setPin] = useState<{ x: number; y: number } | null>(existing && existing.geoLat != null ? { x: Number(existing.mapX), y: Number(existing.mapY) } : null)

  if (!seller) return <EmptyState title={S.seller.noProfile} action={<ButtonLink to="/seller">{S.seller.createProfile}</ButtonLink>} />
  if (id && (!existing || existing.sellerId !== seller.id)) return <EmptyState title={S.pdp.notFound} />
  if (existing && !EDITABLE_STATES.includes(String(existing.status))) return <EmptyState title={S.seller.formTitleEdit} body={S.seller.notEditable} />

  const pinFields = pin ? { mapX: pin.x, mapY: pin.y, geoLat: toLatLng(pin.x, pin.y).lat, geoLng: toLatLng(pin.x, pin.y).lng } : {}
  const base = existing
    ? pinFields
    : { sellerId: seller.id, submittedByUserId: persona.accountId, source: 'SELF_SERVE', status: 'DRAFT', listingId: '', brokerId: '', duplicateFlag: false, highRisk: false, isAppeal: false, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', mapX: 50, mapY: 50, submittedAt: '', verifiedAt: '', ...pinFields }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={existing ? S.seller.formTitleEdit : S.seller.formTitleNew} />
      <div className="mb-s4 space-y-s2">
        <Alert tone="info">{S.seller.formHint}</Alert>
        {existing?.status === 'VERIFIED' ? <Alert tone="warning">{S.seller.liveEditHint}</Alert> : null}
      </div>
      <Card className="space-y-s6">
        <PinPicker x={pin?.x ?? null} y={pin?.y ?? null} onPick={(x, y) => setPin({ x, y })} />
        <EntityForm
          key={pin ? `${pin.x}-${pin.y}` : 'nopin'}
          entity="listing"
          actor={actor}
          initial={existing}
          defaults={{ submitterRole: 'OWNER', priceVisible: true }}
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
