import { Text, View } from 'react-native'
import { t } from '@shared/lib/i18n'
import { SMALL } from '@mobile/lib/look'
import Button from './Button'
import Icon from './Icon'

/** Why it is empty and what to do next. */
export default function EmptyState({ title = '', text = '', label = '', to = '', onPress, icon = 'search' }: { title?: string; text?: string; label?: string; to?: string; onPress?: () => void; icon?: string }) {
  return (
    <View className="items-center gap-s3 rounded-lg bg-muted px-s4 py-s8">
      <View className="h-14 w-14 items-center justify-center rounded-pill bg-surface-raised"><Icon name={icon} color="contentSubtle" /></View>
      <Text className="text-center text-base font-bold text-content">{t(title)}</Text>
      {text ? <Text className={`${SMALL} text-center`}>{t(text)}</Text> : null}
      {label ? <Button label={t(label)} to={to} onPress={onPress} tone="secondary" wide={false} /> : null}
    </View>
  )
}
