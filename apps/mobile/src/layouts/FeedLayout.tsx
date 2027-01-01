import type { ReactNode } from 'react'
import { View } from 'react-native'

/** The clips fill everything between the bars. */
export default function FeedLayout({ slots }: { slots: Record<string, ReactNode[]> }) {
  return <View className="flex-1 bg-ink">{slots.main}</View>
}
