/** store/live-sign-in.ts — signing in against the real platform (ERP_LIVE). Without it the demo rules of store/onboarding.ts count. */
import { hydrateLive, liveAccountId, liveCfg, liveMode, platformOauth, platformSignIn, requestOtp, verifyOtp, type LiveUser } from '../platform/live'
import { signInLive } from './session'
import { db } from './store'

const FAILED = 'Sign in did not work. Please try again.'
export const liveOn = liveMode
export const liveGoogleOn = (): boolean => liveMode && Boolean(liveCfg()?.googleClientId)
const text = (x: unknown) => (x instanceof Error ? x.message : String(x))
/** Empty when it worked, otherwise what went wrong. */
export const liveSend = (mobile: string): Promise<string> => requestOtp(mobile).then(() => '', text)
export const liveCheck = (mobile: string, code: string): Promise<{ ok: true; accountId: string } | { ok: false; error: string }> =>
  verifyOtp(mobile, code).then(() => hydrateLive()).then(() => ({ ok: true as const, accountId: String(db.all('account').find((a) => a.mobile === mobile && a.status !== 'DELETED')?.id ?? '') }), (x: unknown) => ({ ok: false as const, error: text(x) }))
const entered = async (u: LiveUser): Promise<string> => { await hydrateLive(); signInLive(liveAccountId(u), u.role || 'BUYER'); return '' }
export const livePassword = (email: string, password: string): Promise<string> => platformSignIn(email, password).then(entered).catch(() => FAILED)
export const liveGoogle = (credential: string): Promise<string> => platformOauth(credential).then(entered).catch(() => FAILED)
