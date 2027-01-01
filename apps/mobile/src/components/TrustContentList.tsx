import { Image, Pressable, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useClips } from '@shared/view/land'
import { imageSource } from '@mobile/lib/images'
import { BODY, ROW, SMALL, STRONG } from '@mobile/lib/look'
import Badge from './Badge'
import Card from './Card'
import Icon from './Icon'
import Modal from './Modal'

export default function TrustContentList(p: BlockProps) {
  const v = useClips(p)
  return (
    <Card title={v.title}>
      {v.clips.map((c) => (
        <Pressable key={c.id} role="button" accessibilityLabel={c.title} onPress={() => v.play(c.id)} className={ROW}>
          <View className="h-12 w-12 items-center justify-center rounded-pill bg-primary-soft"><Icon name={c.video ? 'play' : 'doc'} color="primaryStrong" /></View>
          <View className="flex-1"><Text className={STRONG}>{c.title}</Text><Text className={SMALL}>{[c.kind, c.language, c.length].filter(Boolean).join(' · ')}</Text><Text className={SMALL}>{t('From {source}, {date}', { source: c.source, date: c.date })}</Text></View>
        </Pressable>
      ))}
      {v.clips.length ? null : <Text className={SMALL}>{v.empty}</Text>}
      <Modal open={Boolean(v.open)} title={v.open?.title} onClose={v.close}>
        {v.open ? <><Image source={imageSource(v.open.photo)} resizeMode="cover" className="h-52 w-full rounded-md" /><Badge text={v.open.kind} /><Text className={SMALL}>{[v.open.language, t('From {source}, {date}', { source: v.open.source, date: v.open.date })].filter(Boolean).join(' · ')}</Text><Text className={BODY}>{v.open.text}</Text><Text className={SMALL}>{t('Playing a sample. The real clip comes with the video service.')}</Text></> : null}
      </Modal>
    </Card>
  )
}
