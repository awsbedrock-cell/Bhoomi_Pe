import type { BlockProps } from '@shared/view/types'
import { useRequest } from '@shared/view/parts'
import Button from './Button'
import Card from './Card'

export default function RequestSheet(p: BlockProps) {
  const r = useRequest(p)
  if (!r.actions.steps.length && !r.none && !r.actions.message) return null
  return <Card title={r.title}>{r.none ? <p className="text-content-subtle">{r.none}</p> : <div className="space-y-s3">{r.text ? <p className="text-sm text-content-subtle">{r.text}</p> : null}<Button wide steps={r.actions} /></div>}</Card>
}
