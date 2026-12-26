import { Navigate } from 'react-router-dom'
import { persist } from '@shared/lib/persist'
import { S } from '@shared/strings/en'
import { useRecord } from '@shared/store/store'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { ButtonLink } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Alert'
import { AGENT_REQUEST_KEY } from './JoinWho'

const ROUTE: Record<string, string> = { PENDING_APPROVAL: '/field-agent/waiting', ACTIVE: '/field-agent/approved', REJECTED: '/field-agent/rejected' }

/** Field agent request status: waiting (no access until an Admin approves), approved, or rejected. */
export default function AgentStatus({ status }: { status: 'PENDING_APPROVAL' | 'ACTIVE' | 'REJECTED' }) {
  const id = persist.get<string>(AGENT_REQUEST_KEY, '')
  const req = useRecord('employee', id)
  if (!req) return <OnboardingFrame title={S.fieldAgent.waitingTitle}><Alert tone="warning">{S.fieldAgent.noRequest}</Alert><ButtonLink to="/field-agent/join" variant="secondary">{S.nav.joinField}</ButtonLink></OnboardingFrame>
  const actual = String(req.status)
  if (ROUTE[actual] && actual !== status) return <Navigate to={ROUTE[actual]} replace />
  if (status === 'ACTIVE') return <OnboardingFrame title={S.fieldAgent.approvedTitle} body={S.fieldAgent.approvedBody} footer={<ButtonLink to="/field/tasks" className="w-full">{S.fieldAgent.approvedAction}</ButtonLink>} />
  if (status === 'REJECTED') return <OnboardingFrame title={S.fieldAgent.rejectedTitle} body={S.fieldAgent.rejectedBody} />
  return <OnboardingFrame title={S.fieldAgent.waitingTitle} body={S.fieldAgent.waitingBody} />
}
