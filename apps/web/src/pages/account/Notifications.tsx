import { Link } from 'react-router-dom'
import { dateTime } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { db, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'

/** The seller (and everyone) is told on every status change (Listing Status FR-005). */
export default function Notifications() {
  const { persona, actor } = useSession()
  const mine = useRows('notification').filter((n) => (persona.accountId && n.recipientAccountId === persona.accountId) || (persona.sellerId && n.recipientSellerId === persona.sellerId) || (persona.brokerId && n.recipientBrokerId === persona.brokerId) || n.recipientRole === persona.role)
  return (
    <div className="max-w-2xl">
      <PageHeader title={S.notifications.title} actions={mine.some((n) => !n.read) ? <Button variant="secondary" size="sm" onClick={() => mine.forEach((n) => !n.read && db.update('notification', n.id, { read: true }, actor))}>{S.notifications.markAll}</Button> : undefined} />
      {mine.length ? (
        <Card padded={false} className="divide-y divide-border">
          {mine.map((n) => (
            <div key={n.id} className={`p-s4 ${n.read ? '' : 'bg-primary-soft/50'}`}>
              <p className="font-bold text-content">{String(n.title)}</p>
              <p className="text-sm text-content-subtle">{String(n.body)}</p>
              <div className="mt-s1 flex items-center gap-s3 text-xs text-content-subtle">
                <span>{dateTime(n.createdAt)}</span>
                {n.link ? <Link to={String(n.link)} className="font-bold text-primary hover:underline" onClick={() => db.update('notification', n.id, { read: true }, actor)}>{S.common.open}</Link> : null}
              </div>
            </div>
          ))}
        </Card>
      ) : (
        <EmptyState title={S.notifications.empty} />
      )}
    </div>
  )
}
