import { Pressable, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useDocuments } from '@shared/view/land'
import { GOOD, LINK, SMALL, STRONG } from '@mobile/lib/look'
import Badge from './Badge'
import Button from './Button'
import Card from './Card'
import ChoiceList from './ChoiceList'
import Field from './Field'
import Icon from './Icon'

export default function DocumentList(p: BlockProps) {
  const v = useDocuments(p)
  if (v.hidden) return null
  if (v.mode === 'pick') {
    const pick = (x: string | string[]) => { const now = Array.isArray(x) ? x : [x]; const changed = [...v.have, ...now].find((k) => v.have.includes(k) !== now.includes(k)); if (changed) v.toggleType(changed) }
    return <View className="gap-s3"><Text className={SMALL}>{v.text}</Text><ChoiceList many big options={v.types} value={v.have} label={v.title} onPick={pick} /></View>
  }
  return (
    <Card title={v.title}>
      <Text className={`${SMALL} mb-s2`}>{v.text}</Text>
      {v.papers.map((d) => {
        const chosen = v.picked === d.id
        return (
          <View key={d.id} className="gap-s2 border-b border-border py-s3">
            <View className="flex-row gap-s3">
              <Icon name="doc" color="primaryStrong" />
              <View className="flex-1 gap-s1"><Text className={STRONG}>{d.name}</Text>{v.mode === 'own' ? <Text className={SMALL}>{d.listing}</Text> : null}{d.note ? <Text className={SMALL}>{d.note}</Text> : null}<Badge text={d.state} tone={d.tone} /></View>
              {v.mode === 'ask' && d.canAsk ? <Pressable role="radio" aria-checked={chosen} accessibilityLabel={`${t(chosen ? 'Chosen' : 'Choose')}: ${d.name}`} onPress={() => v.pick(d.id)} className={`min-h-[44px] justify-center self-start rounded-pill border-2 px-s4 ${chosen ? 'border-primary bg-primary-soft' : 'border-border bg-surface-raised'}`}><Text className="font-bold text-primary-strong">{t(chosen ? 'Chosen' : 'Choose')}</Text></Pressable> : null}
            </View>
            {v.mode !== 'own' && d.canNotify ? <Pressable role="button" onPress={() => v.notify(d)} className="min-h-[44px] justify-center"><Text className={LINK}>{t('Tell me when it is ready')}</Text></Pressable> : null}
          </View>
        )
      })}
      {v.papers.length ? null : <Text className={SMALL}>{v.empty}</Text>}
      {v.message ? <Text role="status" className={`${GOOD} mt-s3`}>{v.message}</Text> : null}
      {v.locked ? <View className="mt-s3 gap-s3"><Text className={SMALL}>{v.locked}</Text><Button tone="secondary" label={t('Go to the Aadhaar check')} to="/seller/id-check" /></View> : null}
      {v.upload ? <View className="mt-s4 gap-s3"><Text accessibilityRole="header" className={STRONG}>{t('Add a paper')}</Text><Field form={v.upload} /><Button name="submit" label={t('Add this paper')} onPress={v.upload.submit} />{v.upload.message ? <Text role="status" className={GOOD}>{v.upload.message}</Text> : null}</View> : null}
      {v.mode === 'read' && v.papers.some((d) => d.canAsk) ? <View className="mt-s4"><Button tone="secondary" label={t('Ask for a full paper')} onPress={v.order} /></View> : null}
    </Card>
  )
}
