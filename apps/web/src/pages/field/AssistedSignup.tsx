import { useState } from 'react'
import { useSession } from '@shared/store/session'
import { useRows } from '@shared/store/store'
import { assistedSignup } from '@shared/store/workflows'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { SelectField, TextField } from '../../components/ui/Field'
import { EntityScreen } from '../../components/entity/EntityScreen'

/**
 * Field agent signs up a seller or broker in person (User Onboarding FR-006, PD-015).
 * This creates an invitation only: the account becomes active after the person confirms with an OTP on their own phone.
 */
export default function AssistedSignup() {
  const { actor, persona } = useSession()
  const districts = useRows('geography').filter((g) => g.type === 'DISTRICT')
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [journey, setJourney] = useState<'SELLER' | 'BROKER'>('SELLER')
  const [district, setDistrict] = useState('')
  const [address, setAddress] = useState('')
  const [done, setDone] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={S.field.assistedTitle} subtitle={S.field.assistedSubtitle} />
      <div className="mb-s6">
        <Alert tone="info">{S.field.assistedHint}</Alert>
      </div>
      <Card className="mb-s8">
        <CardHeader title={S.field.assistedFormTitle} />
        <form
          className="grid gap-s4 sm:grid-cols-2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            const res = assistedSignup({ name, mobile, journey, district, address, agentId: persona.employeeId || persona.accountId }, actor)
            if (res.ok) {
              setDone(S.field.assistedDone)
              setErrors([])
              setName('')
              setMobile('')
              setAddress('')
            } else {
              setDone('')
              setErrors([...res.errors, ...Object.values(res.fieldErrors)])
            }
          }}
        >
          <TextField id="as-name" label={S.field.personName} value={name} onChange={setName} required />
          <TextField id="as-mobile" label={S.field.personMobile} value={mobile} onChange={setMobile} inputMode="tel" required />
          <SelectField id="as-journey" label={S.field.journey} value={journey} onChange={(v) => setJourney(v === 'BROKER' ? 'BROKER' : 'SELLER')} options={['SELLER', 'BROKER']} labels={{ SELLER: S.field.journeySeller, BROKER: S.field.journeyBroker }} allowEmpty={false} />
          <SelectField id="as-district" label={S.field.district} value={district} onChange={setDistrict} required options={districts.map((d) => d.id)} labels={Object.fromEntries(districts.map((d) => [d.id, String(d.name)]))} />
          <div className="sm:col-span-2">
            <TextField id="as-address" label={S.field.address} value={address} onChange={setAddress} required={journey === 'SELLER'} />
          </div>
          <div className="sm:col-span-2 space-y-s3">
            <ErrorList title={S.common.errorsTitle} errors={errors} />
            {done ? <Alert tone="success">{done}</Alert> : null}
            <Button type="submit">{S.field.sendInvite}</Button>
          </div>
        </form>
      </Card>
      <h2 className="mb-s3 font-display text-xl text-content">{S.field.myInvites}</h2>
      <EntityScreen entity="account" actor={actor} staffView filter={(r) => r.assistedBy === (persona.employeeId || persona.accountId)} columns={['name', 'mobileDisplay', 'journeys', 'status', 'createdAt']} />
    </div>
  )
}
