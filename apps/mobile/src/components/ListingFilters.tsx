import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useListingFilters } from '@shared/view/land'
import { LINK, SMALL } from '@mobile/lib/look'
import { colors } from '../theme/colors'
import Button from './Button'
import Field from './Field'
import Icon from './Icon'
import Modal from './Modal'

/** One search box; everything else is in a sheet. */
export default function ListingFilters(p: BlockProps) {
  const f = useListingFilters(p)
  const [open, setOpen] = useState(false)
  const v = f.values
  const pick = (key: 'type' | 'size' | 'sort', label: string, options: typeof f.types) => <Field field={{ key, label: t(label), input: 'choice', options, required: true }} value={v[key]} onChange={(x) => f.set(key, String(x))} />
  return (
    <View accessibilityRole="search" accessibilityLabel={t('Search land')} className="gap-s3">
      <View className="flex-row gap-s2">
        <View className="min-h-[52px] flex-1 flex-row items-center gap-s2 rounded-pill border-2 border-border bg-surface-raised pl-s4">
          <TextInput testID="field-place" accessibilityLabel={t('Village, block or district')} value={v.place} onChangeText={(x) => f.set('place', x)} onSubmitEditing={f.search} returnKeyType="search" placeholder={t('Village, block or district')} placeholderTextColor={colors.contentSubtle} className="flex-1 py-s3 text-base text-content" />
          <Pressable testID="search" role="button" accessibilityLabel={t('Search')} onPress={f.search} className="h-12 w-12 items-center justify-center rounded-pill bg-accent"><Icon name="search" color="ink" /></Pressable>
        </View>
        {f.compact ? null : <Pressable role="button" accessibilityLabel={t('Type, size and price')} onPress={() => setOpen(true)} className="h-[52px] w-[52px] items-center justify-center rounded-pill border-2 border-border bg-surface-raised"><Icon name="grid" /></Pressable>}
      </View>
      {f.hints.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerClassName="gap-s2">{f.hints.map((h) => <Pressable key={h} role="button" onPress={() => f.set('place', h)} className="min-h-[44px] justify-center rounded-pill bg-primary-soft px-s4"><Text className="font-bold text-primary-strong">{h}</Text></Pressable>)}</ScrollView> : null}
      {f.dirty && !f.compact ? <View className="flex-row items-center justify-between"><Text className={SMALL}>{t('{count} verified listings', { count: f.count })}</Text><Pressable role="button" onPress={f.clear} className="min-h-[44px] justify-center"><Text className={LINK}>{t('Clear all')}</Text></Pressable></View> : null}
      <Modal open={open} title="Type, size and price" onClose={() => setOpen(false)} footer={<Button name="show-results" label={t('Show {count} listings', { count: f.count })} onPress={() => setOpen(false)} />}>
        {pick('type', 'Land type', f.types.slice(1))}
        {pick('size', 'Size', f.sizes.slice(1))}
        <Field field={{ key: 'min', label: t('Price from'), input: 'money', required: true }} value={v.min} error={f.errors.min} onChange={(x) => f.set('min', String(x))} />
        <Field field={{ key: 'max', label: t('Price up to'), input: 'money', required: true }} value={v.max} error={f.errors.max} onChange={(x) => f.set('max', String(x))} />
        {pick('sort', 'Order', f.sorts)}
      </Modal>
    </View>
  )
}
