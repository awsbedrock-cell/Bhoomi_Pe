import { Link } from 'react-router-dom'
import { ACCESS } from '@shared/config/access'
import { DESK_TILES, type DeskTile } from '@shared/config/staffDesk'
import { db } from '@shared/store/store'
import { S } from '@shared/strings/en'
import { Icon } from '../ui/Icon'

function count(t: DeskTile): number | null {
  if (!t.count) return null
  const c = t.count
  return db.all(c.entity).filter((r) => (c.notEmpty ? Boolean(r[c.field]) : (c.in ?? []).includes(r[c.field]))).length
}

/** Prototype "Admin home" tiles: each opens a tool the role may use, with its open-work count. */
export function DeskTiles({ role, only }: { role: string; only?: readonly string[] }) {
  const tiles = DESK_TILES.filter((t) => (ACCESS[t.access] as readonly string[]).includes(role) && (!only || only.includes(t.id)))
  return (
    <div className="grid grid-cols-2 gap-s3 sm:grid-cols-3 lg:grid-cols-4" data-testid="desk-tiles">
      {tiles.map((t) => {
        const n = count(t)
        return (
          <Link key={t.id} to={t.to} className="rounded-lg border border-border bg-surface-raised p-s4 shadow-card transition-transform hover:-translate-y-0.5" data-testid={`tile-${t.id}`}>
            <span className="flex h-9 w-9 items-center justify-center rounded-pill bg-primary-soft text-primary">
              <Icon name={t.icon} />
            </span>
            <span className="mt-s3 block font-bold text-content">{S.desk[t.id as keyof typeof S.desk]}</span>
            {n != null ? <span className="text-2xl font-extrabold text-content">{n}</span> : null}
          </Link>
        )
      })}
    </div>
  )
}
