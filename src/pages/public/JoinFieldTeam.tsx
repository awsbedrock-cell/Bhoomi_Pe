import { useState } from 'react'
import { brand } from '../../config/brand'
import { useSession } from '../../store/session'
import { requestFieldAgentAccess } from '../../store/workflows'
import { fill } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'

/** Public request link for external field agents; an admin approves before any access (User Onboarding FR-008, PD-014). */
export default function JoinFieldTeam() {
  const { actor } = useSession()
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [company, setCompany] = useState('')
  const [area, setArea] = useState('')
  const [idProof, setIdProof] = useState('')
  const [done, setDone] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={S.field.joinTitle} subtitle={fill(S.field.joinSubtitle, { brand: brand.name })} />
      {done ? (
        <Alert tone="success" title={S.field.joinDoneTitle}>
          {S.field.joinDone}
        </Alert>
      ) : (
        <Card>
          <form
            className="grid gap-s4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              const res = requestFieldAgentAccess({ name, mobile, company, area, idProof }, actor)
              if (res.ok) setDone(true)
              else setErrors([...res.errors, ...Object.values(res.fieldErrors)])
            }}
          >
            <TextField id="jf-name" label={S.field.personName} value={name} onChange={setName} required />
            <TextField id="jf-mobile" label={S.field.personMobile} value={mobile} onChange={setMobile} inputMode="tel" required />
            <TextField id="jf-company" label={S.field.company} value={company} onChange={setCompany} required />
            <TextField id="jf-area" label={S.field.area} value={area} onChange={setArea} required />
            <TextField id="jf-id" label={S.field.idProof} value={idProof} onChange={setIdProof} hint={S.field.idProofHint} required />
            <ErrorList title={S.common.errorsTitle} errors={errors} />
            <Button type="submit">{S.field.joinSubmit}</Button>
          </form>
        </Card>
      )}
    </div>
  )
}
