import type { ReactNode } from 'react'
import { ScrollView } from 'react-native'

/** One record: what it is, then what to do, then what belongs to it. */
export default function DetailLayout({ slots }: { slots: Record<string, ReactNode[]> }) {
  const [first, ...rest] = slots.main ?? []
  return <ScrollView keyboardShouldPersistTaps="handled" className="flex-1" contentContainerClassName="w-full max-w-[640px] gap-s4 self-center p-s4 pb-s12">{slots.header}{first}{slots.side?.length ? [rest[0], slots.side, rest.slice(1)] : rest}{slots.bottom}</ScrollView>
}
