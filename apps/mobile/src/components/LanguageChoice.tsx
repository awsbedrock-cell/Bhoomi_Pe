import { Pressable, Text, View } from 'react-native'
import { LANGUAGES, setLanguage, t, useLanguage } from '@shared/lib/i18n'

/** English, Hindi and Odia, each in its own letters. */
export default function LanguageChoice({ onPick }: { onPick?: (v: string) => void }) {
  const now = useLanguage()
  return (
    <View role="radiogroup" accessibilityLabel={t('Language')} className="flex-row self-center rounded-pill bg-muted p-1">
      {LANGUAGES.map((l) => (
        <Pressable key={l.value} role="radio" aria-checked={now === l.value} accessibilityLabel={l.english} onPress={() => { setLanguage(l.value); onPick?.(l.value) }} className={`min-h-[44px] justify-center rounded-pill px-s4 ${now === l.value ? 'bg-surface-raised' : 'bg-muted'}`}>
          <Text className={`text-sm font-bold ${now === l.value ? 'text-primary-strong' : 'text-content-subtle'}`}>{l.label}</Text>
        </Pressable>
      ))}
    </View>
  )
}
