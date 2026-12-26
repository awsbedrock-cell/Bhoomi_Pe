import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { persist } from '@shared/lib/persist'
import { S } from '@shared/strings/en'
import { db, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { SelectField, TextArea } from '../../components/ui/Field'
import { ErrorList } from '../../components/ui/Alert'
import { SELLER_DRAFT_KEY } from './SellerType'

/** Seller address: address and location only. Creates the seller profile (ID check still pending). */
export default function SellerAddress() {
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const districts = useRows('geography').filter((g) => g.type === 'DISTRICT')
  const [district, setDistrict] = useState('')
  const [address, setAddress] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const role = persist.get<string>(SELLER_DRAFT_KEY, 'OWNER')
  return (
    <OnboardingFrame
      step={2}
      total={2}
      backTo="/sell/seller-type"
      title={S.sell.addressTitle}
      body={S.sell.addressBody}
      footer={
        <Button
          className="w-full"
          onClick={() => {
            const r = db.create('seller', { accountId: persona.accountId, role, kycStatus: 'KYC_PENDING', assistedOnboarding: false, agentId: '', district, address, aadhaarMaskedReference: '', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '', sellerReasonCategory: '', internalReason: '' }, actor)
            if (!r.ok) return setErrors([...r.errors, ...Object.values(r.fieldErrors)])
            persist.remove(SELLER_DRAFT_KEY)
            navigate('/seller')
          }}
          data-testid="seller-save"
        >
          {S.sell.saveProfile}
        </Button>
      }
    >
      <SelectField id="sa-district" label={S.sell.district} value={district} onChange={setDistrict} options={districts.map((d) => d.id)} labels={Object.fromEntries(districts.map((d) => [d.id, String(d.name)]))} required />
      <TextArea id="sa-address" label={S.sell.address} value={address} onChange={setAddress} required />
      {errors.length ? <ErrorList title={S.common.fixErrors} errors={errors} /> : null}
    </OnboardingFrame>
  )
}
