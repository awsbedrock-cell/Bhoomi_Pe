import { Link } from 'react-router-dom'
import type { IconName } from '@shared/config/icons'
import type { StepsView } from '@shared/view/actions'
import Icon from './Icon'
import Modal from './Modal'

export type ButtonTone = 'primary' | 'secondary' | 'danger' | 'ghost'
const BASE = 'inline-flex min-h-[44px] items-center justify-center gap-s2 rounded-pill px-s6 py-s2 text-center text-base font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
const TONES: Record<ButtonTone, string> = {
  primary: 'bg-gradient-to-r from-accent to-accent-strong text-ink shadow-cta hover:brightness-105',
  secondary: 'border-2 border-primary bg-surface-raised text-primary-strong hover:bg-primary-soft',
  danger: 'border-2 border-danger bg-surface-raised text-danger hover:bg-danger-soft',
  ghost: 'text-primary-strong hover:bg-primary-soft',
}
type Props = { label?: string; tone?: ButtonTone; icon?: IconName; to?: string; onPress?: () => void; disabled?: boolean; wide?: boolean; steps?: StepsView; name?: string }
/** One button, a link that looks like one, or (`steps`) all buttons of a record with the sheet they open. */
export default function Button({ label = '', tone = 'primary', icon, to, onPress, disabled, wide, steps, name }: Props) {
  if (steps) {
    if (!steps.steps.length && !steps.message && !steps.problems.length) return null
    return (
      <div className="space-y-s3">
        {steps.steps.length ? (
          <div className={wide ? 'grid gap-s3' : 'flex flex-wrap gap-s3'}>
            {steps.steps.map((s) => <Button key={s.key} name={s.key} label={s.label} icon={s.icon} tone={s.tone} wide={wide} onPress={() => steps.start(s)} />)}
          </div>
        ) : null}
        {steps.message ? <p role="status" className="rounded-md bg-success-soft p-s3 text-sm font-medium text-success">{steps.message}</p> : null}
        {!steps.open && steps.problems.length ? <p role="alert" className="rounded-md bg-danger-soft p-s3 text-sm font-medium text-danger">{steps.problems.join(' ')}</p> : null}
        <Modal steps={steps} />
      </div>
    )
  }
  const look = `${BASE} ${TONES[tone]} ${wide ? 'w-full' : ''}`
  const inside = <>{icon ? <Icon name={icon} /> : null}<span>{label}</span></>
  return to && !disabled ? <Link to={to} className={look} data-step={name}>{inside}</Link> : <button type="button" className={look} disabled={disabled} onClick={onPress} data-step={name}>{inside}</button>
}
