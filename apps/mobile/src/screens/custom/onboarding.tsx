/**
 * Sign-up and sign-in screens — the same steps and rules as web (shared store/onboarding + workflows):
 * language → phone (+91) → OTP (10 min, 5 SMS/hour, call fallback, 5 wrong = 15 min lock) → name + terms → buy or sell → whose land.
 * Demo mode: Google and staff sign in directly as demo accounts (config/auth.ts), like the web.
 */
import { useState } from 'react'
import { Image, Pressable, Text, View } from 'react-native'
import { router } from 'expo-router'
import { brand } from '@shared/config/brand'
import { auth } from '@shared/config/auth'
import { imagery } from '@shared/config/imagery'
import { accountSpec, OTP_RULES, TERMS_VERSION } from '@shared/data/account'
import { personas } from '@shared/data/persona'
import { validateField } from '@shared/lib/validation'
import { fill } from '@shared/lib/format'
import { mmss, useNow } from '@shared/lib/clock'
import { S } from '@shared/strings/en'
import { db, useRecord } from '@shared/store/store'
import { sendOtp, updateDraft, useDraft, useOtp, verifyOtp, type SignupDraft } from '@shared/store/onboarding'
import { signInPersona, takeReturnTo, useSession } from '@shared/store/session'
import { createAccountFromSignup, setSignupIntent } from '@shared/store/workflows'
import { imageSource } from '../../lib/images'
import { Screen } from '../../components/ui/Screen'
import { Alert } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Choice, TextField, Toggle } from '../../components/ui/Field'
import { Body, H1, Small } from '../../components/ui/Text'

const go = (p: string) => router.navigate(p as never)
const replace = (p: string) => router.replace(p as never)

function Step({ n, children, title, body, backTo, footer }: { n?: number; children?: React.ReactNode; title: string; body?: string; backTo?: string; footer?: React.ReactNode }) {
  return (
    <Screen backTo={backTo} title={n ? fill(S.onboarding.stepOf, { n, total: 4 }) : undefined} footer={footer} tabs={false}>
      <H1>{title}</H1>
      {body ? <Body className="text-content-subtle">{body}</Body> : null}
      {children}
    </Screen>
  )
}

export function Splash() {
  return (
    <Pressable testID="splash" onPress={() => go('/signup/language')} className="flex-1 items-center justify-center gap-s4 bg-primary p-s8">
      <Image source={imageSource('images/logo.png') ?? { uri: 'logo.png' }} className="h-24 w-24" resizeMode="contain" />
      <Text className="text-4xl font-extrabold text-on-primary">{brand.name}</Text>
      <Text className="text-lg text-on-primary">{S.onboarding.splashTagline}</Text>
      <Text className="mt-s8 font-bold text-on-primary">{S.onboarding.tapToStart}</Text>
    </Pressable>
  )
}

export function Login() {
  const { isGuest, persona } = useSession()
  const done = (personaId: string) => {
    signInPersona(personaId)
    replace(takeReturnTo() || '/dashboard')
  }
  return (
    <Screen testID="login">
      <Image source={imageSource(imagery.login)} className="h-40 w-full rounded-lg" resizeMode="cover" accessibilityIgnoresInvertColors />
      <H1>{S.auth.title}</H1>
      <Body className="text-content-subtle">{S.auth.subtitle}</Body>
      {!isGuest ? <Alert tone="success">{fill(S.auth.signedInAs, { name: persona.label })}</Alert> : null}
      <Button variant="secondary" testID="google-signin" onPress={() => done(auth.demoGooglePersona)}>{S.auth.google}</Button>
      <Button testID="phone-signin" onPress={() => go('/signup/language')}>{S.auth.phone}</Button>
      <Button variant="ghost" testID="staff-signin" onPress={() => done(auth.demoStaffPersona)}>{S.auth.staff}</Button>
      <Small>{S.auth.terms}</Small>
    </Screen>
  )
}

export function StaffSignIn() {
  return <Login />
}

export function SignupLanguage() {
  const draft = useDraft()
  return (
    <Step n={1} title={S.onboarding.languageTitle} body={S.onboarding.languageBody} footer={<Button testID="lang-continue" onPress={() => go('/signup/phone')}>{S.onboarding.continue}</Button>}>
      {brand.languages.map((l, i) => (
        <Choice key={l.code} testID={`lang-${l.code}`} selected={draft.language === l.code} onPress={() => updateDraft({ language: l.code })} label={l.label} hint={i === 0 ? `${l.english} · ${S.onboarding.languageDefault}` : l.english} />
      ))}
    </Step>
  )
}

