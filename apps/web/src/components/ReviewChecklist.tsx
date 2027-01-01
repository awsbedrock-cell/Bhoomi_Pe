import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useChecklist } from '@shared/view/parts'
import Card from './Card'
import Icon from './Icon'

const LOOK = { ok: 'text-success', warn: 'text-warning', bad: 'text-danger' }
export default function ReviewChecklist(p: BlockProps) {
  const c = useChecklist(p)
  return (
    <Card title={c.title}>
      <p role="status" className={`mb-s3 rounded-md p-s3 font-medium text-content ${c.blocked.length ? 'bg-danger-soft' : 'bg-success-soft'}`}>{c.blocked.length ? t('It cannot go live yet: {what}', { what: c.blocked.join(', ') }) : t('Nothing blocks this listing.')}</p>
      <ul className="grid gap-s3 sm:grid-cols-2">{c.checks.map((x) => <li key={x.key} className="flex items-start gap-s2"><Icon name={x.state === 'ok' ? 'check' : x.state === 'bad' ? 'close' : 'shield'} className={`mt-0.5 h-5 w-5 ${LOOK[x.state]}`} /><span className="min-w-0"><span className="block font-bold text-content">{x.label}</span>{x.to ? <Link to={x.to} className="block text-sm text-primary-strong underline">{x.text}</Link> : <span className="block break-words text-sm text-content-subtle">{x.text}</span>}</span></li>)}</ul>
      {c.before.length ? <div className="mt-s4 border-t border-border pt-s3"><p className="font-bold text-content">{t('Changed since buyers last saw it')}</p><ul className="text-sm text-content">{c.before.map((b) => <li key={b}>{b}</li>)}</ul></div> : null}
    </Card>
  )
}
