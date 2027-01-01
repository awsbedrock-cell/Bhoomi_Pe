import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { useAi } from '@shared/view/parts'
import Badge from './Badge'
import Card from './Card'
import Modal from './Modal'

export default function AiSuggestions(p: BlockProps) {
  const a = useAi(p)
  return (
    <Card title={a.title}>
      <p className="mb-s3 text-sm text-content-subtle">{a.rule}</p>
      {a.actions.message ? <p role="status" className="mb-s3 rounded-md bg-success-soft p-s3 text-sm text-success">{a.actions.message}</p> : null}
      {a.items.length ? <ul className="divide-y divide-border">{a.items.map((i) => <li key={i.id} className="space-y-s2 py-s3"><div className="flex flex-wrap items-center gap-s2"><p className="font-bold text-content">{i.kind}</p>{i.state ? <Badge {...i.state} /> : null}</div><p className="text-content">{i.text}</p><p className="text-sm text-content-subtle">{[i.label, i.sources, ...i.evidence].join(' · ')}</p>{i.to ? <Link to={i.to} className="text-sm font-bold text-primary-strong underline">{i.land}</Link> : null}{i.answer ? <p className="text-sm font-bold text-content">{i.answer}</p> : null}<div className="flex flex-wrap gap-s2">{i.steps.map((s) => <button key={s.key} type="button" data-step={s.key} onClick={() => a.actions.start(s)} className="min-h-[44px] rounded-pill border border-primary px-s4 text-sm font-bold text-primary-strong">{s.label}</button>)}</div></li>)}</ul> : <p className="text-content-subtle">{a.empty}</p>}
      <Modal steps={a.actions} />
    </Card>
  )
}
