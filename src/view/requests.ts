/** view/requests.ts — what a buyer can ask for about a plot, in the order most people need it. */
import type { IconName } from '../config/icons'
export const AVAILABLE_ACTIONS: readonly { type: string; label: string; icon: IconName }[] = [
  { type: 'CALLBACK', label: 'Call me back', icon: 'phone' },
  { type: 'SITE_VISIT', label: 'Visit this land', icon: 'pin' },
  { type: 'DOCUMENT_ACCESS', label: 'See the papers', icon: 'doc' },
  { type: 'FINANCING', label: 'Help with a loan', icon: 'grid' },
  { type: 'BOOKING', label: 'I want to buy it', icon: 'check' },
]
