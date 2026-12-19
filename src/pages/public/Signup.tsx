import { useState } from 'react'
import { brand } from '../../config/brand'
import { OTP_RULES, SELL_INTENTS } from '../../data/account'
import { persist } from '../../lib/persist'
import { takeReturnTo } from '../../store/session'
import { personas } from '../../data/persona'
import { db } from '../../store/store'
import { useSession } from '../../store/session'
import { completeSignup } from '../../store/workflows'
import { liveMode, requestOtp, verifyOtp as otpVerify, hydrateLive } from '../../platform/live'
import { validateField } from '../../lib/validation'
import { accountSpec } from '../../data/account'
import { fill } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button, ButtonLink } from '../../components/ui/Button'
import { CheckboxField, TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'
import { Stepper } from '../../components/ui/Stepper'

type Step = 'language' | 'phone' | 'otp' | 'name' | 'intent' | 'done'
const ORDER: Step[] = ['language', 'phone', 'otp', 'name', 'intent']
const SELL_LABELS: Record<string, string> = { OWN_LAND: S.signup.sellOwn, ON_BEHALF_OF_OWNER: S.signup.sellOnBehalf, AS_BROKER: S.signup.sellBroker }

/** Sign-up order: language → phone → OTP → name → intent (User Onboarding PD-018). */
export default function Signup() {
  const session = useSession()
  const [step, setStep] = useState<Step>('language')
  const [language, setLanguage] = useState('EN')
  const [mobile, setMobile] = useState('')
  const [otp, setOtp] = useState('')
  const [wrong, setWrong] = useState(0)
  const [sends, setSends] = useState(1)
  const [calls, setCalls] = useState(0)
  const [notice, setNotice] = useState('')
  const [name, setName] = useState('')
  const [intent, setIntent] = useState('')
  const [sellIntent, setSellIntent] = useState('')
  const [terms, setTerms] = useState(false)
  const [error, setError] = useState('')
  const [welcome, setWelcome] = useState('')
  const [journey, setJourney] = useState('')
  const [returnTo] = useState(() => persist.get<string>('returnTo', ''))

  const [busy, setBusy] = useState(false)
  const locked = wrong >= OTP_RULES.maxWrongTries
  const go = (s: Step) => {
    setError('')
    setStep(s)
  }

  const signInAs = (accountId: string, role: string) => {
    const demo = personas.find((x) => x.accountId === accountId)
    if (demo) session.setPersona(demo.id)
    else session.signInAccount(accountId, role)
  }

  const verifyOtp = () => {
    if (locked) return
    if (!new RegExp(`^\\d{${OTP_RULES.length}}$`).test(otp) || /^0+$/.test(otp)) {
      setWrong((w) => w + 1)
      setError(fill(S.signup.otpWrong, { left: Math.max(0, OTP_RULES.maxWrongTries - wrong - 1) }))
      return
    }
    if (liveMode) {
      setBusy(true)
      otpVerify(mobile, otp).then(async () => {
        await hydrateLive()
        const local = mobile.replace(/\D/g, '').slice(-10)
        const acct = db.all('account').find((a) => a.mobile === local)
        if (acct) {
          setWelcome(fill(S.signup.existingAccount, { name: acct.name }))
          const js = acct.journeys as string[]
          const jr = js.includes('SELLER') ? 'SELLER' : js.includes('BROKER') ? 'BROKER' : 'BUYER'
          signInAs(acct.id, jr)
          setJourney(jr)
          go('done')
          return
        }
        go('name')
      }).catch((x: unknown) => {
        setWrong((w) => w + 1)
        setError(String(x instanceof Error ? x.message : x))
      }).finally(() => setBusy(false))
      return
    }
    const existing = db.all('account').find((a) => a.mobile === mobile.replace(/\D/g, '').slice(-10))
    if (existing) {
      setWelcome(fill(S.signup.existingAccount, { name: existing.name }))
      const js = existing.journeys as string[]
      signInAs(existing.id, js.includes('SELLER') ? 'SELLER' : js.includes('BROKER') ? 'BROKER' : 'BUYER')
      setJourney(js.includes('SELLER') ? 'SELLER' : js.includes('BROKER') ? 'BROKER' : 'BUYER')
      go('done')
      return
    }
    go('name')
  }

  const finish = () => {
    if (!terms) return setError(S.signup.termsRequired)
    const res = completeSignup({ name, mobile: mobile.replace(/\D/g, '').slice(-10), language, intent, sellIntent }, session.actor)
    if (!res.ok) return setError([...res.errors, ...Object.values(res.fieldErrors)].join(' '))
    const j = intent === 'SELL' ? (sellIntent === 'AS_BROKER' ? 'BROKER' : 'SELLER') : 'BUYER'
    setJourney(j)
    signInAs(res.record.id, j)
    go('done')
  }

  const steps = ORDER.map((s, i) => ({ id: s, label: [S.signup.stepLanguage, S.signup.stepPhone, S.signup.stepOtp, S.signup.stepName, S.signup.stepIntent][i], state: (step === 'done' || ORDER.indexOf(step) > i ? 'done' : step === s ? 'current' : 'todo') as 'done' | 'current' | 'todo' }))

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={S.signup.title} subtitle={S.signup.subtitle} />
      <Card className="mb-s6">
        <Stepper steps={steps} />
      </Card>
      <Card>
        {error ? (
          <div className="mb-s4">
            <Alert tone="danger">{error}</Alert>
          </div>
        ) : null}

        {step === 'language' ? (
          <div className="space-y-s4">
            <h2 className="font-semibold text-content">{S.signup.stepLanguage}</h2>
            <div className="grid gap-s2 sm:grid-cols-3">
              {brand.languages.map((l) => (
                <Button key={l.code} variant={language === l.code ? 'primary' : 'secondary'} onClick={() => setLanguage(l.code)}>
                  {l.label}
                </Button>
              ))}
            </div>
            <div className="flex justify-end">
              <Button onClick={() => go('phone')}>{S.common.next}</Button>
            </div>
          </div>
        ) : null}

        {step === 'phone' ? (
          <form
            className="space-y-s4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              const err = validateField('mobile', mobile, accountSpec.mobile)
              if (err) return setError(err)
              if (liveMode) {
                setBusy(true)
                requestOtp(mobile)
                  .then(() => go('otp'))
                  .catch((x: unknown) => setError(String(x instanceof Error ? x.message : x)))
                  .finally(() => setBusy(false))
              } else go('otp')
            }}
          >
            <TextField id="signup-mobile" label={S.signup.stepPhone} hint={S.signup.phoneHint} type="tel" inputMode="tel" value={mobile} onChange={setMobile} required />
            <div className="flex justify-between">
              <Button variant="ghost" onClick={() => go('language')}>
                {S.common.back}
              </Button>
              <Button type="submit" disabled={busy}>{S.signup.sendOtp}</Button>
            </div>
          </form>
        ) : null}

        {step === 'otp' ? (
          <form
            className="space-y-s4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              verifyOtp()
            }}
          >
            <Alert tone="info">{fill(S.signup.otpSent, { mobile, minutes: OTP_RULES.validityMinutes })}</Alert>
            {liveMode ? null : <p className="text-xs text-content-subtle">{S.signup.otpDemoHint}</p>}
            {notice ? <Alert tone="success">{notice}</Alert> : null}
            {sends >= OTP_RULES.maxSendsPerHour ? <p className="text-xs text-warning">{S.signup.sendLimit}</p> : null}
            {locked ? <Alert tone="warning">{fill(S.signup.otpLocked, { minutes: OTP_RULES.lockMinutes })}</Alert> : null}
            <TextField id="signup-otp" label={S.signup.stepOtp} inputMode="numeric" value={otp} onChange={setOtp} disabled={locked} required />
            <div className="flex flex-wrap justify-between gap-s2">
              <Button variant="ghost" onClick={() => go('phone')}>
                {S.common.back}
              </Button>
              <div className="flex gap-s2">
                <Button
                  variant="ghost"
                  disabled={sends >= OTP_RULES.maxSendsPerHour}
                  onClick={() => {
                    if (liveMode) {
                      setBusy(true)
                      requestOtp(mobile)
                        .then(() => {
                          setSends((n) => n + 1)
                          setNotice(fill(S.signup.resent, { mobile }))
                        })
                        .catch((x: unknown) => setError(String(x instanceof Error ? x.message : x)))
                        .finally(() => setBusy(false))
                    } else {
                      setSends((n) => n + 1)
                      setNotice(fill(S.signup.resent, { mobile }))
                    }
                  }}
                >
                  {S.signup.resend}
                </Button>
                {sends > 1 ? (
                  <Button
                    variant="secondary"
                    disabled={calls >= OTP_RULES.maxCallsPerHour}
                    onClick={() => {
                      setCalls((n) => n + 1)
                      setNotice(fill(S.signup.calling, { mobile, language: brand.languages.find((l) => l.code === language)?.label ?? language, left: OTP_RULES.maxCallsPerHour - calls - 1 }))
                    }}
                  >
                    {S.signup.verificationCall}
                  </Button>
                ) : null}
                <Button type="submit" disabled={locked || busy}>
                  {S.signup.verify}
                </Button>
              </div>
            </div>
          </form>
        ) : null}

        {step === 'name' ? (
          <form
            className="space-y-s4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              const err = validateField('name', name, accountSpec.name)
              if (err) return setError(err)
              go('intent')
            }}
          >
            <TextField id="signup-name" label={S.signup.stepName} hint={S.signup.nameHint} value={name} onChange={setName} required />
            <div className="flex justify-end">
              <Button type="submit">{S.common.next}</Button>
            </div>
          </form>
        ) : null}

        {step === 'intent' ? (
          <div className="space-y-s4">
            <h2 className="font-semibold text-content">{S.signup.stepIntent}</h2>
            <div className="grid gap-s2 sm:grid-cols-3">
              <Button variant={intent === 'BUY' ? 'primary' : 'secondary'} onClick={() => setIntent('BUY')}>
                {S.signup.intentBuy}
              </Button>
              <Button variant={intent === 'SELL' ? 'primary' : 'secondary'} onClick={() => setIntent('SELL')}>
                {S.signup.intentSell}
              </Button>
              <Button variant={intent === 'SKIP' ? 'primary' : 'secondary'} onClick={() => setIntent('SKIP')}>
                {S.signup.intentSkip}
              </Button>
            </div>
            {intent === 'SELL' ? (
              <div className="space-y-s2">
                <p className="text-sm font-medium text-content">{S.signup.whoseLand}</p>
                {SELL_INTENTS.map((si) => (
                  <Button key={si} variant={sellIntent === si ? 'primary' : 'secondary'} className="w-full justify-start" onClick={() => setSellIntent(si)}>
                    {SELL_LABELS[si]}
                  </Button>
                ))}
              </div>
            ) : null}
            <CheckboxField id="signup-terms" label={S.signup.terms} checked={terms} onChange={setTerms} />
            <div className="flex justify-end">
              <Button onClick={finish} disabled={!intent || (intent === 'SELL' && !sellIntent)}>
                {S.common.submit}
              </Button>
            </div>
          </div>
        ) : null}

        {step === 'done' ? (
          <div className="space-y-s4">
            <Alert tone="success">{welcome || S.signup.done}</Alert>
            <div className="flex flex-wrap gap-s2">
              {returnTo ? (
                <ButtonLink to={returnTo} onClick={() => takeReturnTo()}>
                  {S.signup.continueAction}
                </ButtonLink>
              ) : null}
              {journey === 'SELLER' ? <ButtonLink to="/seller">{S.signup.goSeller}</ButtonLink> : null}
              {journey === 'BROKER' ? <ButtonLink to="/broker">{S.signup.goBroker}</ButtonLink> : null}
              <ButtonLink to="/search" variant={journey === 'BUYER' ? 'primary' : 'secondary'}>
                {S.signup.goBuyer}
              </ButtonLink>
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  )
}
