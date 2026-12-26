import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Tabs } from '../ui/Tabs'

export type ScreenTab = { id: string; label: ReactNode; render: () => ReactNode; /** Route of this tab — every tab is a real route in the App router. */ path: string }

/** Several entity screens on one page, one per tab. Each tab is its own route, so the URL decides the tab. */
export function TabbedEntityScreens({ tabs }: { tabs: ScreenTab[] }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const current = [...tabs].sort((a, b) => b.path.length - a.path.length).find((t) => pathname === t.path || pathname.startsWith(`${t.path}/`)) ?? tabs[0]
  return (
    <div>
      <Tabs items={tabs.map((t) => ({ id: t.id, label: t.label }))} active={current?.id ?? ''} onChange={(id) => navigate(tabs.find((t) => t.id === id)?.path ?? tabs[0].path)} />
      {current?.render()}
    </div>
  )
}
