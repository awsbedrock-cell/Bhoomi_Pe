import type { BlockProps } from '@shared/view/types'
import { useViewer } from '@shared/view/parts'
import Icon from './Icon'

export default function DocumentViewer(p: BlockProps) {
  const d = useViewer(p)
  if (!d.open) return <div className="flex flex-col items-center gap-s3 rounded-lg bg-muted p-s8 text-center"><Icon name="shield" className="h-8 w-8 text-content-subtle" /><p className="font-bold text-content">{d.why}</p></div>
  return (
    <section className="space-y-s3">
      {d.left ? <p className="text-sm font-bold text-content">{d.left}</p> : null}
      <div onContextMenu={(e) => e.preventDefault()} className="relative select-none overflow-hidden rounded-lg border border-border bg-surface-raised p-s6 print:hidden" data-testid="doc-viewer">
        <h2 className="font-display text-xl font-bold text-content">{d.title}</h2><p className="text-content-subtle">{d.land}</p><p className="mt-s2 text-sm text-content-subtle">{d.placeholder}</p>
        <div aria-hidden="true" className="mt-s4 space-y-s3">{Array.from({ length: 9 }, (_, i) => <div key={i} className={`h-4 rounded-sm bg-muted ${i % 3 === 2 ? 'w-2/3' : ''}`} />)}</div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex rotate-[-20deg] flex-col items-center justify-around text-center text-lg font-bold text-content/20"><span>{d.mark}</span><span>{d.mark}</span><span>{d.mark}</span></div>
      </div>
      <p className="text-sm text-content-subtle">{d.rule}</p>
    </section>
  )
}
