import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { useStats } from '@shared/view/records'

const LINE = { success: 'border-l-success', warning: 'border-l-warning', danger: 'border-l-danger', info: 'border-l-info', neutral: 'border-l-border' }
export default function StatCards(p: BlockProps) {
  const cards = useStats(p)
  return (
    <ul className="grid grid-cols-2 gap-s3 lg:grid-cols-4">
      {cards.map((c) => {
        const inside = <><span className="block font-display text-2xl font-extrabold text-content">{c.value}</span><span className="block text-sm text-content-subtle">{c.label}</span></>
        const look = `block h-full rounded-lg border border-l-4 border-border/60 bg-surface-raised p-s4 shadow-card ${LINE[c.tone]}`
        return <li key={c.label}>{c.to ? <Link to={c.to} className={`${look} hover:bg-muted`}>{inside}</Link> : <div className={look}>{inside}</div>}</li>
      })}
    </ul>
  )
}
