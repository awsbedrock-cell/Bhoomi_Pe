import { Pressable, ScrollView, Text } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { nav } from '@shared/lib/nav'
import { useTabs } from '@shared/view/records'

/** The pages of one desk, sliding sideways. */
export default function TabBar(p: BlockProps) {
  const tabs = useTabs(p)
  if (tabs.length < 2) return null
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={t('Pages of this desk')} contentContainerClassName="gap-s2">
      {tabs.map((x) => (
        <Pressable key={x.to} role="link" aria-selected={x.on} onPress={() => nav.replace(x.to)} className={`min-h-[44px] flex-row items-center gap-s2 rounded-pill px-s4 ${x.on ? 'bg-primary' : 'bg-muted'}`}>
          <Text className={`text-base font-bold ${x.on ? 'text-on-primary' : 'text-content'}`}>{x.label}</Text>
          {x.count ? <Text className={`text-sm font-bold ${x.on ? 'text-on-primary' : 'text-content-subtle'}`}>{x.count}</Text> : null}
        </Pressable>
      ))}
    </ScrollView>
  )
}
