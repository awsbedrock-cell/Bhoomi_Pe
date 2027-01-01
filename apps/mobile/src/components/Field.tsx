import { useState } from 'react'
import { Image, Pressable, Text, TextInput, View } from 'react-native'
import { device } from '@shared/lib/device'
import { t } from '@shared/lib/i18n'
import type { FieldDef, Option, Values } from '@shared/view/types'
import { BAD, SMALL } from '@mobile/lib/look'
import { colors } from '../theme/colors'
import ChoiceList from './ChoiceList'
import DateTimeChoice from './DateTimeChoice'
import Icon from './Icon'
import Modal from './Modal'

type Form = { fields: FieldDef[]; values: Values; set: (key: string, v: unknown) => void; errors: Record<string, string>; problems: string[] }
type Props = { field?: FieldDef; value?: unknown; error?: string; onChange?: (v: unknown) => void; form?: Form }
const KEYBOARD = { phone: 'phone-pad', code: 'number-pad', number: 'decimal-pad', money: 'decimal-pad', email: 'email-address' } as const
const DIGITS = ['phone', 'code', 'number', 'money']
const BOX = 'min-h-[52px] flex-row items-center gap-s2 rounded-md border-2 bg-surface-raised px-s3'

/** Shows the choice and opens a sheet to change it. */
function pickLabel(options: Option[], value: string) { return options.find((o) => o.value === value)?.label ?? '' }
const two = (n: number) => String(n).padStart(2, '0')

