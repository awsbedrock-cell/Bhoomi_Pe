import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { S } from '@shared/strings/en'
import { db, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { MultiSelectField, TextField } from '../../components/ui/Field'
import { Alert, ErrorList } from '../../components/ui/Alert'

/** Broker's own area: a district is required; changes apply to new leads (Lead Routing FR-001). */
export default function BrokerAreaEdit() {
  const { persona, actor } = useSession()
  const broker = useRows('broker').find((b) => b.accountId === persona.accountId)
  const districts = useRows('geography').filter((g) => g.type === 'DISTRICT')
  const [picked, setPicked] = useState<string[]>(String(broker?.operatingDistricts || broker?.operatingDistrict || '').split(',').filter(Boolean))
  const [pins, setPins] = useState(String(broker?.pincodes ?? ''))
  const [errors, setErrors] = useState<string[]>([])
  const [saved, setSaved] = useState(false)
  if (!broker) return <Navigate to="/sell/broker-area" replace />
  return (
    <div className="max-w-2xl">
      <PageHeader backTo="/broker/work" backLabel={S.common.back} title={S.brokerWork.areaTitle} subtitle={S.brokerWork.areaBody} />
      <Card>
        <div className="grid gap-s4">
          <MultiSelectField id="ba-d" label={S.sell.district} value={picked} onChange={setPicked} options={districts.map((d) => d.id)} labels={Object.fromEntries(districts.map((d) => [d.id, String(d.name)]))} />
          <TextField id="ba-p" label={S.sell.pincodes} value={pins} onChange={setPins} />
          {errors.length ? <ErrorList title={S.common.fixErrors} errors={errors} /> : null}
          {saved ? <Alert tone="success">{S.brokerWork.saved}</Alert> : null}
          <Button onClick={() => {
            if (!picked.length) return setErrors([S.brokerWork.areaBody])
            const r = db.update('broker', broker.id, { operatingDistrict: picked[0], operatingDistricts: picked.join(','), pincodes: pins }, actor)
            setSaved(r.ok)
            setErrors(r.ok ? [] : [...r.errors, ...Object.values(r.fieldErrors)])
          }}>{S.common.save}</Button>
        </div>
      </Card>
    </div>
  )
}
