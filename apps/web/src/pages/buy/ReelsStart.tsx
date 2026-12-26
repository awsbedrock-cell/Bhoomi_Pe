import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { persist } from '@shared/lib/persist'
import { S } from '@shared/strings/en'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { TextArea } from '../../components/ui/Field'

export const REEL_PREF_KEY = 'reels:pref'
export type ReelPref = { text: string; district: string; budget: string }

/** Before the first reel the app asks what the person is after in one text (Trust Content — reels). */
export default function ReelsStart() {
  const navigate = useNavigate()
  const [text, setText] = useState(persist.get<ReelPref>(REEL_PREF_KEY, { text: '', district: '', budget: '' }).text)
  return (
    <OnboardingFrame title={S.buy.reelsStartTitle} body={S.buy.reelsStartBody} footer={<Button className="w-full" disabled={text.trim().length < 3} onClick={() => {
      persist.set<ReelPref>(REEL_PREF_KEY, { text, district: '', budget: /\d/.test(text) ? text.match(/\d[\d,.]*\s*(lakh|lac|crore|cr|l)?/i)?.[0] ?? '' : '' })
      navigate('/reels/questions')
    }}>{S.buy.reelsStartGo}</Button>}>
      <TextArea id="reel-pref" label={S.buy.reelsStartTitle} placeholder={S.buy.reelsStartPlaceholder} value={text} onChange={setText} />
    </OnboardingFrame>
  )
}
