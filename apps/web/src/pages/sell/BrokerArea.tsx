import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { S } from '@shared/strings/en'
import { useRecord, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { registerBroker } from '@shared/store/workflows'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { MultiSelectField, TextField } from '../../components/ui/Field'
import { ErrorList } from '../../components/ui/Alert'

/** Broker operating area: one or more districts, optional pincodes (Broker Onboarding FR-002, Lead Routing). */
export default function BrokerArea() {
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const account = useRecord('account', persona.accountId)
  const districts = useRows('geography').filter((g) => g.type === 'DISTRICT')
  const [picked, setPicked] = useState<string[]>([])
  const [pins, setPins] = useState('')
  const [name, setName] = useState(String(account?.name ?? ''))
  const [errors, setErrors] = useState<string[]>([])
  return (
    <OnboardingFrame
      title={S.sell.brokerAreaTitle}
      body={S.sell.brokerAreaBody}
      footer={
        <Button
          className="w-full"
          onClick={() => {
            if (!picked.length) return setErrors([S.sell.brokerAreaBody])
            const r = registerBroker({ accountId: persona.accountId, name, mobileNumber: String(account?.mobile ?? ''), status: 'MOBILE_VERIFIED', previousStatus: '', isVerified: false, isPayoutEligible: false, languages: [String(account?.language ?? 'EN')], operatingDistrict: picked[0], operatingDistricts: picked.join(','), pincodes: pins, responseTimeHours: 0, closureRatePercent: 0, rating: 0, rejectionCount: 0, reapplyAllowedAt: '', internalReason: '' }, actor)
            if (!r.ok) return setErrors([...r.errors, ...Object.values(r.fieldErrors)])
            navigate('/broker')
          }}
          data-testid="broker-area-save"
        >
          {S.sell.saveArea}
        </Button>
      }
    >
      <TextField id="br-name" label={S.sell.brokerName} value={name} onChange={setName} required />
      <MultiSelectField id="br-districts" label={S.sell.district} value={picked} onChange={setPicked} options={districts.map((d) => d.id)} labels={Object.fromEntries(districts.map((d) => [d.id, String(d.name)]))} />
      <TextField id="br-pins" label={S.sell.pincodes} value={pins} onChange={setPins} />
      {errors.length ? <ErrorList title={S.common.fixErrors} errors={errors} /> : null}
    </OnboardingFrame>
  )
}
