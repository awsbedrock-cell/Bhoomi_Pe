import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useOtpCheck } from '@shared/view/parts'
import Button from './Button'
import Field from './Field'

export default function OtpCheck(p: BlockProps) {
  const o = useOtpCheck(p)
  if (o.missing) return <div className="space-y-s4"><p className="text-content">{o.missing.text}</p><Button wide label={t('Enter my number')} onPress={o.missing.go} /></div>
  if (o.hidden) return null
  return (
    <section className="space-y-s4" aria-label={o.title}>
      <div><h2 className="font-display text-xl font-bold text-content">{o.title}</h2><p className="text-content-subtle">{o.to}</p></div>
      {o.sent ? (
        <form noValidate className="space-y-s4" onSubmit={(e) => { e.preventDefault(); o.check() }}>
          <Field field={{ key: 'code', label: t('6-digit code'), input: 'code', required: true, max: 6 }} value={o.code} error={o.error} onChange={(v) => o.setCode(String(v))} />
          <Button wide label={t('Check the code')} onPress={o.check} disabled={Boolean(o.locked)} name="check-code" />
        </form>
      ) : o.error ? <p role="alert" className="rounded-md bg-danger-soft p-s3 text-danger">{o.error}</p> : null}
      {o.locked ? <p role="alert" className="rounded-md bg-warning-soft p-s3 font-medium text-warning">{o.locked}</p> : null}
      {o.notice ? <p role="status" className="rounded-md bg-success-soft p-s3 text-sm text-success">{o.notice}</p> : null}
      {o.left ? <p className="text-sm text-content-subtle">{o.left}</p> : null}
      <div className="flex flex-wrap gap-s2">
        {o.canSend ? <Button tone={o.sent ? 'ghost' : 'primary'} label={o.sendLabel} onPress={() => o.send('SMS')} name="send-code" /> : null}
        {o.canCall && o.sent ? <Button tone="ghost" icon="phone" label={t('Call me with the code')} onPress={() => o.send('CALL')} /> : null}
        {o.change ? <Button tone="ghost" label={t('Change the number')} onPress={o.change} /> : null}
      </div>
      <p className="text-sm text-content-subtle">{o.demo}</p>
    </section>
  )
}
