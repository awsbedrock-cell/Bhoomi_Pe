import { Pressable, ScrollView, Text } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { nav } from '@shared/lib/nav'
import { useStats } from '@shared/view/records'
import { INK } from '@mobile/lib/look'

/** Numbers that slide sideways. */
export default function StatCards(p: BlockProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-s3">
      {useStats(p).map((c) => (
        <Pressable key={c.label} role={c.to ? 'link' : undefined} disabled={!c.to} onPress={() => nav.go(c.to ?? '/')} className="min-h-[88px] w-36 justify-between rounded-lg border border-border bg-surface-raised p-s3">
          <Text className={`text-2xl font-extrabold ${c.tone === 'neutral' || c.tone === 'info' ? 'text-content' : INK[c.tone]}`}>{c.value}</Text>
          <Text numberOfLines={2} className="text-sm text-content-subtle">{c.label}</Text>
        </Pressable>
      ))}
    </ScrollView>
  )
}
