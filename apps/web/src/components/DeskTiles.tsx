import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useTiles } from '@shared/view/parts'
import Icon from './Icon'

export default function DeskTiles(p: BlockProps) {
  return (
    <ul className="grid gap-s3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {useTiles(p).map((x) => (
        <li key={x.id}>
          <Link to={x.to} className="flex h-full min-h-[76px] items-center gap-s3 rounded-lg border border-border/60 bg-surface-raised p-s4 shadow-card hover:bg-muted">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-primary-soft text-primary-strong"><Icon name={x.icon} /></span>
            <span className="min-w-0 flex-1"><span className="block font-bold text-content">{x.label}</span><span className="block text-sm text-content-subtle">{x.text}</span></span>
            {x.count ? <span aria-label={t('{n} waiting', { n: x.count })} className="rounded-pill bg-accent px-s2 py-0.5 text-sm font-bold text-ink">{x.count}</span> : null}
          </Link>
        </li>
      ))}
    </ul>
  )
}
