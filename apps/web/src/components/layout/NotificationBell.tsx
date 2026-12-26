import { useState } from 'react'
import { Link } from 'react-router-dom'
import { db, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { dateTime } from '@shared/lib/format'
import { S } from '@shared/strings/en'

/** In-app notifications for the signed-in person (by account, seller, broker) or their team (by role). */
export function NotificationBell() {
  const { persona, actor } = useSession()
  const all = useRows('notification')
  const [open, setOpen] = useState(false)
  const mine = all.filter(
    (n) =>
      (persona.accountId && n.recipientAccountId === persona.accountId) ||
      (persona.sellerId && n.recipientSellerId === persona.sellerId) ||
      (persona.brokerId && n.recipientBrokerId === persona.brokerId) ||
      (n.recipientRole && n.recipientRole === persona.role),
  )
  const unread = mine.filter((n) => !n.read).length
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} className="relative rounded-pill px-s2 py-s1 text-on-ink/85 hover:bg-on-ink/10" aria-label={S.notifications.title} data-testid="notification-bell">
        <span aria-hidden="true">🔔</span>
        {unread ? <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-pill bg-accent px-1 text-[10px] font-bold text-on-accent">{unread}</span> : null}
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-50 mt-s2 w-80 overflow-hidden rounded-lg border border-border bg-surface-raised text-content shadow-pop">
          <div className="flex items-center justify-between border-b border-border px-s4 py-s3">
            <p className="font-display text-lg">{S.notifications.title}</p>
            {unread ? (
              <button type="button" className="text-xs text-primary hover:underline" onClick={() => mine.filter((n) => !n.read).forEach((n) => db.update('notification', n.id, { read: true }, actor))}>
                {S.notifications.markAll}
              </button>
            ) : null}
          </div>
          <ul className="max-h-96 divide-y divide-border overflow-y-auto">
            {mine.length === 0 ? <li className="px-s4 py-s6 text-sm text-content-subtle">{S.notifications.empty}</li> : null}
            {mine.slice(0, 20).map((n) => (
              <li key={n.id} className={n.read ? '' : 'bg-accent-soft/30'}>
                <Link
                  to={String(n.link || '/dashboard')}
                  onClick={() => {
                    if (!n.read) db.update('notification', n.id, { read: true }, actor)
                    setOpen(false)
                  }}
                  className="block px-s4 py-s3 hover:bg-muted"
                >
                  <p className="text-sm font-semibold">{String(n.title)}</p>
                  <p className="line-clamp-2 text-xs text-content-subtle">{String(n.body)}</p>
                  <p className="mt-1 text-[11px] text-content-subtle">{dateTime(n.createdAt)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
