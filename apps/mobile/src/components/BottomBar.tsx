/** BottomBar — the phone tab bar from the shared navigation config (Buy · Map · Saved · Sell · Profile; staff: Home · Queue · Find · Profile). */
import { Pressable, Text, View } from 'react-native'
import { router, usePathname } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { PHONE_TABS } from '@shared/config/navigation'
import { S } from '@shared/strings/en'
import { useSession } from '@shared/store/session'
import { Icon } from './ui/Icon'

export function BottomBar() {
  const session = useSession()
  const path = usePathname()
  const insets = useSafeAreaInsets()
  const kind = session.isGuest ? 'guest' : session.isStaff ? 'staff' : 'customer'
  return (
    <View accessibilityRole="tablist" accessibilityLabel={S.tabs.label} className="flex-row border-t border-border bg-surface-raised" style={{ paddingBottom: Math.max(insets.bottom, 6) }}>
      {PHONE_TABS[kind].map((t) => {
        const active = t.end ? path === t.to : path === t.to || path.startsWith(`${t.to}/`)
        return (
          <Pressable key={t.to} testID={`tab-${t.label}`} accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={() => router.navigate(t.to as never)} className="flex-1 items-center gap-1 pt-s2">
            <Icon name={t.icon} color={active ? 'primary' : 'contentSubtle'} filled={active && t.icon === 'heart'} />
            <Text className={`text-xs font-bold ${active ? 'text-primary' : 'text-content-subtle'}`}>{S.tabs[t.label]}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}
