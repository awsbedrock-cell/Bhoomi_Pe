/**
 * Root layout — platform wiring, then the route map. env-setup runs first; saved device storage is read into memory and
 * injected into the shared persist seam; the shared store, session and sign-up draft re-read saved data; then routes render.
 */
import '@mobile/env-setup'
import '../global.css'
import { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { initPersist } from '@shared/lib/persist'
import { reloadFromStorage } from '@shared/store/store'
import { reloadSessionFromStorage } from '@shared/store/session'
import { reloadDraftFromStorage } from '@shared/store/onboarding'
import { hydrateStorage } from '@mobile/lib/platform'
import { colors } from '@mobile/theme/colors'

export default function RootLayout() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    void hydrateStorage().then((adapter) => {
      initPersist(adapter)
      reloadFromStorage()
      reloadSessionFromStorage()
      reloadDraftFromStorage()
      setReady(true)
    })
  }, [])
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {ready ? (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }} />
      ) : (
        <View className="flex-1 items-center justify-center bg-surface">
          <ActivityIndicator color={colors.primary} />
        </View>
      )}
    </SafeAreaProvider>
  )
}
