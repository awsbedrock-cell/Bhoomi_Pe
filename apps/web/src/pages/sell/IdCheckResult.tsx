import { S } from '@shared/strings/en'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { ButtonLink } from '../../components/ui/Button'

/** After the Aadhaar check: sent for review (status in review), or failed (nothing saved, try again). */
export default function IdCheckResult({ kind }: { kind: 'sent' | 'failed' }) {
  return kind === 'sent' ? (
    <OnboardingFrame title={S.sell.idSentTitle} body={S.sell.idSentBody} footer={<><ButtonLink to="/seller/listings/new/own" className="w-full">{S.sell.listLand}</ButtonLink><ButtonLink to="/seller" variant="ghost" className="w-full">{S.seller.homeTitle}</ButtonLink></>} />
  ) : (
    <OnboardingFrame title={S.sell.idFailTitle} body={S.sell.idFailBody} footer={<ButtonLink to="/seller/id-check" className="w-full">{S.sell.tryAgain}</ButtonLink>} />
  )
}
