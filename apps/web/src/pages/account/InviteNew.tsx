import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { INVITE_CHANNELS, INVITE_JOURNEYS } from '@shared/data/invite'
import { humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useSession } from '@shared/store/session'
import { sendInvite } from '@shared/store/workflows'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { SelectField, TextField } from '../../components/ui/Field'
import { ErrorList } from '../../components/ui/Alert'

/** A helper (field agent or support) invites someone by SMS or WhatsApp; the helper is recorded permanently. */
export default function InviteNew() {
  const { actor } = useSession()
  const navigate = useNavigate()
  const [v, setV] = useState({ name: '', mobile: '', journey: 'SELLER', channel: 'WHATSAPP' })
  const [fe, setFe] = useState<Record<string, string>>({})
  const [errs, setErrs] = useState<string[]>([])
  return (
    <OnboardingFrame
      backTo="/staff"
      title={S.returning.helperTitle}
      body={S.returning.helperBody}
      footer={
        <Button
          className="w-full"
          onClick={() => {
            const r = sendInvite({ ...v, mobile: v.mobile.replace(/\D/g, '').slice(-10) }, actor)
            if (!r.ok) {
              setFe(r.fieldErrors)
              setErrs(r.errors)
              return
            }
            navigate(`/invite/${r.record.id}/sent`)
          }}
        >
          {S.returning.helperSend}
        </Button>
      }
    >
      <TextField id="inv-name" label={S.onboarding.nameLabel} value={v.name} onChange={(name) => setV({ ...v, name })} error={fe.name} required />
      <TextField id="inv-mobile" label={S.onboarding.phoneLabel} type="tel" inputMode="tel" value={v.mobile} onChange={(mobile) => setV({ ...v, mobile })} error={fe.mobile} required />
      <SelectField id="inv-journey" label={S.profile.journeysTitle} value={v.journey} onChange={(journey) => setV({ ...v, journey })} options={INVITE_JOURNEYS} labels={Object.fromEntries(INVITE_JOURNEYS.map((j) => [j, humanize(j)]))} allowEmpty={false} />
      <SelectField id="inv-channel" label={S.common.channel} value={v.channel} onChange={(channel) => setV({ ...v, channel })} options={INVITE_CHANNELS} labels={Object.fromEntries(INVITE_CHANNELS.map((c) => [c, humanize(c)]))} allowEmpty={false} />
      {errs.length ? <ErrorList title={S.common.fixErrors} errors={errs} /> : null}
    </OnboardingFrame>
  )
}
