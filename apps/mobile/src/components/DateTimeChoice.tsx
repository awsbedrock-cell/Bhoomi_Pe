import { ScrollView, Text, View } from 'react-native'
import { t } from '@shared/lib/i18n'
import { useDayChoice } from '@shared/view/days'
import { STRONG } from '@mobile/lib/look'
import ChoiceList from './ChoiceList'

/** Day and time to tap: days slide sideways, times below. */
export default function DateTimeChoice({ value = '', onPick, label = '' }: { value?: string; onPick?: (v: string) => void; label?: string }) {
  const d = useDayChoice(value, onPick)
  return (
    <View className="gap-s3">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}><ChoiceList options={d.days} value={d.day} onPick={(v) => d.setDay(String(v))} label={`${label} – ${t('Day')}`} /></ScrollView>
      <ChoiceList options={d.times} value={d.time} onPick={(v) => d.setTime(String(v))} label={`${label} – ${t('Time')}`} />
      {d.words ? <Text className={STRONG}>{d.words}</Text> : null}
    </View>
  )
}
