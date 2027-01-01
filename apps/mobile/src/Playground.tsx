import { createElement, type ReactNode } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { useLanguage } from '@shared/lib/i18n'
import { makeRenderer } from '@shared/lib/layout'
import { pages } from '@shared/pages'
import { playground } from '@shared/playground'
import { api, matches } from '@shared/store/api'
import { useSession } from '@shared/store/session'
import { pageOf, viewUser } from '@shared/view/context'
import type { Ctx } from '@shared/view/types'
import { useQuery } from '@mobile/lib/address'
import { components } from './components'
import { layouts } from './layouts'

const { renderBlock } = makeRenderer<ReactNode>({ h: createElement, pages, layouts, components, api, matches })
/** Every part on its own, with examples. `?only=Badge` shows one. */
export default function Playground() {
  useSession()
  useLanguage()
  const only = useQuery('only')
  const ctx = (params: Record<string, string> = {}): Ctx => ({ params, user: viewUser(), page: pageOf('home-and-search') })
  return (
    <ScrollView className="flex-1 bg-surface" contentContainerClassName="gap-s8 p-s4">
      <Text accessibilityRole="header" className="text-2xl font-extrabold text-content">Components</Text>
      {Object.entries(playground).filter(([name]) => !only || name === only).map(([name, examples]) => (
        <View key={name} testID={`component-${name}`} className="gap-s4">
          <Text accessibilityRole="header" className="text-xl font-bold text-content">{name}</Text>
          {examples.map((e) => <View key={e.name} className="gap-s2"><Text className="text-sm text-content-subtle">{e.name}</Text><View className={name === 'VideoFeed' ? 'h-[520px]' : ''}>{renderBlock(e.block, ctx(e.params))}</View></View>)}
        </View>
      ))}
    </ScrollView>
  )
}
