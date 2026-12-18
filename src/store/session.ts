/**
 * store/session.ts — who is "signed in" on this static site (a demo persona), theme and guest session.
 */
import { useSyncExternalStore } from 'react'
import { persist } from '../lib/persist'
import { personas, type Persona } from '../data/persona'
import { db, type Actor } from './store'
import { promoteGuestSaves } from './workflows'

const findBy = (key: 'seller' | 'broker', accountId: string) => db.all(key).find((r) => r.accountId === accountId)?.id ?? ''

/** `signedInAccountId` is set when someone signs up or signs in through the flow instead of picking a demo persona. */
export type Session = { personaId: string; dark: boolean; guestSessionId: string; signedInAccountId: string }

const KEY = 'session'
const initial: Session = persist.get<Session>(KEY, {
  personaId: 'per-guest',
  dark: false,
  guestSessionId: `gs-${Date.now().toString(36)}`,
  signedInAccountId: '',
})

let session: Session = initial
const listeners = new Set<() => void>()

function set(patch: Partial<Session>) {
  const wasGuest = session.personaId === 'per-guest' && !session.signedInAccountId
  session = { ...session, ...patch }
  const p = personas.find((x) => x.id === session.personaId)
  const accountId = session.signedInAccountId || p?.accountId || ''
  if (wasGuest && accountId) promoteGuestSaves(session.guestSessionId, accountId, { role: p?.role ?? 'BUYER', label: p?.label ?? '', id: accountId })
  persist.set(KEY, session)
  for (const l of listeners) l()
}

/** Sign in as a demo persona (used by the Google demo chooser and the persona switcher). */
export function signInPersona(personaId: string): void {
  set({ personaId, signedInAccountId: '' })
}

export function signOut(): void {
  set({ personaId: 'per-guest', signedInAccountId: '' })
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useSession() {
  const s = useSyncExternalStore(subscribe, () => session)
  const base: Persona = personas.find((p) => p.id === s.personaId) ?? personas[0]
  const persona: Persona = s.signedInAccountId ? { ...base, accountId: s.signedInAccountId, sellerId: findBy('seller', s.signedInAccountId), brokerId: findBy('broker', s.signedInAccountId), label: String(db.get('account', s.signedInAccountId)?.name ?? base.label) } : base
  const actor: Actor = { role: persona.role, label: persona.label, id: persona.employeeId || persona.accountId }
  return {
    ...s,
    persona,
    actor,
    isGuest: persona.role === 'GUEST',
    isStaff: !['GUEST', 'BUYER', 'SELLER', 'BROKER'].includes(persona.role),
    setPersona: (personaId: string) => set({ personaId, signedInAccountId: '' }),
    /** Sign in as a real account (from the sign-up flow) under the demo persona of its journey. */
    signInAccount: (accountId: string, role: string) => {
      const p = personas.find((x) => x.role === role) ?? personas[1]
      set({ personaId: p.id, signedInAccountId: accountId })
    },
    setDark: (dark: boolean) => set({ dark }),
  }
}
