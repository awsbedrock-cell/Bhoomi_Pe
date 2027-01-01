import { Pressable, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { nav } from '@shared/lib/nav'
import { useProfileMenu } from '@shared/view/parts'
import { ROW, SMALL } from '@mobile/lib/look'
import Button from './Button'
import Icon from './Icon'
import LanguageChoice from './LanguageChoice'

export default function ProfileMenu(p: BlockProps) {
  const m = useProfileMenu(p)
  return (
    <View className="gap-s6">
      <View className="items-center gap-s2">
        <View className="h-20 w-20 items-center justify-center rounded-pill bg-primary"><Text className="text-3xl font-extrabold text-on-primary">{m.name.charAt(0)}</Text></View>
        <Text className="text-xl font-extrabold text-content">{m.name}</Text>
        <Text className={SMALL}>{[m.number, m.role].filter(Boolean).join(' · ')}</Text>
      </View>
      <LanguageChoice onPick={m.setLanguage} />
      {m.links.length ? <View className="rounded-lg border border-border bg-surface-raised px-s4">{m.links.map((l) => <Pressable key={l.to} role="link" onPress={() => nav.go(l.to)} className={ROW}><Icon name={l.icon} color="primaryStrong" /><Text className="flex-1 text-base font-semibold text-content">{l.label}</Text><Icon name="forward" size={18} color="contentSubtle" /></Pressable>)}</View> : null}
      <View className="gap-s3">
        {m.change ? <Button tone="secondary" label={t('Continue as somebody else')} onPress={m.change} /> : null}
        {m.add.map((a) => <Button key={a.label} tone="secondary" label={a.label} onPress={a.run} />)}
        <Button name="sign-out" tone="danger" label={t('Log out')} onPress={m.signOut} />
      </View>
    </View>
  )
}
