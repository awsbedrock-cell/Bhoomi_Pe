import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { date, fill, humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { db, useRecord, useRows } from '../../store/store'
import { useSession } from '../../store/session'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { refTitle } from '../../components/entity/labels'

/** The customer sees exactly what would be shared, with whom and until when, before a hand-off (Closed Partner Panel PD-004). */
export default function Consent() {
  const { referralId = '' } = useParams()
  const { actor } = useSession()
  const referral = useRecord('partnerReferral', referralId)
  const profile = useRows('documentSharingRule').find((p) => p.referralType === referral?.needCode || p.status === 'APPROVED')
  const [done, setDone] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  if (!referral) return <OnboardingFrame title={S.common.notFound} />
  const fields = (() => { try { return JSON.parse(String(profile?.allowedFields || '[]')) as string[] } catch { return [] } })()
  const shared = fields.length ? fields : ['name', 'mobile', 'district', 'need']
  const until = new Date(Date.now() + 30 * 86_400_000).toISOString()
  const answer = (yes: boolean) => {
    const c = db.create('referralConsent', { referralId: referral.id, customerUserId: String(referral.customerUserId), partnerId: String(referral.partnerId), referralType: String(referral.needCode || 'GENERAL'), shareProfileId: String(profile?.id ?? 'none'), fieldsShared: shared, payloadHash: shared.join('|'), consentTextVersion: 'v1', language: 'EN', decision: yes ? 'GRANTED' : 'DECLINED', method: 'IN_APP', sessionId: 'web', decidedAt: new Date().toISOString(), expiresAt: until, withdrawnAt: '', withdrawnBy: '' }, actor)
    if (!c.ok) return setErrors([...c.errors, ...Object.values(c.fieldErrors)])
    if (yes && referral.status === 'CONSENT_REQUESTED') db.transition('partnerReferral', referral.id, 'consent_granted', {}, actor)
    setDone(true)
  }
  return (
    <OnboardingFrame title={S.ops.consentTitle} body={fill(S.ops.consentBody, { partner: referral.partnerId ? refTitle('partner', String(referral.partnerId)) : S.ops.consentAPartner })}
      footer={done ? <Alert tone="success">{S.ops.consentDone}</Alert> : <><Button className="w-full" onClick={() => answer(true)}>{S.ops.consentYes}</Button><Button variant="ghost" className="w-full" onClick={() => answer(false)}>{S.ops.consentNo}</Button></>}>
      <Card>
        <p className="font-bold text-content">{S.ops.consentShared}</p>
        <ul className="mt-s2 list-disc pl-s6 text-sm text-content-subtle">{shared.map((f) => <li key={f}>{humanize(f)}</li>)}</ul>
        <p className="mt-s4 font-bold text-content">{S.ops.consentUntil}</p>
        <p className="text-sm text-content-subtle">{date(until)}</p>
      </Card>
      {errors.length ? <ErrorList title={S.common.fixErrors} errors={errors} /> : null}
    </OnboardingFrame>
  )
}
