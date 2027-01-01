import type { ReactNode } from 'react'
import { ScrollView } from 'react-native'

/** One question per screen; the frame keeps its button at the bottom. */
export default function StepLayout({ slots }: { slots: Record<string, ReactNode[]> }) {
  return <ScrollView keyboardShouldPersistTaps="handled" className="flex-1" contentContainerClassName="w-full max-w-[640px] gap-s6 self-center p-s4 pb-s12">{slots.top}{slots.main}{slots.bottom}</ScrollView>
}
