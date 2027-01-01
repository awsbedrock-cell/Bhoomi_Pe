import { Pressable, Text, View } from 'react-native'
import { t } from '@shared/lib/i18n'
import { nav } from '@shared/lib/nav'
import { useTabsBar } from '@shared/view/menu'
import type { Ctx } from '@shared/view/types'
import Icon from './Icon'

/** The main tabs, always at the bottom. */
export default function BottomBar({ ctx }: { ctx: Ctx }) {
  return (
    <View role="navigation" accessibilityLabel={t('Main sections')} className="flex-row border-t border-border bg-surface-raised">
      {useTabsBar(ctx).map((x) => (
        <Pressable key={x.to} testID={`tab-${x.to}`} role="tab" aria-selected={x.on} accessibilityLabel={x.label} onPress={() => nav.replace(x.to)} className="min-h-[60px] flex-1 items-center justify-center gap-1 py-s2">
          <View><Icon name={x.icon} color={x.on ? 'primaryStrong' : 'contentSubtle'} filled={false} />{x.count ? <View className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-pill bg-danger" /> : null}</View>
          <Text numberOfLines={1} className={`text-xs ${x.on ? 'font-extrabold text-primary-strong' : 'font-semibold text-content-subtle'}`}>{x.label}</Text>
        </Pressable>
      ))}
    </View>
  )
}
