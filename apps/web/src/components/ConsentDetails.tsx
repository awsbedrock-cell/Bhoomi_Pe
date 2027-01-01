import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useConsent } from '@shared/view/parts'
import Button from './Button'
import Card from './Card'

export default function ConsentDetails(p: BlockProps) {
  const c = useConsent(p)
  if (c.hidden) return null
  const on = (part: string) => !c.part || c.part === part
  return (
    <Card title={on('what') ? c.title : ''}>
      <div className="space-y-s4">
        {on('what') ? <dl className="space-y-s2">{c.fields.map((f) => <div key={f.label} className="flex justify-between gap-s3 border-b border-border pb-s2"><dt className="text-content-subtle">{f.label}</dt><dd className="text-right font-bold text-content">{f.value}</dd></div>)}</dl> : null}
        {on('who') ? <><p className="text-content"><b>{t('With')}:</b> {c.to}</p>{c.why ? <p className="text-content"><b>{t('Why')}:</b> {c.why}</p> : null}<p className="text-content"><b>{t('Until')}:</b> {c.until}</p></> : null}
        {on('answer') ? <>{c.state ? <p role="status" className="rounded-md bg-info-soft p-s3 font-medium text-content">{c.state}</p> : null}
        <Button wide steps={c.actions} />
        <p className="text-sm text-content-subtle">{c.note}</p></> : null}
      </div>
    </Card>
  )
}
