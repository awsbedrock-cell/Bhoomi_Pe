/**
 * Root layout — platform wiring, then the pages. env-setup runs first; saved device storage is read into memory and
 * injected into the shared persist seam; the shared store, session, language and drafts re-read saved data; then pages render.
 */
import '@mobile/env-setup'
import '../global.css'
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { router, Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { env } from '@shared/config/env'
import { reloadClock } from '@shared/lib/clock'
import { setDevice } from '@shared/lib/device'
import { reloadLanguage } from '@shared/lib/i18n'
import { setNavigator } from '@shared/lib/nav'
import { initPersist } from '@shared/lib/persist'
import { reloadDrafts } from '@shared/store/draft'
import { reloadDraftFromStorage } from '@shared/store/onboarding'
import { reloadSessionFromStorage } from '@shared/store/session'
import { reloadFromStorage } from '@shared/store/store'
import Loader from '@mobile/components/Loader'
import { hydrateStorage, openExternal, shareText, webOrigin, takePhoto, takeVideo } from '@mobile/lib/platform'
import { colors } from '@mobile/theme/colors'

setNavigator({
  go: (to) => router.push(to as never),
  replace: (to) => router.replace(to as never),
  back: (to) => (router.canGoBack() ? router.back() : router.replace(to as never)),
})
setDevice({ copy: (text) => shareText(text), open: (url) => void openExternal(url), save: (name, text) => void shareText(text, name), origin: () => (env.publicBaseUrl ? `${env.publicBaseUrl}/#` : webOrigin()), pickPhoto: takePhoto, pickVideo: takeVideo })

export default function RootLayout() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    void hydrateStorage().then((adapter) => {
      initPersist(adapter)
      // Something asked for the time while loading, before the phone's storage was read.
      reloadClock()
      reloadFromStorage()
      reloadSessionFromStorage()
      reloadLanguage()
      reloadDraftFromStorage()
      reloadDrafts()
      setReady(true)
    })
  }, [])
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {ready ? <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }} /> : <View className="flex-1 justify-center bg-surface"><Loader /></View>}
    </SafeAreaProvider>
  )
}
