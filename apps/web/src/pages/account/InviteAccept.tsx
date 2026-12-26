import { useNavigate, useParams } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { INVITE_VALID_DAYS } from '@shared/data/invite'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { derived, useRecord } from '@shared/store/store'
import { updateDraft } from '@shared/store/onboarding'
import { refTitle } from '@shared/lib/labels'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button, ButtonLink } from '../../components/ui/Button'

/** Assisted sign-up is an invitation: the invitee still verifies their own number (BR-001). Expired invites say so. */
export default function InviteAccept() {
  const { inviteId = '' } = useParams()
  const navigate = useNavigate()
  const invite = useRecord('invite', inviteId)
  const usable = Boolean(derived('invite', invite).usable)
  if (!invite || !usable) {
    return <OnboardingFrame title={S.returning.inviteExpiredTitle} body={fill(S.returning.inviteExpiredBody, { days: INVITE_VALID_DAYS })} footer={<ButtonLink to="/signup/language" className="w-full">{S.returning.inviteSignUp}</ButtonLink>} />
  }
  return (
    <OnboardingFrame
      title={fill(S.returning.inviteTitle, { helper: refTitle('employee', String(invite.helperEmployeeId)), brand: brand.name })}
      body={S.returning.inviteBody}
      footer={
        <Button
          className="w-full"
          onClick={() => {
            updateDraft({ inviteId: invite.id, mobile: String(invite.mobile), name: String(invite.name) })
            navigate('/signup/language')
          }}
        >
          {S.returning.inviteAccept}
        </Button>
      }
    />
  )
}
