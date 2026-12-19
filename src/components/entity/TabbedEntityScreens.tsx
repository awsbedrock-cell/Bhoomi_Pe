import { useState, type ReactNode } from 'react'
import { Tabs } from '../ui/Tabs'

export type ScreenTab = { id: string; label: ReactNode; render: () => ReactNode }

/** Several entity screens on one page, one per tab. */
export function TabbedEntityScreens({ tabs }: { tabs: ScreenTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id ?? '')
  const current = tabs.find((t) => t.id === active) ?? tabs[0]
  return (
    <div>
      <Tabs items={tabs.map((t) => ({ id: t.id, label: t.label }))} active={current?.id ?? ''} onChange={setActive} />
      {current?.render()}
    </div>
  )
}
