import type { Option } from '@shared/view/types'
import Icon from './Icon'

type Props = { options?: Option[]; value?: string | string[]; onPick?: (v: string | string[]) => void; many?: boolean; label?: string; big?: boolean }
/** Choices to tap: one (`big` = a full card each), or several. */
export default function ChoiceList({ options = [], value = '', onPick, many = false, label, big = false }: Props) {
  const on = (v: string) => (Array.isArray(value) ? value.includes(v) : value === v)
  const pick = (v: string) => onPick?.(many && Array.isArray(value) ? (value.includes(v) ? value.filter((x) => x !== v) : [...value, v]) : v)
  return (
    <div role={many ? 'group' : 'radiogroup'} aria-label={label} className={big ? 'grid gap-s3' : 'flex flex-wrap gap-s2'}>
      {options.map((o) => (
        <button key={o.value} type="button" role={many ? 'checkbox' : 'radio'} aria-checked={on(o.value)} data-value={o.value} onClick={() => pick(o.value)}
          className={`flex min-h-[44px] items-center gap-s3 border-2 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${big ? 'w-full rounded-lg bg-surface-raised p-s4 shadow-card' : 'rounded-pill px-s4 py-s2 text-sm'} ${on(o.value) ? 'border-primary bg-primary-soft' : 'border-border bg-surface-raised hover:border-primary/50'}`}>
          {o.icon ? <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-primary-soft text-primary-strong"><Icon name={o.icon} /></span> : null}
          <span className="min-w-0 flex-1">
            <span className={`block font-bold text-content ${big ? 'text-lg' : ''}`}>{o.label}</span>
            {o.text ? <span className="block text-sm text-content-subtle">{o.text}</span> : null}
          </span>
          {on(o.value) ? <Icon name="check" className="h-5 w-5 text-primary" /> : big ? <Icon name="forward" className="h-5 w-5 text-content-subtle" /> : null}
        </button>
      ))}
    </div>
  )
}
