import { useNavigate } from 'react-router-dom'
import { persist } from '@shared/lib/persist'
import { S } from '@shared/strings/en'
import { OnboardingFrame, ChoiceCard } from '../../components/onboarding/OnboardingFrame'

export const SELLER_DRAFT_KEY = 'seller:role'

/** Seller type: owner, developer or representative (Seller Onboarding BR-002). */
export default function SellerType() {
  const navigate = useNavigate()
  const pick = (role: string) => {
    persist.set(SELLER_DRAFT_KEY, role)
    navigate('/sell/address')
  }
  return (
    <OnboardingFrame step={1} total={2} title={S.sell.typeTitle} body={S.sell.typeBody}>
      <div role="radiogroup" className="space-y-s3">
        <ChoiceCard testId="seller-OWNER" selected={false} onSelect={() => pick('OWNER')} title={S.sell.owner} hint={S.sell.ownerHint} />
        <ChoiceCard testId="seller-DEVELOPER" selected={false} onSelect={() => pick('DEVELOPER')} title={S.sell.developer} hint={S.sell.developerHint} />
        <ChoiceCard testId="seller-REPRESENTATIVE" selected={false} onSelect={() => pick('REPRESENTATIVE')} title={S.sell.representative} hint={S.sell.representativeHint} />
      </div>
    </OnboardingFrame>
  )
}
