/** Form fields — TextField, Choice (one of many) and Toggle; errors shown under the field, as on web. */
import { Pressable, Switch, Text, TextInput, View } from 'react-native'
import { colors } from '../../theme/colors'

export function TextField({ label, value, onChange, hint, error, keyboard = 'default', multiline = false, testID, placeholder, secure }: {
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
  error?: string
  keyboard?: 'default' | 'phone-pad' | 'number-pad' | 'email-address'
  multiline?: boolean
  testID?: string
  placeholder?: string
  secure?: boolean
}) {
  return (
    <View className="gap-s1">
      <Text className="text-sm font-semibold text-content">{label}</Text>
      <TextInput
        testID={testID}
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        keyboardType={keyboard}
        multiline={multiline}
        secureTextEntry={secure}
        placeholder={placeholder}
        placeholderTextColor={colors.contentSubtle}
        className={`rounded-md border bg-surface-raised px-s4 py-s3 text-base text-content ${error ? 'border-danger' : 'border-border'} ${multiline ? 'min-h-[96px]' : ''}`}
      />
      {error ? <Text className="text-sm text-danger">{error}</Text> : hint ? <Text className="text-xs text-content-subtle">{hint}</Text> : null}
    </View>
  )
}

export function Choice({ label, hint, selected, onPress, testID }: { label: string; hint?: string; selected: boolean; onPress: () => void; testID?: string }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`rounded-lg border-2 p-s4 ${selected ? 'border-primary bg-primary-soft' : 'border-border bg-surface-raised'}`}
    >
      <Text className="text-base font-bold text-content">{label}</Text>
      {hint ? <Text className="text-sm text-content-subtle">{hint}</Text> : null}
    </Pressable>
  )
}

export function Toggle({ label, value, onChange, testID }: { label: string; value: boolean; onChange: (v: boolean) => void; testID?: string }) {
  return (
    <View className="flex-row items-center justify-between gap-s3 py-s2">
      <Text className="flex-1 text-base text-content">{label}</Text>
      <Switch testID={testID} accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: colors.primary, false: colors.border }} />
    </View>
  )
}
