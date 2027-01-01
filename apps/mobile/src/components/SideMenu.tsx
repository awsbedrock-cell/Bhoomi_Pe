import { Pressable, Text, View } from 'react-native'
import { t } from '@shared/lib/i18n'
import { nav } from '@shared/lib/nav'
import { useMenu } from '@shared/view/menu'
import type { Ctx } from '@shared/view/types'
import Button from './Button'
import Icon from './Icon'
import LanguageChoice from './LanguageChoice'

/** Everything a person may open, in the sheet behind the menu button. */
export default function SideMenu({ ctx, onDone }: { ctx: Ctx; onDone?: () => void }) {
  const m = useMenu(ctx)
  const go = (to: string) => { onDone?.(); nav.go(to) }
  return (
    <View className="gap-s4">
      {m.name ? <Text className="text-base font-bold text-content">{m.name}</Text> : null}
      <LanguageChoice />
      {m.groups.map((g) => (
        <View key={g.title}>
          <Text className="text-xs font-bold uppercase text-content-subtle">{g.title}</Text>
          {g.links.map((l) => (
            <Pressable key={l.to} role="link" aria-selected={l.on} onPress={() => go(l.to)} className={`min-h-[52px] flex-row items-center gap-s3 rounded-md px-s2 ${l.on ? 'bg-primary-soft' : 'bg-surface-raised'}`}>
              <Icon name={l.icon} color="primaryStrong" />
              <Text className="flex-1 text-base font-semibold text-content">{l.label}</Text>
              {l.count ? <Text className="rounded-pill bg-accent px-s2 py-1 text-xs font-bold text-ink">{l.count}</Text> : null}
            </Pressable>
          ))}
        </View>
      ))}
      {m.signOut ? <Button tone="danger" name="menu-sign-out" label={t('Log out')} onPress={() => { onDone?.(); m.signOut?.() }} /> : null}
      {m.signIn ? <Button label={t('Sign in')} onPress={() => { onDone?.(); m.signIn?.() }} /> : null}
    </View>
  )
}
