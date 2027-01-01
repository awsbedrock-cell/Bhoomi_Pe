import type { BlockProps } from '@shared/view/types'
import { useAgreedPrice } from '@shared/view/parts'
import Button from './Button'
import Card from './Card'

export default function AgreedPrice(p: BlockProps) {
  const a = useAgreedPrice(p)
  if (a.hidden) return null
  return <Card title={a.title}><div className="space-y-s3"><p className="font-display text-2xl font-extrabold text-content">{a.price}</p>{a.note ? <p className="text-sm text-content-subtle">{a.note}</p> : null}{a.disputed ? <p role="status" className="rounded-md bg-warning-soft p-s3 text-content">{a.disputed}</p> : null}<Button steps={a.actions} /></div></Card>
}
