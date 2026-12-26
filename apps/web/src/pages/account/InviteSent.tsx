import { useParams } from 'react-router-dom'
import { INVITE_VALID_DAYS } from '@shared/data/invite'
import { fill, humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRecord } from '@shared/store/store'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Alert } from '../../components/ui/Alert'
import { ButtonLink } from '../../components/ui/Button'

/** The helper is recorded as the source and it cannot be changed later. */
export default function InviteSent() {
  const { inviteId = '' } = useParams()
  const invite = useRecord('invite', inviteId)
  return (
    <OnboardingFrame title={S.returning.helperSentTitle} footer={<ButtonLink to="/invite/new" variant="secondary" className="w-full">{S.returning.helperAnother}</ButtonLink>}>
      {invite ? <Alert tone="success">{fill(S.returning.helperSentBody, { name: String(invite.name), channel: humanize(String(invite.channel)), days: INVITE_VALID_DAYS })}</Alert> : <Alert tone="warning">{S.common.notFound}</Alert>}
    </OnboardingFrame>
  )
}
