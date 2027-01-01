import { Link } from 'react-router-dom'
import { t } from '@shared/lib/i18n'
import { useTabsBar } from '@shared/view/menu'
import type { Ctx } from '@shared/view/types'
import Icon from './Icon'

/** The main tabs on a narrow screen. */
export default function BottomBar({ ctx }: { ctx: Ctx }) {
  const tabs = useTabsBar(ctx)
  return (
    <nav aria-label={t('Main sections')} className="border-t border-border bg-surface-raised pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-lg justify-around px-s1">
        {tabs.map((x) => (
          <li key={x.to} className="flex-1">
            <Link to={x.to} aria-current={x.on ? 'page' : undefined} className={`relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-xs font-bold ${x.on ? 'text-accent-ink' : 'text-content-subtle'}`}>
              <span className={`rounded-pill px-s4 py-0.5 ${x.on ? 'bg-accent-soft' : ''}`}><Icon name={x.icon} /></span>
              {x.label}
              {x.count ? <span className="absolute right-1/4 top-1 h-2.5 w-2.5 rounded-pill bg-danger" /> : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
