import { Pressable, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useNotices } from '@shared/view/parts'
import { LINK, SMALL } from '@mobile/lib/look'
import Card from './Card'
import Icon from './Icon'

export default function NotificationList(p: BlockProps) {
  const n = useNotices(p)
  return (
    <Card title={n.title}>
      {n.readAll ? <Pressable role="button" onPress={n.readAll} className="min-h-[44px] justify-center"><Text className={LINK}>{t('Mark all as read')}</Text></Pressable> : null}
      {n.items.map((x) => (
        <Pressable key={x.id} role="button" disabled={x.read && !x.to} onPress={x.open} className="min-h-[56px] flex-row items-center gap-s3 border-b border-border py-s3">
          <View className={`h-3 w-3 rounded-pill ${x.read ? 'bg-border' : 'bg-accent'}`} />
          <View className="flex-1"><Text className={`text-base text-content ${x.read ? '' : 'font-bold'}`}>{x.title}</Text><Text className={SMALL}>{x.text}</Text><Text className="text-xs text-content-subtle">{x.when}{x.read ? '' : ` · ${t('new')}`}</Text></View>
          {x.to ? <Icon name="forward" size={18} color="contentSubtle" /> : null}
        </Pressable>
      ))}
      {n.items.length ? null : <Text className={SMALL}>{n.empty}</Text>}
    </Card>
  )
}
