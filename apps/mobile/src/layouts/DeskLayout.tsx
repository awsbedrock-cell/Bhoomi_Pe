import type { ReactNode } from 'react'
import { ScrollView } from 'react-native'

/** A staff desk in one column: tabs first, because the thumb changes lists most. */
export default function DeskLayout({ slots }: { slots: Record<string, ReactNode[]> }) {
  return <ScrollView keyboardShouldPersistTaps="handled" className="flex-1" contentContainerClassName="w-full max-w-[640px] gap-s4 self-center p-s4 pb-s12">{slots.tabs}{slots.header}{slots.stats}{slots.main}</ScrollView>
}
