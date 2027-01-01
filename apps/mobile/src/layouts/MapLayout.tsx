import type { ReactNode } from 'react'
import { ScrollView, View } from 'react-native'

/** The map first, the plots in a list under it. */
export default function MapLayout({ slots }: { slots: Record<string, ReactNode[]> }) {
  return <ScrollView keyboardShouldPersistTaps="handled" className="flex-1" contentContainerClassName="w-full max-w-[640px] gap-s4 self-center pb-s12"><View className="gap-s3 px-s4 pt-s3">{slots.header}</View>{slots.map}<View className="gap-s4 px-s4">{slots.panel}</View></ScrollView>
}
