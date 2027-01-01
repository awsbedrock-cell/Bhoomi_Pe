import { t } from '@shared/lib/i18n'
import { useMatrix } from '@shared/view/parts'
import Badge from './Badge'
import Card from './Card'
import Icon from './Icon'

export default function AccessMatrix() {
  const m = useMatrix()
  return (
    <div className="space-y-s4">
      <Card title={t('Which team opens which desk')} flush>
        <div className="relative overflow-x-auto p-s4"><table className="text-left text-sm"><thead><tr><th scope="col" className="sticky left-0 bg-surface-raised pr-s4 font-bold text-content">{t('Desk')}</th>{m.roles.map((r) => <th key={r.key} scope="col" className="min-w-[6rem] px-s2 pb-s2 align-bottom font-bold text-content">{r.label}</th>)}</tr></thead><tbody className="divide-y divide-border">{m.rows.map((r) => <tr key={r.key}><th scope="row" className="sticky left-0 bg-surface-raised py-s2 pr-s4 font-medium text-content">{r.label}</th>{r.may.map((yes, i) => <td key={m.roles[i].key} className="px-s2">{yes ? <span className="text-success"><Icon name="check" /><span className="sr-only">{t('Yes')}</span></span> : <span className="text-content-subtle">–<span className="sr-only">{t('No')}</span></span>}</td>)}</tr>)}</tbody></table></div>
      </Card>
      <Card title={t('Sensitive rights')}><ul className="divide-y divide-border">{m.rights.map((r) => <li key={r.id} className="flex flex-wrap items-center gap-s2 py-s3"><span className="flex-1 font-medium text-content">{r.name}</span>{r.strong ? <Badge tone="warning" text={t('Sensitive')} /> : null}<span className="w-full text-sm text-content-subtle">{r.roles}</span></li>)}</ul></Card>
    </div>
  )
}
