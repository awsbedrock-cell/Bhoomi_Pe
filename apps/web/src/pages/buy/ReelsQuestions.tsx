import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { persist } from '@shared/lib/persist'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { useRows } from '@shared/store/store'
import { OnboardingFrame } from '../../components/onboarding/OnboardingFrame'
import { Button } from '../../components/ui/Button'
import { SelectField, TextField } from '../../components/ui/Field'
import { REEL_PREF_KEY, type ReelPref } from './ReelsStart'

/** A follow-up question for something the description did not say (district or budget). */
export default function ReelsQuestions() {
  const navigate = useNavigate()
  const pref = persist.get<ReelPref>(REEL_PREF_KEY, { text: '', district: '', budget: '' })
  const districts = useRows('geography').filter((g) => g.type === 'DISTRICT')
  const known = districts.find((d) => pref.text.toLowerCase().includes(String(d.name).toLowerCase()))
  const [district, setDistrict] = useState(known?.id ?? pref.district)
  const [budget, setBudget] = useState(pref.budget)
  if (!pref.text) return <Navigate to="/reels/start" replace />
  if (known && pref.budget) {
    persist.set<ReelPref>(REEL_PREF_KEY, { ...pref, district: known.id })
    return <Navigate to="/reels" replace />
  }
  const missing = [!known && S.buy.reelsQPlace, !pref.budget && S.buy.reelsQBudget].filter(Boolean).join(' · ')
  return (
    <OnboardingFrame backTo="/reels/start" title={S.buy.reelsQTitle} body={fill(S.buy.reelsQBody, { missing })} footer={<Button className="w-full" onClick={() => { persist.set<ReelPref>(REEL_PREF_KEY, { ...pref, district, budget }); navigate('/reels') }}>{S.buy.reelsStartGo}</Button>}>
      {!known ? <SelectField id="reel-district" label={S.buy.reelsQPlace} value={district} onChange={setDistrict} options={districts.map((d) => d.id)} labels={Object.fromEntries(districts.map((d) => [d.id, String(d.name)]))} /> : null}
      {!pref.budget ? <TextField id="reel-budget" label={S.buy.reelsQBudget} value={budget} onChange={setBudget} /> : null}
    </OnboardingFrame>
  )
}
