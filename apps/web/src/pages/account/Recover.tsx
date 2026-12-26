import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { S } from '@shared/strings/en'
import { useSession } from '@shared/store/session'
import { requestRecovery } from '@shared/store/workflows'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { TextArea, TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'

/** Lost number: support checks identity again, moves the account, tells the old number (PD-029). */
export default function Recover() {
  const { actor } = useSession()
  const navigate = useNavigate()
  const [v, setV] = useState({ name: '', oldMobile: '', newMobile: '', reason: '' })
  const [fe, setFe] = useState<Record<string, string>>({})
  const [err, setErr] = useState('')
  return (
    <OnboardingFrame
      backTo="/signup/phone"
      title={S.profile.recoverTitle}
      body={S.profile.recoverBody}
      footer={
        <Button
          className="w-full"
          onClick={() => {
            const clean = { ...v, oldMobile: v.oldMobile.replace(/\D/g, '').slice(-10), newMobile: v.newMobile.replace(/\D/g, '').slice(-10) }
            if (!clean.name || !/^[6-9]\d{9}$/.test(clean.newMobile) || clean.reason.trim().length < 5) return setErr(S.common.fixErrors)
            const r = requestRecovery(clean, actor)
            if (!r.ok) return setFe(r.fieldErrors)
            navigate(`/recover/requested?m=${clean.newMobile.slice(-4)}`)
          }}
        >
          {S.profile.recoverSend}
        </Button>
      }
    >
      <TextField id="rc-name" label={S.profile.recoverName} value={v.name} onChange={(name) => setV({ ...v, name })} required />
      <TextField id="rc-old" label={S.profile.recoverOld} type="tel" inputMode="tel" value={v.oldMobile} onChange={(oldMobile) => setV({ ...v, oldMobile })} error={fe.oldMobile} required />
      <TextField id="rc-new" label={S.profile.recoverNew} type="tel" inputMode="tel" value={v.newMobile} onChange={(newMobile) => setV({ ...v, newMobile })} required />
      <TextArea id="rc-reason" label={S.profile.recoverReason} value={v.reason} onChange={(reason) => setV({ ...v, reason })} required />
      {err ? <Alert tone="danger">{err}</Alert> : null}
    </OnboardingFrame>
  )
}
