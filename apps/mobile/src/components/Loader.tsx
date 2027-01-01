import { ActivityIndicator, View } from 'react-native'
import { t } from '@shared/lib/i18n'
import { colors } from '../theme/colors'

/** Busy sign, or grey lines while a list is on its way. */
export default function Loader({ lines = 0, label = 'Loading' }: { lines?: number; label?: string }) {
  return (
    <View accessibilityLabel={t(label)} accessibilityRole="progressbar" className="gap-s3 py-s4">
      {lines ? Array.from({ length: lines }, (_, i) => <View key={i} className="h-20 rounded-lg bg-muted" />) : <ActivityIndicator color={colors.primary} />}
    </View>
  )
}
