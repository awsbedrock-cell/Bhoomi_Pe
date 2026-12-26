import { imagery } from '@shared/config/imagery'
import { clickPercent } from '../../lib/dom'
import { S } from '@shared/strings/en'

/** Drop a map pin by clicking on the map (Land Listing Submission FR-003). */
export function PinPicker({ x, y, onPick }: { x: number | null; y: number | null; onPick: (x: number, y: number) => void }) {
  return (
    <div>
      <p className="mb-s2 text-sm font-medium text-content">{S.seller.pinTitle}</p>
      <div
        role="button"
        tabIndex={0}
        aria-label={S.seller.pinTitle}
        onClick={(e) => {
          const p = clickPercent(e)
          onPick(p.x, p.y)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onPick(50, 50)
        }}
        className="relative aspect-[16/9] cursor-crosshair overflow-hidden rounded-lg border border-border bg-ink"
        data-testid="pin-picker"
      >
        <img src={imagery.mapBase} alt="" className="h-full w-full object-cover opacity-90" />
        {x != null && y != null ? (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
            <line x1={x} y1={y} x2={x} y2={Math.max(0, y - 6)} className="stroke-on-ink" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
            <ellipse cx={x} cy={Math.max(0, y - 6)} rx="1.4" ry="2.4" className="fill-accent stroke-on-ink" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <ellipse cx={x} cy={y} rx="0.8" ry="1.2" className="fill-on-ink" />
          </svg>
        ) : null}
      </div>
      <p className="mt-s1 text-xs text-content-subtle">{x != null ? S.seller.pinDone : S.seller.pinHint}</p>
    </div>
  )
}
