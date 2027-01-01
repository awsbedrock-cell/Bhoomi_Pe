import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { nav } from '@shared/lib/nav'
import { useTable } from '@shared/view/records'
import { BAD, GOOD, H2, SMALL } from '@mobile/lib/look'
import { colors } from '../theme/colors'
import Badge from './Badge'
import Button from './Button'
import EmptyState from './EmptyState'
import Field from './Field'
import Icon from './Icon'
import Modal from './Modal'

/** A list of cards; search on top, filters in a sheet, the buttons of a record on its card. */
export default function EntityTable(p: BlockProps) {
  const v = useTable(p)
  const [open, setOpen] = useState(false)
  const active = v.filters.filter((f) => f.value).length
  return (
    <View className="gap-s3">
      {v.title ? <Text accessibilityRole="header" className={H2}>{v.title}</Text> : null}
      <Button steps={v.create} />
      {v.searchable || v.filters.length ? (
        <View className="flex-row gap-s2">
          {v.searchable ? <TextInput testID="field-search" accessibilityLabel={t('Search this list')} placeholder={t('Search this list')} placeholderTextColor={colors.contentSubtle} value={v.search} onChangeText={v.setSearch} className="min-h-[48px] flex-1 rounded-pill border-2 border-border bg-surface-raised px-s4 text-base text-content" /> : null}
          {v.filters.length ? <Pressable role="button" accessibilityLabel={t('Filter')} onPress={() => setOpen(true)} className="min-h-[48px] flex-row items-center gap-s2 rounded-pill border-2 border-border bg-surface-raised px-s4"><Icon name="list" size={18} /><Text className="font-bold text-content">{t('Filter')}{active ? ` (${active})` : ''}</Text></Pressable> : null}
        </View>
      ) : null}
      {v.flags.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-s2">
          {v.flags.map((f) => <Pressable key={f.label} role="button" aria-selected={f.on} onPress={f.toggle} className={`min-h-[44px] justify-center rounded-pill px-s4 ${f.on ? 'bg-primary' : 'bg-muted'}`}><Text className={`font-bold ${f.on ? 'text-on-primary' : 'text-content'}`}>{f.label} ({f.count})</Text></Pressable>)}
        </ScrollView>
      ) : null}
      {v.actions.message ? <Text role="status" className={GOOD}>{v.actions.message}</Text> : null}
      {!v.actions.open && v.actions.problems.length ? <Text role="alert" className={BAD}>{v.actions.problems.join(' ')}</Text> : null}
      {v.lines.length ? <Text className={SMALL}>{t('{n} in this list', { n: v.total })}</Text> : <EmptyState title={v.empty.title} text={v.empty.text} label={v.empty.action?.label} to={v.empty.action?.to} icon="list" />}
      {v.lines.map((l) => (
        <View key={l.id} className="gap-s2 rounded-lg border border-border bg-surface-raised p-s4">
          <Pressable testID={`row-${l.id}`} role={l.to ? 'link' : undefined} disabled={!l.to} onPress={() => nav.go(l.to)} className="min-h-[44px] gap-s2">
            <View className="flex-row items-center gap-s2"><Text className="flex-1 text-base font-bold text-content">{l.title}</Text>{l.to ? <Icon name="forward" size={18} color="contentSubtle" /> : null}</View>
            <View className="flex-row flex-wrap gap-s2">{l.status ? <Badge {...l.status} /> : null}{l.flags.map((f) => <Badge key={f} text={f} tone="warning" />)}</View>
            {l.cells.filter((x) => x.value !== '—' && x.value !== l.title).slice(0, 6).map((x) => <View key={x.key} className="flex-row justify-between gap-s3"><Text className={SMALL}>{x.label}</Text><Text numberOfLines={2} className="shrink text-right text-sm font-semibold text-content">{x.value}</Text></View>)}
          </Pressable>
          {v.rowSteps(l).map((s) => <Button key={s.key} name={s.key} tone={s.tone === 'danger' ? 'danger' : 'ghost'} label={s.label} onPress={() => v.actions.start(s)} />)}
        </View>
      ))}
      {v.more ? <Button tone="secondary" label={t('Show more')} onPress={v.more} /> : null}
      <Modal open={open} title="Filter" onClose={() => setOpen(false)} footer={<Button name="show-results" label={t('Show the list')} onPress={() => setOpen(false)} />}>
        {v.filters.map((f) => <Field key={f.key} field={{ key: f.key, label: f.label, input: 'choice', required: true, options: [{ value: '', label: t('all') }, ...f.options] }} value={f.value} onChange={(x) => f.set(String(x))} />)}
      </Modal>
      <Modal steps={v.actions} />
    </View>
  )
}
