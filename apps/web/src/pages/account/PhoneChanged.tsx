import { fill, display } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRecord } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Alert } from '../../components/ui/Alert'
import { ButtonLink } from '../../components/ui/Button'

/** The change is recorded with the time. */
export default function PhoneChanged() {
  const { persona } = useSession()
  const account = useRecord('account', persona.accountId)
  return (
    <OnboardingFrame title={S.profile.phoneDoneTitle} footer={<ButtonLink to="/account" className="w-full">{S.profile.title}</ButtonLink>}>
      <Alert tone="success">{fill(S.profile.phoneDoneBody, { mobile: String(account?.mobile ?? ''), at: display(account?.phoneChangedAt) })}</Alert>
    </OnboardingFrame>
  )
}
