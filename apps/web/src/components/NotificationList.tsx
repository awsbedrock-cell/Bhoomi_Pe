import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useNotices } from '@shared/view/parts'
import Card from './Card'
import Icon from './Icon'

export default function NotificationList(p: BlockProps) {
  const n = useNotices(p)
  return (
    <Card title={n.title}>
      {n.readAll ? <button type="button" onClick={n.readAll} className="mb-s2 min-h-[44px] text-sm font-bold text-primary-strong underline">{t('Mark all as read')}</button> : null}
      {n.items.length ? <ul className="divide-y divide-border">{n.items.map((x) => <li key={x.id}><button type="button" disabled={x.read && !x.to} onClick={x.open} className="flex min-h-[56px] w-full items-start gap-s3 py-s3 text-left"><span className={`mt-s2 h-2.5 w-2.5 shrink-0 rounded-pill ${x.read ? 'bg-border' : 'bg-accent-strong'}`} /><span className="min-w-0 flex-1"><span className={`block text-content ${x.read ? '' : 'font-bold'}`}>{x.title}</span><span className="block text-sm text-content-subtle">{x.text}</span><span className="block text-xs text-content-subtle">{x.when}{x.read ? '' : ` · ${t('new')}`}</span></span>{x.to ? <Icon name="forward" className="mt-s1 h-5 w-5 text-content-subtle" /> : null}</button></li>)}</ul> : <p className="text-content-subtle">{n.empty}</p>}
    </Card>
  )
}
