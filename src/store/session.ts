/**
 * store/session.ts — who is "signed in" on this static site (a demo persona), theme and guest session.
 */
import { useSyncExternalStore } from 'react'
import { persist } from '../lib/persist'
import { personas, type Persona } from '../data/persona'
import { SESSION_HOURS } from '../data/account'
import { db, type Actor } from './store'
import { promoteGuestSaves } from './workflows'
import { nowIso, nowMs } from '../lib/clock'
import { humanize } from '../lib/format'

const findBy = (key: 'seller' | 'broker', accountId: string) => db.all(key).find((r) => r.accountId === accountId)?.id ?? ''

/** `signedInAccountId` is set when someone signs up or signs in through the flow instead of picking a demo persona. */
export type Session = { personaId: string; dark: boolean; guestSessionId: string; signedInAccountId: string; signedInAt: string; signedInEmployeeId?: string }

const KEY = 'session'
const initial: Session = persist.get<Session>(KEY, {
  personaId: 'per-guest',
  dark: false,
  guestSessionId: `gs-${nowMs().toString(36)}`,
  signedInAccountId: '',
  signedInAt: '',
})

const CUSTOMER_ROLES = ['GUEST', 'BUYER', 'SELLER', 'BROKER']

/**
 * On load: a session past its length (30 days customers, 12 hours staff) or of a suspended / deleted account
 * starts signed out (User Onboarding PD-028, PD-020).
 */
function expired(s: Session): boolean {
  const p = personas.find((x) => x.id === s.personaId)
  if (!p || p.role === 'GUEST') return false
  const hours = CUSTOMER_ROLES.includes(p.role) ? SESSION_HOURS.customer : SESSION_HOURS.staff
  const since = Date.parse(s.signedInAt)
  const tooOld = !Number.isNaN(since) && nowMs() - since > hours * 3_600_000
  const accountId = s.signedInAccountId || p.accountId
  const blocked = accountId ? ['SUSPENDED', 'DELETED'].includes(String(db.get('account', accountId)?.status ?? '')) : false
  const employee = p.employeeId ? db.get('employee', p.employeeId) : undefined
  const deactivated = employee ? employee.status === 'DEACTIVATED' : false
  return tooOld || blocked || deactivated
}

let session: Session = expired(initial) ? { ...initial, personaId: 'per-guest', signedInAccountId: '', signedInAt: '' } : initial
const listeners = new Set<() => void>()

/** Re-read the saved session once an asynchronous storage backend is ready (mobile). See store.reloadFromStorage. */
export function reloadSessionFromStorage(): void {
  const saved = persist.get<Session>(KEY, initial)
  session = expired(saved) ? { ...saved, personaId: 'per-guest', signedInAccountId: '', signedInAt: '' } : saved
  for (const l of listeners) l()
}

function set(patch: Partial<Session>) {
  const wasGuest = session.personaId === 'per-guest' && !session.signedInAccountId
  const signingIn = ('personaId' in patch && patch.personaId !== 'per-guest') || Boolean(patch.signedInAccountId)
  session = { ...session, ...patch, ...(signingIn ? { signedInAt: nowIso() } : 'personaId' in patch ? { signedInAt: '' } : {}) }
  const p = personas.find((x) => x.id === session.personaId)
  const accountId = session.signedInAccountId || p?.accountId || ''
  if (wasGuest && accountId) promoteGuestSaves(session.guestSessionId, accountId, { role: p?.role ?? 'BUYER', label: p?.label ?? '', id: accountId })
  persist.set(KEY, session)
  for (const l of listeners) l()
}

/** Sign in as a demo persona (used by the direct demo Google/staff login and the persona switcher). */
export function signInPersona(personaId: string): void {
  set({ personaId, signedInAccountId: '', signedInEmployeeId: '' })
}
/** An approved external field agent signs in with the number they asked with (User Onboarding FR-008). */
export function signInAgent(employeeId: string): void {
  set({ personaId: 'per-field', signedInAccountId: '', signedInEmployeeId: employeeId })
}

/** Platform sign-in: engine role -> the demo persona of that role; accountId resolved by the caller from hydrated rows. */
export function signInLive(accountId: string, role: string): void {
  const p = personas.find((x) => x.role === role) ?? personas[1]
  set({ personaId: p.id, signedInAccountId: accountId, signedInEmployeeId: '' })
}

/** Where a guest was when sign-in interrupted an action; they go back there first (User Onboarding PD-018, US-008). */
export function setReturnTo(path: string): void {
  persist.set('returnTo', path)
}
export function takeReturnTo(): string {
  const p = persist.get<string>('returnTo', '')
  persist.remove('returnTo')
  return p
}

export const returnPath = (): string => persist.get<string>('returnTo', '')

export function setDark(dark: boolean): void {
  set({ dark })
}

/** `to` is the page that says why; the page that is open now would otherwise ask to sign in again. */
export function signOut(to = ''): void {
  persist.remove('returnTo')
  leaving = { to, at: Date.now() }
  set({ personaId: 'per-guest', signedInAccountId: '' })
}
let leaving = { to: '', at: 0 }
/** Where a page goes that the person may not see: the sign-in, or the page they were sent to on signing out. */
export function wayOut(path: string): string {
  if (leaving.to && Date.now() - leaving.at < 2000) return leaving.to
  setReturnTo(path)
  return /^\/(staff|admin|field)(\/|$)/.test(path) ? '/staff/sign-in' : '/login'
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Who is using the site now, also outside a component. */
export function currentPersona(s: Session = session): Persona {
  const base: Persona = personas.find((p) => p.id === s.personaId) ?? personas[0]
  // The team comes from the employee record, so a change of team counts at once.
  const staff = db.get('employee', s.signedInEmployeeId || base.employeeId)
  const role = staff?.role ? staff.role as Persona['role'] : base.role
  if (s.signedInEmployeeId) return { ...base, role, employeeId: s.signedInEmployeeId, label: `${String(staff?.name ?? '')} — ${humanize(role)}` }
  return s.signedInAccountId ? { ...base, accountId: s.signedInAccountId, sellerId: findBy('seller', s.signedInAccountId), brokerId: findBy('broker', s.signedInAccountId), label: String(db.get('account', s.signedInAccountId)?.name ?? base.label) } : { ...base, role }
}
export function currentActor(): Actor {
  const p = currentPersona()
  return { role: p.role, label: p.label, id: p.employeeId || p.accountId }
}
export const currentSession = (): Session => session

export function useSession() {
  const s = useSyncExternalStore(subscribe, () => session)
  const persona = currentPersona(s)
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
