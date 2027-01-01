import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { usePlotMap } from '@shared/view/land'
import Button from './Button'

export default function PlotMap(p: BlockProps) {
  const m = usePlotMap(p)
  const [broken, setBroken] = useState(false)
  const { x, y, w, h } = m.box
  const k = m.unit
  const mark = { solid: 'border border-accent bg-accent/30 h-3 w-4', dashed: 'border border-dashed border-accent bg-accent/15 h-3 w-4', pin: 'rounded-pill bg-accent h-2.5 w-2.5' }
  return (
    <figure className="overflow-hidden rounded-lg border border-border bg-surface-raised">
      {m.title ? <h2 className="p-s4 font-display text-lg font-bold text-content">{m.title}</h2> : null}
      <svg viewBox={`${x} ${y} ${w} ${h}`} role="group" aria-label={m.words} className={`w-full bg-ink ${p.tall ? 'h-[60vh]' : 'h-72 sm:h-96'}`} preserveAspectRatio="xMidYMid slice">
        <image href={m.base} onError={() => setBroken(true)} x={x - w} y={y - h} width={w * 3} height={h * 3} preserveAspectRatio="xMidYMid slice" />
        <rect x={x - w} y={y - h} width={w * 3} height={h * 3} className="fill-overlay/30" />
        {m.names.map((d) => <text key={d.id} x={d.x} y={d.y - 4.5 * k} textAnchor="middle" fontSize={2.6 * k} className="fill-on-ink font-display font-bold">{d.name}</text>)}
        {m.pins.map((pin) => {
          const art = (
            <>
              {pin.polygon ? <polygon points={pin.polygon} strokeWidth={(pin.focus ? 0.8 : 0.5) * k} strokeDasharray={pin.dashed ? `${1.5 * k} ${k}` : undefined} className={`stroke-accent ${pin.focus ? 'fill-accent/35' : 'fill-accent/20'}`} /> : null}
              <circle cx={pin.x} cy={pin.y} r={4 * k} className="fill-overlay/0" />
              <circle cx={pin.x} cy={pin.y} r={(pin.focus ? 1.8 : 1.4) * k} strokeWidth={0.5 * k} className={pin.focus ? 'fill-accent stroke-on-ink' : 'fill-on-ink stroke-ink'} />
            </>
          )
          return pin.to ? <Link key={pin.id} to={pin.to} aria-label={pin.label} onClick={(e) => { e.preventDefault(); m.tap(pin) }}>{art}</Link> : <g key={pin.id}>{art}</g>
        })}
      </svg>
      <figcaption className="space-y-s2 p-s4 text-sm text-content">
        {broken ? <p role="alert" className="rounded-md bg-warning-soft p-s2">{t('The map picture could not load. The place is described here in words.')}</p> : null}
        <p className="font-bold">{m.words}</p>
        {m.label ? <p>{m.label}</p> : null}
        {m.warning ? <p className="rounded-md bg-warning-soft p-s2 text-content">{m.warning}</p> : null}
        <p className="flex flex-wrap gap-s4 text-xs text-content-subtle">{m.legend.map((l) => <span key={l.kind} className="flex items-center gap-s1"><span className={`inline-block ${mark[l.kind]}`} />{l.text}</span>)}</p>
        <p className="text-xs text-content-subtle">{m.note}</p>
        {m.more ? <Button tone="secondary" icon="map" label={t('Open the big map')} to={m.more} /> : null}
      </figcaption>
    </figure>
  )
}
