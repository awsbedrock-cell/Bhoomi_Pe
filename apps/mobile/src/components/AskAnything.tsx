import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { nav } from '@shared/lib/nav'
import { useAsk } from '@shared/view/parts'
import { LINK, SMALL, STRONG } from '@mobile/lib/look'
import { colors } from '../theme/colors'
import Badge from './Badge'
import Icon from './Icon'

export default function AskAnything(p: BlockProps) {
  const a = useAsk(p)
  const pill = 'min-h-[44px] flex-row items-center gap-s2 rounded-pill px-s4'
  return (
    <View className="gap-s3">
      <View className="min-h-[56px] flex-row items-center gap-s2 rounded-pill border-2 border-border bg-surface-raised pl-s4">
        <TextInput testID="field-question" accessibilityLabel={t('What are you looking for?')} placeholder={t('What are you looking for?')} placeholderTextColor={colors.contentSubtle} value={a.q} onChangeText={a.setQ} onSubmitEditing={a.ask} returnKeyType="search" className="flex-1 py-s3 text-base text-content" />
        <Pressable testID="find" role="button" accessibilityLabel={t('Find')} onPress={a.ask} className="h-12 w-12 items-center justify-center rounded-pill bg-accent"><Icon name="search" color="ink" /></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-s2">{a.examples.map((e) => <Pressable key={e.label} role="button" onPress={e.run} className={`${pill} bg-primary-soft`}><Text className="font-bold text-primary-strong">{e.label}</Text></Pressable>)}</ScrollView>
      <Text className={SMALL}>{a.note}</Text>
      {a.count ? (
        <View role="status" className="gap-s2">
          <Text className={STRONG}>{a.kind} · {a.count}</Text>
          <View className="flex-row flex-wrap gap-s2">{a.chips.map((c) => <Pressable key={c.label} role="button" accessibilityLabel={t('Remove {what}', { what: c.label })} onPress={c.remove} className={`${pill} bg-muted`}><Text className="font-bold text-content">{c.label}</Text><Icon name="close" size={16} /></Pressable>)}</View>
          {a.items.map((i) => <Pressable key={i.id} role={i.to ? 'link' : undefined} disabled={!i.to} onPress={() => nav.go(i.to ?? '/')} className="min-h-[52px] flex-row items-center gap-s2 border-b border-border py-s2"><Text className={`flex-1 ${i.to ? LINK : STRONG}`}>{i.title}</Text>{i.status ? <Badge {...i.status} /> : null}</Pressable>)}
        </View>
      ) : null}
    </View>
  )
}
