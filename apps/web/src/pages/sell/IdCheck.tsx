import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { S } from '@shared/strings/en'
import { db, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'

/**
 * Aadhaar check: number + code (Seller Onboarding PD-005). Only the last 4 digits are kept, masked.
 * TODO(real): Aadhaar authentication provider — demo accepts any 6-digit code; 000000 fails.
 */
export default function IdCheck() {
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const seller = useRows('seller').find((s) => s.accountId === persona.accountId)
  const [aadhaar, setAadhaar] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  if (!seller) return <Navigate to="/sell" replace />
  const digits = aadhaar.replace(/\D/g, '')
  return (
    <OnboardingFrame
      backTo="/seller"
      title={S.sell.idTitle}
      body={S.sell.idBody}
      footer={
        !sent ? (
          <Button className="w-full" onClick={() => (digits.length === 12 ? (setSent(true), setError('')) : setError(S.sell.aadhaarFormat))}>
            {S.sell.getCode}
          </Button>
        ) : (
          <Button
            className="w-full"
            onClick={() => {
              if (!/^\d{6}$/.test(code)) return setError(S.onboarding.otpFormat)
              if (/^0+$/.test(code)) return navigate('/seller/id-check/failed')
              const r = db.transition('seller', seller.id, 'aadhaar_auth', { aadhaarMaskedReference: `XXXX-XXXX-${digits.slice(-4)}` }, actor)
              if (!r.ok) return setError(r.errors.join(' '))
              navigate('/seller/id-check/sent')
            }}
            data-testid="aadhaar-verify"
          >
            {S.sell.verify}
          </Button>
        )
      }
    >
      <TextField id="aadhaar" label={S.sell.aadhaarLabel} inputMode="numeric" value={aadhaar} onChange={(v) => setAadhaar(v.replace(/\D/g, '').slice(0, 12))} disabled={sent} />
      {sent ? <TextField id="aadhaar-otp" label={S.sell.aadhaarOtp} inputMode="numeric" value={code} onChange={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))} /> : null}
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <p className="text-xs text-content-subtle">{S.sell.idDemo}</p>
    </OnboardingFrame>
  )
}
