import { brand } from '@shared/config/brand'
import { S } from '@shared/strings/en'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Alert } from '../../components/ui/Alert'

/** Suspended accounts cannot sign in and are told to contact support (PD-020). */
export default function SignedOutSuspended() {
  return (
    <OnboardingFrame title={S.returning.suspendedTitle} body={S.returning.suspendedBody}>
      <Alert tone="info">
        {S.app.footerSupport}: {brand.supportPhone || brand.supportEmail || S.app.supportPending}
      </Alert>
    </OnboardingFrame>
  )
}
