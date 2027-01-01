import { useDayChoice } from '@shared/view/days'
import { t } from '@shared/lib/i18n'
import ChoiceList from './ChoiceList'

/** Day and time to tap, so nobody types a date. */
export default function DateTimeChoice({ value = '', onPick, label = '' }: { value?: string; onPick?: (v: string) => void; label?: string }) {
  const d = useDayChoice(value, onPick)
  return (
    <div className="space-y-s3">
      <div className="-mx-s1 overflow-x-auto px-s1 pb-s1 [&>div]:flex-nowrap [&_button]:shrink-0"><ChoiceList options={d.days} value={d.day} onPick={(v) => d.setDay(String(v))} label={`${label} – ${t('Day')}`} /></div>
      <ChoiceList options={d.times} value={d.time} onPick={(v) => d.setTime(String(v))} label={`${label} – ${t('Time')}`} />
      {d.words ? <p className="text-sm font-bold text-content">{d.words}</p> : null}
    </div>
  )
}
