import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRows } from '@shared/store/store'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { ButtonLink } from '../../components/ui/Button'

/** Staff signed out: access switched off (immediate) or the 12-hour session ended (PD-028). */
export default function StaffMessage({ kind }: { kind: 'accessOff' | 'sessionEnded' }) {
  const hours = Number(useRows('appSetting')[0]?.staffSessionHours ?? 12)
  return kind === 'accessOff' ? (
    <OnboardingFrame title={S.staff.accessOffTitle} body={S.staff.accessOffBody} />
  ) : (
    <OnboardingFrame title={S.staff.sessionEndedTitle} body={fill(S.staff.sessionEndedBody, { hours })} footer={<ButtonLink to="/staff/sign-in" className="w-full">{S.staff.signInAgain}</ButtonLink>} />
  )
}
