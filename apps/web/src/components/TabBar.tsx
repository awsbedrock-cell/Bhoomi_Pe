import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useTabs } from '@shared/view/records'

export default function TabBar(p: BlockProps) {
  const tabs = useTabs(p)
  if (tabs.length < 2) return null
  return (
    <nav aria-label={t('Pages of this desk')} className="-mx-s4 overflow-x-auto px-s4">
      <ul className="flex gap-s2 pb-s1">{tabs.map((x) => <li key={x.to}><Link to={x.to} aria-current={x.on ? 'page' : undefined} className={`flex min-h-[44px] items-center gap-s2 whitespace-nowrap rounded-pill px-s4 text-sm font-bold ${x.on ? 'bg-primary text-on-primary' : 'bg-surface-raised text-content hover:bg-muted'}`}>{x.label}{x.count ? <span className={`rounded-pill px-s2 text-xs ${x.on ? 'bg-on-primary text-primary' : 'bg-accent-soft text-accent-ink'}`}>{x.count}</span> : null}</Link></li>)}</ul>
    </nav>
  )
}
