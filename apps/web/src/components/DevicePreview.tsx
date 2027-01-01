import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { useDevices } from '@shared/view/parts'
import Badge from './Badge'
import Card from './Card'

export default function DevicePreview(p: BlockProps) {
  const d = useDevices(p)
  return (
    <Card title={d.title}>
      <div className="flex flex-col items-start gap-s6 lg:flex-row">
        <figure className="w-64 shrink-0"><div className="space-y-s2 rounded-lg border-8 border-ink bg-surface p-s3">{d.rows.map((r) => <div key={r.id} className="rounded-md bg-surface-raised p-s3 shadow-card"><Link to={r.to} className="text-sm font-bold text-primary-strong underline">{r.title}</Link><p className="text-xs text-content-subtle">{r.when}</p>{r.status ? <Badge {...r.status} /> : null}</div>)}</div><figcaption className="mt-s2 text-center text-sm font-bold text-content">{d.phone}</figcaption></figure>
        <figure className="w-full min-w-0 flex-1"><div className="relative overflow-x-auto rounded-lg border-8 border-ink bg-surface-raised p-s3"><table className="w-full text-left text-sm"><thead><tr>{d.heads.map((h) => <th key={h} scope="col" className="p-s2 text-content-subtle">{h}</th>)}</tr></thead><tbody>{d.rows.map((r) => <tr key={r.id} className="border-t border-border"><td className="p-s2"><Link to={r.to} className="font-bold text-primary-strong underline">{r.title}</Link></td><td className="p-s2 text-content">{r.when}</td><td className="p-s2">{r.status ? <Badge {...r.status} /> : null}</td></tr>)}</tbody></table></div><figcaption className="mt-s2 text-center text-sm font-bold text-content">{d.desktop}</figcaption></figure>
      </div>
    </Card>
  )
}
