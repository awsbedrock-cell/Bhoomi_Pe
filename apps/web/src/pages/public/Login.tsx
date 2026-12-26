import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { imagery } from '@shared/config/imagery'
import { auth } from '@shared/config/auth'
import { useSession, signInPersona, signInLive, takeReturnTo } from '@shared/store/session'
import { liveMode, liveCfg, platformSignIn, platformOauth, loadGis, hydrateLive, liveAccountId } from '@shared/platform/live'
import { fill } from '@shared/lib/format'
import { elementById } from '../../lib/dom'
import { S } from '@shared/strings/en'
import { Button, ButtonLink } from '../../components/ui/Button'

/** Sign-in. Live mode (ERP_LIVE set by the host page): real Google (GIS/FedCM) and platform staff login. Demo mode: Google and staff sign in directly as demo accounts. Mobile OTP either way. */
export default function Login() {
  const navigate = useNavigate()
  const { isGuest, persona } = useSession()

  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [staff, setStaff] = useState(liveMode)
  const [busy, setBusy] = useState(false)
  const signedIn = (u: { email: string; role?: string; mobile?: string }) => {
    void hydrateLive().then(() => {
      signInLive(liveAccountId(u), u.role || 'BUYER')
      navigate(takeReturnTo() || '/dashboard')
    })
  }
  const platformDone = () => {
    setErr('')
    setBusy(true)
    platformSignIn(email.trim(), pw)
      .then(signedIn)
      .catch(() => setErr(S.auth.signInFailed))
      .finally(() => setBusy(false))
  }
  /** Real Google sign-in when a client id is configured (live); otherwise sign in directly as the demo Google account. */
  const startGoogle = () => {
    const cid = liveCfg()?.googleClientId
    if (!liveMode || !cid) { pick(auth.demoGooglePersona); return }
    setErr('')
    loadGis().then(() => {
      const g = (globalThis as { google?: { accounts: { id: { initialize: (o: object) => void; prompt: (cb?: (n: { isNotDisplayed?: () => boolean; isSkippedMoment?: () => boolean }) => void) => void; renderButton: (el: HTMLElement, o: object) => void } } } }).google
      if (!g) { setErr(S.auth.signInFailed); return }
      const fallback = () => {
        const host = elementById('gis-btn')
        if (!host) { setErr(S.auth.signInFailed); return }
        host.innerHTML = ''
        g.accounts.id.renderButton(host,
          { theme: 'outline', size: 'large', width: 360 })
      }
      g.accounts.id.initialize({
        client_id: cid,
        use_fedcm_for_prompt: true,
        callback: (r: { credential?: string }) => {
          const cred = String(r?.credential || '')
          if (!cred) { setErr(S.auth.signInFailed); return }
          platformOauth(cred).then(signedIn)
            .catch(() => setErr(S.auth.signInFailed))
        },
      })
      g.accounts.id.prompt((n) => {
        if ((n.isNotDisplayed && n.isNotDisplayed())
            || (n.isSkippedMoment && n.isSkippedMoment()))
          fallback()
      })
    }).catch(() => setErr(S.auth.signInFailed))
  }
  const pick = (id: string) => {
    signInPersona(id)
    navigate(takeReturnTo() || '/dashboard')
  }

  return (
    <div className="-mt-s6 grid min-h-[calc(100vh-180px)] overflow-hidden rounded-lg border border-border bg-surface-raised shadow-pop lg:grid-cols-2">
      <div className="relative hidden min-h-[520px] lg:block">
        <img src={imagery.login} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-overlay/90 via-overlay/40 to-overlay/10" />
        <div className="absolute inset-x-s12 bottom-s12 text-on-ink">
          <span className="mb-s4 block h-px w-16 bg-accent" aria-hidden="true" />
          <p className="font-display text-3xl leading-snug">{S.auth.quote}</p>
          <p className="mt-s4 text-sm text-accent-ink">{fill(S.auth.quoteBy, { brand: brand.name })}</p>
        </div>
      </div>

      <div className="flex flex-col justify-center px-s6 py-s12 sm:px-s12">
        <div className="mx-auto w-full max-w-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-content-subtle">{brand.name}</p>
          <h1 className="mt-s2 font-display text-4xl font-extrabold tracking-tight text-content">{S.auth.title}</h1>
          <p className="mt-s3 text-content-subtle">{S.auth.subtitle}</p>

          {!isGuest ? (
            <div className="mt-s8 space-y-s3 rounded-lg border border-accent/40 bg-accent-soft/40 p-s4">
              <p className="text-sm text-content">{fill(S.auth.signedInAs, { name: persona.label })}</p>
              <ButtonLink to="/dashboard" variant="primary" className="w-full">
                {S.auth.goDashboard}
              </ButtonLink>
            </div>
          ) : null}

          <div className="mt-s8 space-y-s3">
            {liveMode && staff ? (
              <div className="space-y-s3">
                <input type="email" value={email} placeholder={S.auth.platformEmail} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-md border border-border bg-surface px-s4 py-3 text-sm text-content" data-testid="platform-email" />
                <input type="password" value={pw} placeholder={S.auth.platformPassword} onChange={(e) => setPw(e.target.value)} className="w-full rounded-md border border-border bg-surface px-s4 py-3 text-sm text-content" data-testid="platform-password" />
                {err ? <p className="text-xs text-bad">{err}</p> : null}
                <Button variant="primary" className="w-full py-3 text-base" onClick={platformDone} disabled={busy} data-testid="platform-signin">{S.auth.platformSignIn}</Button>
                <p className="text-center text-xs text-content-subtle">{S.auth.platformOr}</p>
              </div>
            ) : null}
            <div id="gis-btn" className="w-full">
              <Button variant="secondary" className="w-full py-3 text-base" onClick={startGoogle} data-testid="google-signin">
                <span className="flex h-6 w-6 items-center justify-center rounded-pill border border-border font-display text-sm text-primary" aria-hidden="true">
                  G
                </span>
                {S.auth.google}
              </Button>
            </div>
            <div className="flex items-center gap-s3 text-xs text-content-subtle">
              <span className="h-px flex-1 bg-border" />
              {S.auth.or}
              <span className="h-px flex-1 bg-border" />
            </div>
            <ButtonLink to="/signup" variant="primary" className="w-full py-3 text-base">
              {S.auth.phone}
            </ButtonLink>
            <button type="button" onClick={() => (liveMode ? setStaff(true) : pick(auth.demoStaffPersona))} data-testid="staff-signin" className="w-full text-center text-sm text-content-subtle underline-offset-4 hover:text-primary hover:underline">
              {S.auth.staff}
            </button>
          </div>

          <p className="mt-s8 text-sm text-content-subtle">
            {fill(S.auth.newHere, { brand: brand.name })}{' '}
            <Link to="/signup" className="font-semibold text-primary hover:underline">
              {S.auth.createAccount}
            </Link>
          </p>
          <p className="mt-s4 text-xs text-content-subtle">{S.auth.terms}</p>
        </div>
      </div>

    </div>
  )
}
