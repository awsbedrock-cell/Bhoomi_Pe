import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { persist } from '@shared/lib/persist'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useSession } from '@shared/store/session'
import { requestFieldAgentAccess } from '@shared/store/workflows'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { ErrorList } from '../../components/ui/Alert'
import { AGENT_DRAFT_KEY, AGENT_REQUEST_KEY, type AgentDraft } from './JoinWho'

/** Field agent link, step 2: company, operating area and ID proof → request goes to an Admin. */
export default function JoinWork() {
  const { actor } = useSession()
  const navigate = useNavigate()
  const draft = persist.get<AgentDraft>(AGENT_DRAFT_KEY, { name: '', mobile: '', verified: false })
  const [company, setCompany] = useState('')
  const [area, setArea] = useState('')
  const [idProof, setIdProof] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  if (!draft.verified) return <Navigate to="/field-agent/join" replace />
  return (
    <OnboardingFrame
      step={2}
      total={2}
      backTo="/field-agent/join"
      title={S.fieldAgent.workTitle}
      body={fill(S.fieldAgent.workBody, { brand: brand.name })}
      footer={
        <Button
          className="w-full"
          onClick={() => {
            const r = requestFieldAgentAccess({ name: draft.name, mobile: draft.mobile, company, area, idProof }, actor)
            if (!r.ok) return setErrors([...r.errors, ...Object.values(r.fieldErrors)])
            persist.set(AGENT_REQUEST_KEY, r.record.id)
            persist.remove(AGENT_DRAFT_KEY)
            navigate('/field-agent/waiting')
          }}
          data-testid="agent-submit"
        >
          {S.fieldAgent.submit}
        </Button>
      }
    >
      <TextField id="ag-company" label={S.field.company} value={company} onChange={setCompany} required />
      <TextField id="ag-area" label={S.field.area} value={area} onChange={setArea} required />
      <TextField id="ag-id" label={S.field.idProof} hint={S.field.idProofHint} value={idProof} onChange={setIdProof} required />
      {errors.length ? <ErrorList title={S.common.fixErrors} errors={errors} /> : null}
    </OnboardingFrame>
  )
}
