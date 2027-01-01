import type { BlockProps } from '@shared/view/types'
import { usePrice } from '@shared/view/parts'
import Button from './Button'
import Card from './Card'

export default function PriceBox(p: BlockProps) {
  const b = usePrice(p)
  if (b.hidden) return null
  const look = b.tone === 'danger' ? 'bg-danger-soft' : b.tone === 'warning' ? 'bg-warning-soft' : 'bg-info-soft'
  return (
    <Card title={b.title}>
      <div className="space-y-s3">
        <p><span className="font-display text-3xl font-extrabold text-content">{b.price}</span> <span className="text-sm text-content-subtle">{b.sample}</span></p>
        <p className="text-content">{b.includes}</p>
        <p className="text-sm text-content-subtle">{b.refund}</p>
        {b.message ? <p role="status" className={`rounded-md p-s3 font-medium text-content ${look}`}>{b.message}</p> : null}
        {b.needPick ? <p className="text-sm font-bold text-content">{b.needPick}</p> : <Button wide steps={b.actions} />}
        {b.tries.length ? <ul className="border-t border-border pt-s3 text-sm text-content-subtle">{b.tries.map((x) => <li key={x.id}>{x.text}</li>)}</ul> : null}
      </div>
    </Card>
  )
}
