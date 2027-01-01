import { Pressable, Text, View } from 'react-native'
import type { Option } from '@shared/view/types'
import { SMALL } from '@mobile/lib/look'
import Icon from './Icon'

type Props = { options?: Option[]; value?: string | string[]; onPick?: (v: string | string[]) => void; many?: boolean; label?: string; big?: boolean }
/** Choices to tap: one (`big` = a full card each), or several. */
export default function ChoiceList({ options = [], value = '', onPick, many = false, label, big = false }: Props) {
  const on = (v: string) => (Array.isArray(value) ? value.includes(v) : value === v)
  const pick = (v: string) => onPick?.(many && Array.isArray(value) ? (value.includes(v) ? value.filter((x) => x !== v) : [...value, v]) : v)
  return (
    <View role={many ? 'group' : 'radiogroup'} accessibilityLabel={label} className={big ? 'gap-s3' : 'flex-row flex-wrap gap-s2'}>
      {options.map((o) => {
        const now = on(o.value)
        return (
          <Pressable key={o.value} testID={`choice-${o.value}`} role={many ? 'checkbox' : 'radio'} aria-checked={now} onPress={() => pick(o.value)} className={`flex-row items-center border-2 ${big ? 'min-h-[72px] gap-s3 rounded-lg p-s4' : 'min-h-[44px] max-w-full gap-s2 rounded-pill px-s4 py-s2'} ${now ? 'border-primary bg-primary-soft' : 'border-border bg-surface-raised'}`}>
            {o.icon ? <View className={big ? 'h-11 w-11 items-center justify-center rounded-pill bg-primary-soft' : ''}><Icon name={o.icon} color="primaryStrong" /></View> : null}
            <View className={big ? 'flex-1' : 'shrink'}>
              <Text className={`${big ? 'text-lg' : 'text-base'} font-bold text-content`}>{o.label}</Text>
              {o.text ? <Text className={SMALL}>{o.text}</Text> : null}
            </View>
            {now ? <Icon name="check" size={18} color="primaryStrong" /> : big ? <Icon name="forward" size={18} color="contentSubtle" /> : null}
          </Pressable>
        )
      })}
    </View>
  )
}
