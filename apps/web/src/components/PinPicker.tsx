import type { BlockProps } from '@shared/view/types'
import { usePin } from '@shared/view/land'
import { clickPercent } from '../lib/dom'
import Icon from './Icon'

export default function PinPicker(p: BlockProps) {
  const v = usePin(p)
  if (v.hidden) return null
  const at = v.at ?? { x: 50, y: 50 }
  const KEYS: Record<string, [number, number]> = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2], Enter: [0, 0], ' ': [0, 0] }
  return (
    <div className="space-y-s2">
      <p className="font-bold text-content">{v.title}</p>
      <div role="button" tabIndex={0} aria-label={`${v.title}. ${v.hint}`} data-pin="map" onClick={(e) => { const q = clickPercent(e); v.pick(q.x, q.y) }} onKeyDown={(e) => { const d = KEYS[e.key]; if (d) { e.preventDefault(); v.pick(Math.min(100, Math.max(0, at.x + d[0])), Math.min(100, Math.max(0, at.y + d[1]))) } }}
        className="relative aspect-[4/3] cursor-crosshair overflow-hidden rounded-lg border border-border bg-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:aspect-[16/9]">
        <img src={v.base} alt="" className="h-full w-full object-cover opacity-90" />
        {v.at ? <span className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-pill bg-accent p-s1 text-ink shadow-pop" style={{ left: `${v.at.x}%`, top: `${v.at.y}%` }}><Icon name="pin" className="h-6 w-6" /></span> : null}
      </div>
      <p role="status" className="text-sm text-content-subtle">{v.message || v.hint}</p>
    </div>
  )
}
