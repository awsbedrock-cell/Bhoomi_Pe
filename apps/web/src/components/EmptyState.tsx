import { t } from '@shared/lib/i18n'
import Icon from './Icon'
import Button from './Button'

/** Says why a list is empty and what to do next. */
export default function EmptyState({ title = '', text = '', label = '', to = '', onPress, icon = 'search' }: { title?: string; text?: string; label?: string; to?: string; onPress?: () => void; icon?: string }) {
  return (
    <div className="flex flex-col items-center gap-s3 rounded-lg border-2 border-dashed border-border px-s4 py-s8 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-primary-soft text-primary-strong"><Icon name={icon} /></span>
      <p className="font-display text-lg font-bold text-content">{t(title)}</p>
      {text ? <p className="max-w-md text-sm text-content-subtle">{t(text)}</p> : null}
      {label ? <Button label={t(label)} to={to} onPress={onPress} tone="secondary" /> : null}
    </div>
  )
}
