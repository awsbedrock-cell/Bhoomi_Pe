import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { useDetail } from '@shared/view/records'
import Badge from './Badge'
import Card from './Card'

export default function RecordDetail(p: BlockProps) {
  const d = useDetail(p)
  return (
    <Card title={d.title}>
      {d.records.length ? (
        <ul className="divide-y divide-border">
          {d.records.map((r) => (
            <li key={r.id} className="space-y-s2 py-s3 first:pt-0 last:pb-0">
              {d.single ? null : <div className="flex flex-wrap items-center gap-s2">{r.to ? <Link to={r.to} className="font-bold text-primary-strong underline">{r.title}</Link> : <p className="font-bold text-content">{r.title}</p>}{r.status ? <Badge {...r.status} /> : null}</div>}
              <dl className={`grid gap-x-s6 gap-y-s3 ${d.single ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>{r.cells.map((c) => <div key={c.key} className="min-w-0"><dt className="text-sm text-content-subtle">{c.label}</dt><dd className="text-content [overflow-wrap:anywhere]">{c.picture ? <img src={c.picture} alt={c.label} className="max-h-48 rounded-md" /> : c.to ? <Link to={c.to} className="font-medium text-primary-strong underline">{c.value}</Link> : c.value}</dd></div>)}</dl>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-content-subtle">{d.empty}</p>}
    </Card>
  )
}
