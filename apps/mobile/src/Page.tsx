import { createElement, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native'
import { useIsFocused } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { brand } from '@shared/config/brand'
import { t } from '@shared/lib/i18n'
import { makeRenderer } from '@shared/lib/layout'
import { nav } from '@shared/lib/nav'
import { api, matches } from '@shared/store/api'
import { wayOut } from '@shared/store/session'
import { drawnPages, rolesOf, usePage } from '@shared/view/context'
import { unreadFor } from '@shared/view/parts'
import { wordOf } from '@shared/view/text'
import { FrameContext, type Bar, type Dock } from '@mobile/lib/frame'
import { useAddress } from '@mobile/lib/address'
import { components } from './components'
import BottomBar from './components/BottomBar'
import Button from './components/Button'
import EmptyState from './components/EmptyState'
import Icon from './components/Icon'
import Modal from './components/Modal'
import SideMenu from './components/SideMenu'
import { layouts } from './layouts'

const { renderPage } = makeRenderer<ReactNode>({ h: createElement, pages: drawnPages, layouts, components, api, matches })
const ROUND = 'h-11 w-11 items-center justify-center rounded-pill'

/** One page on the phone: bar with the way back and the title, the page, its main button, and the tabs. */
export default function Page({ id }: { id: string }) {
  const { params, path } = useAddress()
  const { page, ctx, state } = usePage(id, params)
  const [told, setTold] = useState<Bar | null>(null)
  const [dock, setDock] = useState<Dock | null>(null)
  const [menu, setMenu] = useState(false)
  const setBar = useCallback((b: Bar | null) => setTold(b), [])
  const frame = useMemo(() => ({ setBar, setDock }), [setBar])
  // Pages below the open one stay alive on a phone; only the open one may send the person to the sign-in.
  const signIn = useIsFocused() && state === 'signIn'
  useEffect(() => {
    if (!signIn) return
    nav.replace(wayOut(path))
  }, [signIn, path])
  const alone = page.layout === 'StepLayout'
  const bar = told ?? { title: t(page.title), back: null, language: false }
  const unread = unreadFor(ctx)
  return (
    <FrameContext.Provider value={frame}>
      <SafeAreaView testID={`page-${id}`} className="flex-1 bg-surface" edges={['top', 'bottom']}>
        <View className="min-h-[56px] flex-row items-center border-b border-border bg-surface px-s2">
          <View className="w-[92px] flex-row">{bar.back ? <Pressable testID="back" role="button" accessibilityLabel={t('Back')} onPress={bar.back} className={ROUND}><Icon name="back" /></Pressable> : <Text accessibilityLabel={brand.name} className="self-center pl-s2 text-base font-extrabold"><Text className="text-logo-blue">{brand.wordmark[0]}</Text><Text className="text-accent-ink">{brand.wordmark[1]}</Text></Text>}</View>
          <Text testID="title" accessibilityRole="header" numberOfLines={2} className="min-w-0 flex-1 text-center text-base font-extrabold text-content">{bar.title}</Text>
          <View className="w-[92px] flex-row justify-end">
            {alone ? null : (
              <>
                {ctx.user.isGuest ? null : <Pressable role="button" accessibilityLabel={unread ? t('Messages, {n} new', { n: unread }) : t('Messages')} onPress={() => nav.go('/notifications')} className={ROUND}><Icon name="bell" />{unread ? <View className="absolute right-2 top-2 h-2.5 w-2.5 rounded-pill bg-danger" /> : null}</Pressable>}
                <Pressable testID="menu" role="button" accessibilityLabel={t('Menu')} onPress={() => setMenu(true)} className={ROUND}><Icon name="menu" /></Pressable>
              </>
            )}
          </View>
        </View>
        <KeyboardAvoidingView behavior="padding" className="flex-1">
          {state === 'ok' ? renderPage(id, ctx) : signIn ? <View className="flex-1" /> : (
            <ScrollView contentContainerClassName="p-s4 pt-s8"><EmptyState icon="shield" title={state === 'missing' ? 'We cannot find this' : 'This page is not for your account'} text={state === 'missing' ? t('It may have been removed, or it belongs to somebody else.') : t('Open to: {roles}', { roles: rolesOf(page).map(wordOf).join(', ') })} label="Go back" onPress={() => nav.back(ctx.user.isStaff ? '/staff' : '/')} /></ScrollView>
          )}
          {dock && state === 'ok' ? <View testID="dock" className="border-t border-border bg-surface px-s4 py-s3"><View className="w-full max-w-[640px] self-center"><Button name="main" label={dock.label} disabled={dock.disabled} onPress={dock.press} /></View></View> : null}
        </KeyboardAvoidingView>
        {alone ? null : <BottomBar ctx={ctx} />}
        <Modal open={menu} title="Menu" onClose={() => setMenu(false)}><SideMenu ctx={ctx} onDone={() => setMenu(false)} /></Modal>
      </SafeAreaView>
    </FrameContext.Provider>
  )
}
