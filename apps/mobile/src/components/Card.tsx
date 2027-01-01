import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { t } from '@shared/lib/i18n'
import { H2, SMALL } from '@mobile/lib/look'

/** Things that belong together, edge to edge on the phone. */
export default function Card({ title = '', text = '', flush = false, children }: { title?: string; text?: string; flush?: boolean; children?: ReactNode }) {
  return (
    <View className={`rounded-lg border border-border bg-surface-raised ${flush ? '' : 'p-s4'}`}>
      {title ? <Text accessibilityRole="header" className={`${H2} mb-s3`}>{t(title)}</Text> : null}
      {text ? <Text className={`${SMALL} mb-s3`}>{t(text)}</Text> : null}
      {children}
    </View>
  )
}
