import { Navigate } from 'react-router-dom'
import { useRows } from '@shared/store/store'
import { setReturnTo, useSession } from '@shared/store/session'

/** The Sell tab: sends each person to the right next step (sign up, whose land, seller type, seller or broker space). */
export default function SellStart() {
  const { persona, isGuest, isStaff } = useSession()
  const sellers = useRows('seller')
  const brokers = useRows('broker')
  const accounts = useRows('account')
  if (isStaff) return <Navigate to="/staff" replace />
  if (isGuest) {
    setReturnTo('/sell')
    return <Navigate to="/signup/language" replace />
  }
  const account = accounts.find((a) => a.id === persona.accountId)
  const journeys = (account?.journeys as string[] | undefined) ?? []
  if (persona.role === 'BROKER' || journeys.includes('BROKER')) return <Navigate to={brokers.some((b) => b.accountId === persona.accountId) ? '/broker' : '/sell/broker-area'} replace />
  if (journeys.includes('SELLER') || persona.role === 'SELLER') return <Navigate to={sellers.some((s) => s.accountId === persona.accountId) ? '/seller' : '/sell/seller-type'} replace />
  return <Navigate to="/signup/land" replace />
}
