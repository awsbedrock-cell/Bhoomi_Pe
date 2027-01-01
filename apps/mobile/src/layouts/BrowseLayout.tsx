import type { ReactNode } from 'react'
import { ScrollView, View } from 'react-native'

/** The search stays in sight while the cards scroll under it. */
export default function BrowseLayout({ slots }: { slots: Record<string, ReactNode[]> }) {
  return (
    <View className="flex-1">
      {slots.filters?.length ? <View className="w-full max-w-[640px] self-center border-b border-border bg-surface px-s4 py-s3">{slots.filters}</View> : null}
      <ScrollView keyboardShouldPersistTaps="handled" className="flex-1" contentContainerClassName="w-full max-w-[640px] gap-s6 self-center p-s4 pb-s12">{slots.header}{slots.main}</ScrollView>
    </View>
  )
}
