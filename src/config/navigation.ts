/**
 * config/navigation.ts — the phone tab bar (prototype: Buy · Map · Saved · Sell · Profile) and the
 * top-bar links on wider screens. Labels live in strings/en.ts (S.tabs); paths are App router routes.
 */
import type { IconName } from '../components/ui/Icon'

export type TabDef = { to: string; label: 'buy' | 'map' | 'saved' | 'sell' | 'profile' | 'signIn' | 'staffHome' | 'queue' | 'find'; icon: IconName; end?: boolean }

export const PHONE_TABS: Record<'guest' | 'customer' | 'staff', readonly TabDef[]> = {
  guest: [
    { to: '/', label: 'buy', icon: 'home', end: true },
    { to: '/map', label: 'map', icon: 'map' },
    { to: '/buyer/saved', label: 'saved', icon: 'heart' },
    { to: '/sell', label: 'sell', icon: 'sell' },
    { to: '/login', label: 'signIn', icon: 'user' },
  ],
  customer: [
    { to: '/', label: 'buy', icon: 'home', end: true },
    { to: '/map', label: 'map', icon: 'map' },
    { to: '/buyer/saved', label: 'saved', icon: 'heart' },
    { to: '/sell', label: 'sell', icon: 'sell' },
    { to: '/account', label: 'profile', icon: 'user' },
  ],
  staff: [
    { to: '/staff', label: 'staffHome', icon: 'grid', end: true },
    { to: '/staff/queue', label: 'queue', icon: 'queue' },
    { to: '/admin/find', label: 'find', icon: 'search' },
    { to: '/account', label: 'profile', icon: 'user' },
  ],
}

/** Links shown in the desktop top bar; everything else lives in the menu drawer. */
export const TOP_LINKS: readonly TabDef[] = [
  { to: '/', label: 'buy', icon: 'home', end: true },
  { to: '/map', label: 'map', icon: 'map' },
  { to: '/sell', label: 'sell', icon: 'sell' },
]
