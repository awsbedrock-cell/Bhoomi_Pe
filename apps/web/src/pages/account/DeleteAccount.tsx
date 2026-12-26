import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRecord } from '@shared/store/store'
import { signOut, useSession } from '@shared/store/session'
import { deleteAccount } from '@shared/store/workflows'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Card } from '../../components/ui/Card'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Alert'

/** Tell the person what is removed and what is kept by law; live listings block deletion (PD-027). */
export default function DeleteAccount() {
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const account = useRecord('account', persona.accountId)
  const [blocked, setBlocked] = useState(0)
  const [error, setError] = useState('')
  return (
    <OnboardingFrame
      backTo="/account"
      title={S.profile.deleteTitle}
      body={S.profile.deleteBody}
      footer={
        blocked ? (
          <ButtonLink to="/seller/listings" className="w-full">{S.nav.sellerListings}</ButtonLink>
        ) : (
          <Button
            variant="danger"
            className="w-full"
            disabled={!account}
            onClick={() => {
              if (!account) return
              const r = deleteAccount(account.id, actor)
              if (!r.ok) {
                const live = r.errors.find((e) => e.startsWith('LIVE_LISTINGS:'))
                if (live) return setBlocked(Number(live.split(':')[1]))
                return setError(r.errors.join(' '))
              }
              signOut()
              navigate('/account/deleted')
            }}
            data-testid="confirm-delete"
          >
            {S.profile.deleteConfirm}
          </Button>
        )
      }
    >
      <Card>
        <p className="font-bold text-content">{S.profile.deleteRemoved}</p>
        <p className="text-sm text-content-subtle">{S.profile.deleteRemovedList}</p>
        <p className="mt-s4 font-bold text-content">{S.profile.deleteKept}</p>
        <p className="text-sm text-content-subtle">{S.profile.deleteKeptList}</p>
      </Card>
      {blocked ? <Alert tone="warning">{fill(S.profile.deleteBlocked, { count: blocked })}</Alert> : null}
      {error ? <Alert tone="danger">{error}</Alert> : null}
    </OnboardingFrame>
  )
}
