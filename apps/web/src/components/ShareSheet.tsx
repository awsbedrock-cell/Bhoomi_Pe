import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useShare } from '@shared/view/parts'
import Button from './Button'
import Card from './Card'
import Field from './Field'

export default function ShareSheet(p: BlockProps) {
  const s = useShare(p)
  if (!s.card) return null
  return (
    <Card title={s.title}>
      <div className="space-y-s4">
        {s.form ? (
          <>
            <div className="flex gap-s3 rounded-md border border-border p-s3"><img src={s.card.photo} alt="" className="h-20 w-24 rounded-md object-cover" /><div className="min-w-0"><p className="font-bold text-content">{s.card.title}</p><p className="text-sm text-content-subtle">{s.card.place}</p><p className="font-bold text-content">{s.card.price}</p></div></div>
            <form noValidate className="space-y-s4" onSubmit={(e) => { e.preventDefault(); s.form?.submit() }}><Field form={s.form} /><Button wide label={t('Share')} onPress={s.form.submit} name="submit" />{s.form.message ? <p role="status" className="text-sm font-bold text-success">{s.form.message}</p> : null}</form>
          </>
        ) : <div className="flex flex-wrap gap-s3"><Button tone="secondary" label="WhatsApp" onPress={s.whatsapp} /><Button tone="secondary" label={t('Copy the link')} onPress={s.copy} /></div>}
        {s.message ? <p role="status" className="break-words text-sm text-content">{s.message}</p> : null}
        <p className="text-sm text-content-subtle">{s.note}</p>
      </div>
    </Card>
  )
}
