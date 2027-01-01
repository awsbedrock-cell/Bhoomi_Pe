import { LANGUAGES, setLanguage, t, useLanguage } from '@shared/lib/i18n'

/** English, Hindi and Odia, each in its own letters. */
export default function LanguageChoice({ onPick }: { onPick?: (v: string) => void }) {
  const now = useLanguage()
  return (
    <div role="radiogroup" aria-label={t('Language')} className="inline-flex rounded-pill border border-border bg-surface-raised p-0.5">
      {LANGUAGES.map((l) => (
        <button key={l.value} type="button" role="radio" aria-checked={now === l.value} aria-label={l.english} onClick={() => { setLanguage(l.value); onPick?.(l.value) }} className={`min-h-[40px] rounded-pill px-s3 text-sm font-bold ${now === l.value ? 'bg-primary text-on-primary' : 'text-content-subtle hover:bg-muted'}`}>{l.label}</button>
      ))}
    </div>
  )
}
