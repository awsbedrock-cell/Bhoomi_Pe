import { useNavigate, useParams } from 'react-router-dom'
import { useSession } from '../../store/session'
import { useRecord, useRows } from '../../store/store'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { ButtonLink } from '../../components/ui/Button'
import { EntityForm } from '../../components/domain/EntityForm'

const SELLER_FIELDS = ['title', 'propertyType', 'district', 'taluka', 'village', 'locationText', 'geoLat', 'geoLng', 'landSizeValue', 'landSizeUnit', 'askingPriceInr', 'priceVisible', 'roadAccess', 'roadType', 'landmark', 'plotRefs', 'declaredDocuments', 'description'] as const
const EDITABLE_STATES = ['DRAFT', 'PENDING_INFO', 'VERIFIED', 'PAUSED']

/** Create or edit a listing as the signed-in seller (Land Listing Submission). New listings start as DRAFT. */
export default function ListingForm() {
  const { id } = useParams()
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)
  const existing = useRecord('listing', id)

  if (!seller) return <EmptyState title={S.seller.noProfile} action={<ButtonLink to="/seller">{S.seller.createProfile}</ButtonLink>} />
  if (id && (!existing || existing.sellerId !== seller.id)) return <EmptyState title={S.pdp.notFound} />
  if (existing && !EDITABLE_STATES.includes(String(existing.status))) return <EmptyState title={S.seller.formTitleEdit} body={S.seller.notEditable} />

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={existing ? S.seller.formTitleEdit : S.seller.formTitleNew} />
      <div className="mb-s4">
        <Alert tone="info">{S.seller.formHint}</Alert>
      </div>
      <Card>
        <EntityForm
          entity="listing"
          actor={actor}
          initial={existing}
          only={SELLER_FIELDS}
          staffView={false}
          fixed={
            existing
              ? {}
              : { sellerId: seller.id, submitterRole: 'SELLER', submittedByUserId: persona.accountId, source: 'SELF_SERVE', status: 'DRAFT', listingId: '', brokerId: '', duplicateFlag: false, highRisk: false, isAppeal: false, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', mapX: 50, mapY: 50, submittedAt: '', verifiedAt: '' }
          }
          submitLabel={existing ? S.common.save : S.seller.saveDraft}
          onDone={(r) => navigate(`/seller/listings/${r.id}`)}
          onCancel={() => navigate('/seller/listings')}
        />
      </Card>
    </div>
  )
}