/** Label, input, help and error. With `form` it draws every field of the form. */
export default function Field({ field, value, error, onChange, form }: Props) {
  const [open, setOpen] = useState('')
  const [find, setFind] = useState('')
  if (form) {
    return (
      <View className="gap-s4">
        {form.fields.map((f) => <Field key={f.key} field={f} value={form.values[f.key]} error={form.errors[f.key]} onChange={(v) => form.set(f.key, v)} />)}
        {form.problems.length ? <Text role="alert" className={BAD}>{form.problems.join('\n')}</Text> : null}
      </View>
    )
  }
  if (!field) return null
  const text = value == null ? '' : String(value)
  const set = (v: unknown) => onChange?.(v)
  const foot = error ? <Text role="alert" className="text-sm font-semibold text-danger">{error}</Text> : field.help ? <Text className={SMALL}>{field.help}</Text> : null
  const edge = error ? 'border-danger' : 'border-border'
  if (field.input === 'checkbox') {
    return (
      <View className="gap-s1">
        <Pressable testID={`field-${field.key}`} role="checkbox" aria-checked={value === true} accessibilityLabel={field.label} onPress={() => set(value !== true)} className="min-h-[48px] flex-row items-center gap-s3">
          <View className={`h-7 w-7 items-center justify-center rounded-sm border-2 ${value === true ? 'border-primary bg-primary' : 'border-border bg-surface-raised'}`}>{value === true ? <Icon name="check" size={18} color="onPrimary" /> : null}</View>
          <Text className="flex-1 text-base text-content">{field.label}</Text>
        </Pressable>
        {foot}
      </View>
    )
  }
  const sheet = (key: string, title: string, options: Option[], now: string, pick: (v: string) => void) => (
    <View key={key} className={key ? 'flex-1' : ''}>
      <Pressable testID={`field-${field.key}${key}`} role="combobox" aria-expanded={open === `${key}!`} accessibilityLabel={title} onPress={() => { setFind(''); setOpen(`${key}!`) }} className={`${BOX} ${edge}`}>
        <Text numberOfLines={2} className={`flex-1 text-base ${now ? 'text-content' : 'text-content-subtle'}`}>{pickLabel(options, now) || (key ? title : t('Choose'))}</Text>
        <Icon name="forward" size={18} color="contentSubtle" />
      </Pressable>
      <Modal open={open === `${key}!`} title={title} onClose={() => setOpen('')}>
        {options.length > 8 ? <TextInput accessibilityLabel={t('Search this list')} placeholder={t('Search this list')} placeholderTextColor={colors.contentSubtle} value={find} onChangeText={setFind} className="min-h-[48px] rounded-md border-2 border-border px-s3 text-base text-content" /> : null}
        <ChoiceList big label={title} options={options.filter((o) => o.label.toLowerCase().includes(find.trim().toLowerCase())).slice(0, 60)} value={now} onPick={(v) => { pick(String(v)); setOpen('') }} />
      </Modal>
    </View>
  )
  const date = () => {
    const [y = '', m = '', d = ''] = text.slice(0, 10).split('-')
    const put = (Y: string, M: string, D: string) => set(`${Y || new Date().getFullYear()}-${M || '01'}-${D || '01'}`)
    const nums = (from: number, n: number) => Array.from({ length: n }, (_, i) => ({ value: two(from + i), label: String(from + i) }))
    return <View className="flex-row gap-s2">{sheet('d', t('Day'), nums(1, 31), d, (v) => put(y, m, v))}{sheet('m', t('Month'), nums(1, 12), m, (v) => put(y, v, d))}{sheet('y', t('Year'), nums(2015, 20), y, (v) => put(v, m, d))}</View>
  }
  const plain = () => (
    <View className={`${BOX} ${edge}`}>
      {field.input === 'phone' || field.input === 'money' ? <Text className="text-base font-bold text-content-subtle">{field.input === 'phone' ? '+91' : '₹'}</Text> : null}
      <TextInput testID={`field-${field.key}`} accessibilityLabel={field.label} value={text} multiline={field.input === 'textarea'} secureTextEntry={field.input === 'password'} autoCapitalize={field.input === 'email' || field.input === 'password' ? 'none' : 'sentences'} keyboardType={KEYBOARD[field.input as keyof typeof KEYBOARD] ?? 'default'} autoComplete={field.input === 'phone' ? 'tel' : field.input === 'code' ? 'sms-otp' : 'off'}
        maxLength={field.input === 'phone' ? 10 : field.max} placeholder={field.placeholder} placeholderTextColor={colors.contentSubtle} onChangeText={(v) => set(DIGITS.includes(field.input) ? v.replace(field.input === 'phone' || field.input === 'code' ? /\D/g : /[^\d.-]/g, '') : v)}
        className={`flex-1 py-s3 text-base text-content ${field.input === 'textarea' ? 'min-h-[96px]' : ''}`} textAlignVertical={field.input === 'textarea' ? 'top' : 'center'} />
    </View>
  )
  return (
    <View className="gap-s2">
      <Text className="text-sm font-bold text-content">{field.label}{field.required || /\(/.test(field.label) ? '' : ` (${t('optional')})`}</Text>
      {field.input === 'select' ? sheet('', field.label, field.options ?? [], text, set)
        : field.input === 'choice' ? <ChoiceList options={field.options ?? []} value={text} onPick={set} label={field.label} />
        : field.input === 'multi' ? <ChoiceList many options={field.options ?? []} value={Array.isArray(value) ? value.map(String) : []} onPick={set} label={field.label} />
        : field.input === 'datetime' ? <DateTimeChoice value={text} onPick={set} label={field.label} />
        : field.input === 'date' ? date()
        : field.input === 'photo' ? (
          <View className="gap-s2">
            {text ? <Image source={{ uri: text }} accessibilityLabel={field.label} resizeMode="cover" className="h-48 w-full rounded-md" /> : null}
            <Pressable testID={`field-${field.key}`} role="button" accessibilityLabel={`${t(text ? 'Take another photo' : 'Add a photo')}: ${field.label}`} onPress={() => void device.pickPhoto().then((p) => p && set(p.src))} className={`${BOX} ${edge} justify-center`}><Icon name="camera" color="primaryStrong" /><Text className="text-base font-bold text-primary-strong">{t(text ? 'Take another photo' : 'Add a photo')}</Text></Pressable>
          </View>
        )
        : field.input === 'readonly' ? <Text className="rounded-md bg-muted p-s3 text-base text-content">{text || '—'}</Text>
        : plain()}
      {foot}
    </View>
  )
}
