import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { brand } from '../../config/brand'
import { imagery } from '../../config/imagery'
import { personas } from '../../data/persona'
import { useSession, signInPersona, signInLive, takeReturnTo } from '../../store/session'
import { liveMode, liveCfg, platformSignIn, platformOauth, loadGis, hydrateLive, liveAccountId } from '../../platform/live'
import { fill } from '../../lib/format'
import { S } from '../../strings/en'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'

/** Sign-in: Google (demo chooser until OAuth is configured), mobile OTP, or staff company login. */
export default function Login() {
  const navigate = useNavigate()
  const { isGuest, persona } = useSession()
  const [chooser, setChooser] = useState(false)
  const google = personas.filter((p) => p.email)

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
  /** Real Google sign-in when a client id is configured (live); the persona chooser remains the demo path. */
  const startGoogle = () => {
    const cid = liveCfg()?.googleClientId
    if (!liveMode || !cid) { setChooser(true); return }
    setErr('')
    loadGis().then(() => {
      const g = (globalThis as { google?: { accounts: { id: { initialize: (o: object) => void; prompt: (cb?: (n: { isNotDisplayed?: () => boolean; isSkippedMoment?: () => boolean }) => void) => void; renderButton: (el: HTMLElement, o: object) => void } } } }).google
      if (!g) { setErr(S.auth.signInFailed); return }
      const fallback = () => {
        const host = document.getElementById('gis-btn')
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
      g.accounts.id.prompt((n: any) => {
        if ((n.isNotDisplayed && n.isNotDisplayed())
            || (n.isSkippedMoment && n.isSkippedMoment()))
          fallback()
      })
    }).catch(() => setErr(S.auth.signInFailed))
  }
  const pick = (id: string) => {
    signInPersona(id)
    setChooser(false)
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
          <p className="mt-s4 text-sm text-accent">{fill(S.auth.quoteBy, { brand: brand.name })}</p>
        </div>
      </div>

      <div className="flex flex-col justify-center px-s6 py-s12 sm:px-s12">
        <div className="mx-auto w-full max-w-sm">
          <p className="font-display text-sm italic text-accent">{brand.name}</p>
          <h1 className="mt-s2 font-display text-4xl font-medium text-content">{S.auth.title}</h1>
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
            <button type="button" onClick={() => (liveMode ? setStaff(true) : setChooser(true))} className="w-full text-center text-sm text-content-subtle underline-offset-4 hover:text-primary hover:underline">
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

      <Modal open={chooser} title={S.auth.chooserTitle} onClose={() => setChooser(false)}>
        <p className="mb-s4 text-sm text-content-subtle">{S.auth.chooserBody}</p>
        <ul className="divide-y divide-border overflow-hidden rounded-md border border-border">
          {google.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => pick(p.id)} className="flex w-full items-center gap-s3 px-s4 py-s3 text-left hover:bg-muted" data-testid={`account-${p.id}`}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill bg-primary font-display text-sm text-on-primary">{p.label.charAt(0)}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-content">{p.label}</span>
                  <span className="block truncate text-xs text-content-subtle">{p.email}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  )
}
