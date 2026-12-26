import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { accountSpec, OTP_RULES } from '@shared/data/account'
import { validateField } from '@shared/lib/validation'
import { persist } from '@shared/lib/persist'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { sendOtp, verifyOtp } from '@shared/store/onboarding'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'

export type AgentDraft = { name: string; mobile: string; verified: boolean }
export const AGENT_DRAFT_KEY = 'fieldAgent:draft'
export const AGENT_REQUEST_KEY = 'fieldAgent:requestId'

/** Field agent link, step 1: name and phone (verified by code) — User Onboarding FR-008, PD-014. */
export default function JoinWho() {
  const navigate = useNavigate()
  const saved = persist.get<AgentDraft>(AGENT_DRAFT_KEY, { name: '', mobile: '', verified: false })
  const [name, setName] = useState(saved.name)
  const [mobile, setMobile] = useState(saved.mobile)
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const clean = mobile.replace(/\D/g, '').slice(-10)
  return (
    <OnboardingFrame
      step={1}
      total={2}
      title={fill(S.fieldAgent.whoTitle, { brand: brand.name })}
      body={S.fieldAgent.whoBody}
      footer={
        !sent ? (
          <Button
            className="w-full"
            onClick={() => {
              const e = validateField('name', name, accountSpec.name) ?? validateField('mobile', clean, accountSpec.mobile)
              if (e) return setError(e)
              const r = sendOtp(clean, 'SMS')
              if (!r.ok) return setError(S.onboarding.otpSmsLimit)
              setError('')
              setSent(true)
            }}
          >
            {S.fieldAgent.sendCode}
          </Button>
        ) : (
          <Button
            className="w-full"
            onClick={() => {
              const r = verifyOtp(clean, code)
              if (!r.ok) return setError(r.reason === 'WRONG' ? fill(S.onboarding.otpWrong, { left: r.triesLeft }) : S.onboarding.otpFormat)
              persist.set<AgentDraft>(AGENT_DRAFT_KEY, { name: name.trim(), mobile: clean, verified: true })
              navigate('/field-agent/join/work')
            }}
          >
            {S.onboarding.continue}
          </Button>
        )
      }
    >
      <TextField id="ag-name" label={S.onboarding.nameLabel} value={name} onChange={setName} required />
      <TextField id="ag-mobile" label={S.onboarding.phoneLabel} type="tel" inputMode="tel" value={mobile} onChange={setMobile} disabled={sent} required />
      {sent ? <TextField id="ag-otp" label={S.onboarding.otpLabel} inputMode="numeric" value={code} onChange={(v) => setCode(v.replace(/\D/g, '').slice(0, OTP_RULES.length))} /> : null}
      {error ? <Alert tone="danger">{error}</Alert> : null}
    </OnboardingFrame>
  )
}
