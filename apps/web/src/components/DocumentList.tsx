import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useDocuments } from '@shared/view/land'
import Badge from './Badge'
import Button from './Button'
import Card from './Card'
import ChoiceList from './ChoiceList'
import Field from './Field'
import Icon from './Icon'

export default function DocumentList(p: BlockProps) {
  const v = useDocuments(p)
  if (v.hidden) return null
  if (v.mode === 'pick') return <div className="space-y-s3"><p className="text-sm text-content-subtle">{v.text}</p><ChoiceList many options={v.types} value={v.have} label={v.title} onPick={(x) => { const now = x as string[]; const changed = [...v.have, ...now].find((k) => v.have.includes(k) !== now.includes(k)); if (changed) v.toggleType(changed) }} /></div>
  return (
    <Card title={v.title}>
      <p className="mb-s3 text-sm text-content-subtle">{v.text}</p>
      {v.papers.length ? (
        <ul className="divide-y divide-border">
          {v.papers.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-s3 py-s3">
              <Icon name="doc" className="h-5 w-5 text-content-subtle" />
              <span className="min-w-0 flex-1"><span className="block font-bold text-content">{d.name}</span>{v.mode === 'own' ? <span className="block text-sm text-content-subtle">{d.listing}</span> : null}{d.note ? <span className="block text-sm text-content-subtle">{d.note}</span> : null}</span>
              <Badge text={d.state} tone={d.tone} />
              {v.mode === 'ask' && d.canAsk ? <button type="button" role="radio" aria-checked={v.picked === d.id} onClick={() => v.pick(d.id)} className={`min-h-[44px] rounded-pill border-2 px-s4 text-sm font-bold ${v.picked === d.id ? 'border-primary bg-primary-soft text-primary-strong' : 'border-border text-content'}`}>{t(v.picked === d.id ? 'Chosen' : 'Choose')}</button> : null}
              {v.mode !== 'own' && d.canNotify ? <button type="button" onClick={() => v.notify(d)} className="min-h-[44px] text-sm font-bold text-primary-strong underline">{t('Tell me when it is ready')}</button> : null}
            </li>
          ))}
        </ul>
      ) : <p className="text-content-subtle">{v.empty}</p>}
      {v.message ? <p role="status" className="mt-s3 rounded-md bg-info-soft p-s3 text-sm text-content">{v.message}</p> : null}
      {v.locked ? <div className="mt-s4 space-y-s3 rounded-md bg-warning-soft p-s3"><p className="text-sm text-content">{v.locked}</p><Button tone="secondary" label={t('Go to the Aadhaar check')} to="/seller/id-check" /></div> : null}
      {v.upload ? <form noValidate className="mt-s4 space-y-s4 border-t border-border pt-s4" onSubmit={(e) => { e.preventDefault(); v.upload?.submit() }}><h3 className="font-bold text-content">{t('Add a paper')}</h3><Field form={v.upload} /><Button label={t('Add this paper')} onPress={v.upload.submit} name="submit" />{v.upload.message ? <p role="status" className="text-sm font-bold text-success">{v.upload.message}</p> : null}</form> : null}
      {v.mode === 'read' && v.papers.some((d) => d.canAsk) ? <div className="mt-s4"><Button tone="secondary" label={t('Ask for a full paper')} onPress={v.order} /></div> : null}
    </Card>
  )
}