export function SignupPhone() {
  const draft = useDraft()
  const [mobile, setMobile] = useState(draft.mobile)
  const [error, setError] = useState('')
  const signupsOpen = Boolean(db.all('appSetting')[0]?.signupsOpen ?? true)
  const submit = () => {
    const clean = mobile.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '')
    const err = validateField('mobile', clean, accountSpec.mobile)
    if (err) return setError(err)
    const known = db.all('account').some((a) => a.mobile === clean && a.status !== 'DELETED')
    if (!known && !signupsOpen) return go('/signup/paused')
    updateDraft({ mobile: clean })
    sendOtp(clean, 'SMS')
    go('/signup/otp')
  }
  return (
    <Step n={2} backTo="/signup/language" title={S.onboarding.phoneTitle} body={S.onboarding.phoneBody} footer={<><Button testID="send-code" onPress={submit}>{S.onboarding.sendCode}</Button><Button variant="ghost" onPress={() => go('/')}>{S.onboarding.justPeeking}</Button></>}>
      <TextField testID="signup-mobile" label={S.onboarding.phoneLabel} hint={S.onboarding.phoneHint} keyboard="phone-pad" placeholder="98765 43210" value={mobile} onChange={setMobile} error={error || undefined} />
    </Step>
  )
}

export function SignupOtp() {
  const draft = useDraft()
  const session = useSession()
  const now = useNow()
  const otp = useOtp(draft.mobile, now)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  if (!draft.mobile) {
    return (
      <Step title={S.onboarding.otpTitle} backTo="/signup/phone">
        <Button variant="secondary" onPress={() => go('/signup/phone')}>{S.onboarding.changeNumber}</Button>
      </Step>
    )
  }
  const submit = () => {
    setNotice('')
    const r = verifyOtp(draft.mobile, code)
    if (!r.ok) {
      setCode('')
      if (r.reason === 'FORMAT') return setError(S.onboarding.otpFormat)
      if (r.reason === 'EXPIRED') return setError(fill(S.onboarding.otpExpired, { minutes: OTP_RULES.validityMinutes }))
      if (r.reason === 'LOCKED') return setError('')
      return setError(fill(S.onboarding.otpWrong, { left: r.triesLeft }))
    }
    if (!r.accountId) return go('/signup/name')
    const acc = db.get('account', r.accountId)!
    if (acc.status === 'SUSPENDED') return replace('/signed-out/suspended')
    const journeys = acc.journeys as string[]
    const demo = personas.find((p) => p.accountId === acc.id)
    const role = journeys.includes('SELLER') ? 'SELLER' : journeys.includes('BROKER') ? 'BROKER' : 'BUYER'
    if (demo) session.setPersona(demo.id)
    else session.signInAccount(acc.id, role)
    updateDraft({ name: String(acc.name) })
    if (journeys.length > 1) return replace('/continue-as')
    replace(takeReturnTo() || '/dashboard')
  }
  const resend = (channel: 'SMS' | 'CALL') => {
    setError('')
    const r = sendOtp(draft.mobile, channel)
    if (!r.ok) return setError(r.reason === 'CALL_LIMIT' ? S.onboarding.otpCallLimit : S.onboarding.otpSmsLimit)
    const language = brand.languages.find((l) => l.code === draft.language)?.label ?? draft.language
    setNotice(channel === 'CALL' ? fill(S.onboarding.otpCalling, { mobile: draft.mobile, language }) : S.onboarding.otpResent)
  }
  return (
    <Step
      n={3}
      backTo="/signup/phone"
      title={S.onboarding.otpTitle}
      body={fill(S.onboarding.otpBody, { mobile: draft.mobile, channel: otp.channel === 'CALL' ? S.onboarding.otpChannelCall : S.onboarding.otpChannelSms })}
      footer={
        <>
          <Button testID="verify-otp" disabled={otp.locked} onPress={submit}>{S.onboarding.otpVerify}</Button>
          <View className="flex-row gap-s2">
            <Button variant="ghost" className="flex-1" testID="resend-otp" disabled={otp.locked || otp.sendsLeft === 0} onPress={() => resend('SMS')}>{S.onboarding.otpResend}</Button>
            <Button variant="ghost" className="flex-1" testID="call-otp" disabled={otp.callsLeft === 0} onPress={() => resend('CALL')}>{S.onboarding.otpCall}</Button>
          </View>
        </>
      }
    >
      {otp.locked ? <Alert tone="warning">{fill(S.onboarding.otpLocked, { minutes: otp.lockMinutesLeft })}</Alert> : null}
      {!otp.locked && otp.sendsLeft === 0 ? <Alert tone="warning">{S.onboarding.otpSmsLimit}</Alert> : null}
      {otp.expired && !otp.locked ? <Alert tone="warning">{fill(S.onboarding.otpExpired, { minutes: OTP_RULES.validityMinutes })}</Alert> : null}
      {error ? <Alert tone="danger" testID="otp-error">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}
      <TextField testID="signup-otp" label={S.onboarding.otpLabel} keyboard="number-pad" value={code} onChange={(v) => setCode(v.replace(/\D/g, '').slice(0, OTP_RULES.length))} />
      {!otp.expired && otp.secondsLeft > 0 ? <Small testID="otp-timer">{fill(S.onboarding.otpTimer, { time: mmss(otp.secondsLeft) })}</Small> : null}
      <Small>{S.onboarding.otpDemo}</Small>
    </Step>
  )
}

