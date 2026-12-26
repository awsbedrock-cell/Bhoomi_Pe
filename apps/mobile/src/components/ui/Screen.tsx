/** Screen — safe-area page with an optional back link and title, scrolling content, and the phone tab bar. */
import type { ReactNode } from 'react'
import { ScrollView, Text, View, Pressable } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { S } from '@shared/strings/en'
import { Icon } from './Icon'
import { BottomBar } from '../BottomBar'

export function Screen({ title, backTo, children, footer, tabs = true, testID }: { title?: string; backTo?: string; children: ReactNode; footer?: ReactNode; tabs?: boolean; testID?: string }) {
  return (
    <SafeAreaView className="flex-1 bg-surface" edges={['top']}>
      {backTo || title ? (
        <View className="flex-row items-center gap-s2 border-b border-border bg-surface-raised px-s4 py-s3">
          {backTo ? (
            <Pressable accessibilityRole="link" accessibilityLabel={S.common.back} testID="back" onPress={() => (router.canGoBack() ? router.back() : router.replace(backTo as never))} className="p-s1">
              <Icon name="back" color="primary" />
            </Pressable>
          ) : null}
          {title ? <Text accessibilityRole="header" numberOfLines={1} className="flex-1 text-lg font-extrabold text-content">{title}</Text> : null}
        </View>
      ) : null}
      <ScrollView testID={testID} className="flex-1" contentContainerClassName="gap-s4 p-s4 pb-s12" keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {footer ? <View className="gap-s2 border-t border-border bg-surface-raised p-s4">{footer}</View> : null}
      {tabs ? <BottomBar /> : null}
    </SafeAreaView>
  )
}
