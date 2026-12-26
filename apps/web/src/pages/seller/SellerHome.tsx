import { brand } from '@shared/config/brand'
import { useSession } from '@shared/store/session'
import { derived, useRows } from '@shared/store/store'
import { fill, humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { StatusBadge } from '../../components/ui/Badge'
import { Stepper, type Step } from '../../components/ui/Stepper'
import { ButtonLink } from '../../components/ui/Button'
import { EntityForm } from '../../components/entity/EntityForm'
import { RecordDetail } from '../../components/entity/RecordDetail'
import { TransitionActions } from '../../components/entity/TransitionActions'

const STEP_OF: Record<string, number> = { OWNER_CONFIRMATION_PENDING: 0, KYC_PENDING: 1, KYC_HOLD: 1, KYC_SUBMITTED: 2, KYC_REJECTED: 2, KYC_APPROVED: 4, SUSPENDED: 0 }

export default function SellerHome() {
  const { persona, actor } = useSession()
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)

  if (!seller) {
    return (
      <div>
        <PageHeader title={S.seller.homeTitle} subtitle={S.seller.homeSubtitle} />
        <Card>
          <CardHeader title={S.seller.createProfile} subtitle={S.seller.noProfile} />
          <EntityForm entity="seller" actor={actor} staffView={false} fixed={{ accountId: persona.accountId, kycStatus: 'KYC_PENDING', assistedOnboarding: false, agentId: '', rejectionCount: 0, reapplyAllowedAt: '', sellerReasonCategory: '', internalReason: '', aadhaarMaskedReference: '' }} submitLabel={S.seller.createProfile} onDone={() => undefined} />
        </Card>
      </div>
    )
  }

  const d = derived('seller', seller)
  const at = STEP_OF[String(seller.kycStatus)] ?? 0
  const stopped = seller.kycStatus === 'KYC_REJECTED' || seller.kycStatus === 'SUSPENDED'
  const steps: Step[] = S.seller.kycSteps.map((label, i) => ({ id: String(i), label: fill(label, { brand: brand.name }), state: stopped && i === at ? 'stopped' : i < at ? 'done' : i === at ? 'current' : 'todo' }))

  return (
    <div>
      <PageHeader title={S.seller.homeTitle} subtitle={S.seller.homeSubtitle} actions={<ButtonLink to="/seller/listings/new">{S.seller.newListing}</ButtonLink>} />
      <div className="grid gap-s6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title={S.seller.kycTitle} action={<StatusBadge value={seller.kycStatus} />} />
          <Stepper steps={steps} />
          <div className="mt-s6 space-y-s3">
            <Alert tone={d.canSubmitListing ? 'success' : 'info'}>{d.canSubmitListing ? S.seller.canList : S.seller.cannotList}</Alert>
            {seller.sellerReasonCategory ? <Alert tone="warning">{fill(S.seller.reasonShown, { reason: humanize(seller.sellerReasonCategory) })}</Alert> : null}
            <TransitionActions entity="seller" record={seller} actor={actor} />
          </div>
        </Card>
        <Card>
          <CardHeader title={S.account.profile} />
          <RecordDetail entity="seller" record={seller} staffView={false} />
        </Card>
      </div>
    </div>
  )
}