export function SignupName() {
  const draft = useDraft()
  const session = useSession()
  const [name, setName] = useState(draft.name)
  const [terms, setTerms] = useState(draft.termsAccepted)
  const [error, setError] = useState('')
  const submit = () => {
    const err = validateField('name', name, accountSpec.name)
    if (err) return setError(err)
    if (!terms) return setError(S.onboarding.termsRequired)
    const res = createAccountFromSignup({ name: name.trim(), mobile: draft.mobile, language: draft.language, inviteId: draft.inviteId }, session.actor)
    if (!res.ok) return setError([...res.errors, ...Object.values(res.fieldErrors)].join(' '))
    updateDraft({ name: name.trim(), termsAccepted: true })
    session.signInAccount(res.record.id, 'BUYER')
    replace('/signup/intent')
  }
  return (
    <Step n={4} backTo="/signup/otp" title={S.onboarding.nameTitle} body={S.onboarding.nameBody} footer={<Button testID="create-account" onPress={submit}>{S.onboarding.createAccount}</Button>}>
      <TextField testID="signup-name" label={S.onboarding.nameLabel} value={name} onChange={setName} />
      <Toggle testID="signup-terms" label={fill(S.onboarding.termsLabel, { version: TERMS_VERSION })} value={terms} onChange={setTerms} />
      {error ? <Alert tone="danger" testID="name-error">{error}</Alert> : null}
    </Step>
  )
}

export function SignupIntent() {
  const draft = useDraft()
  const { persona, actor } = useSession()
  const pick = (intent: 'BUY' | 'SELL' | 'SKIP') => {
    updateDraft({ intent: intent === 'SKIP' ? '' : intent })
    if (intent === 'SELL') return go('/signup/land')
    if (persona.accountId) setSignupIntent(persona.accountId, intent, '', actor)
    replace(takeReturnTo() || '/')
  }
  return (
    <Step title={S.onboarding.intentTitle} body={S.onboarding.intentBody} footer={<Button variant="ghost" onPress={() => pick('SKIP')}>{S.onboarding.skip}</Button>}>
      <Choice testID="intent-buy" selected={draft.intent === 'BUY'} onPress={() => pick('BUY')} label={S.onboarding.intentBuy} hint={S.onboarding.intentBuyHint} />
      <Choice testID="intent-sell" selected={draft.intent === 'SELL'} onPress={() => pick('SELL')} label={S.onboarding.intentSell} hint={S.onboarding.intentSellHint} />
    </Step>
  )
}

export function SignupLand() {
  const draft = useDraft()
  const { persona, actor, signInAccount } = useSession()
  const pick = (sellIntent: SignupDraft['sellIntent']) => {
    updateDraft({ sellIntent })
    if (persona.accountId) {
      setSignupIntent(persona.accountId, 'SELL', sellIntent, actor)
      signInAccount(persona.accountId, sellIntent === 'AS_BROKER' ? 'BROKER' : 'SELLER')
    }
    replace(sellIntent === 'AS_BROKER' ? '/sell/broker-area' : '/sell/seller-type')
  }
  return (
    <Step backTo="/signup/intent" title={S.onboarding.landTitle} body={S.onboarding.landBody}>
      <Choice testID="land-own" selected={draft.sellIntent === 'OWN_LAND'} onPress={() => pick('OWN_LAND')} label={S.onboarding.landOwn} hint={S.onboarding.landOwnHint} />
      <Choice testID="land-behalf" selected={draft.sellIntent === 'ON_BEHALF_OF_OWNER'} onPress={() => pick('ON_BEHALF_OF_OWNER')} label={S.onboarding.landBehalf} hint={S.onboarding.landBehalfHint} />
      <Choice testID="land-broker" selected={draft.sellIntent === 'AS_BROKER'} onPress={() => pick('AS_BROKER')} label={S.onboarding.landBroker} hint={S.onboarding.landBrokerHint} />
    </Step>
  )
}

export function SignupPaused() {
  return (
    <Step title={S.onboarding.pausedTitle} body={S.onboarding.pausedBody}>
      <Button variant="secondary" onPress={() => go('/login')}>{S.onboarding.pausedSignIn}</Button>
    </Step>
  )
}

const JOURNEY_HOME: Record<string, string> = { BUYER: '/', SELLER: '/seller', BROKER: '/broker/work' }

export function ContinueAs() {
  const { persona, signInAccount } = useSession()
  const account = useRecord('account', persona.accountId)
  const journeys = (account?.journeys as string[] | undefined) ?? ['BUYER']
  const titles: Record<string, [string, string]> = { BUYER: [S.returning.asBuyer, S.returning.asBuyerHint], SELLER: [S.returning.asSeller, S.returning.asSellerHint], BROKER: [S.returning.asBroker, S.returning.asBrokerHint] }
  return (
    <Step title={S.returning.continueAsTitle} body={fill(S.returning.continueAsBody, { brand: brand.name })}>
      {journeys.map((j) => (
        <Choice key={j} testID={`continue-${j}`} selected={false} label={titles[j]?.[0] ?? j} hint={titles[j]?.[1]} onPress={() => { if (account) signInAccount(account.id, j); replace(takeReturnTo() || JOURNEY_HOME[j] || '/dashboard') }} />
      ))}
    </Step>
  )
}
