/** lib/google.ts — Google sign-in in the browser: the small prompt first, Google's own button when it cannot show. */
import { liveCfg, loadGis } from '@shared/platform/live'
import { elementById } from './dom'

type Note = { isNotDisplayed?: () => boolean; isSkippedMoment?: () => boolean }
type Gis = { initialize: (o: object) => void; prompt: (cb: (n: Note) => void) => void; renderButton: (el: HTMLElement, o: object) => void }
export async function googleCredential(): Promise<string> {
  try { await loadGis() } catch { return '' }
  const id = (globalThis as { google?: { accounts: { id: Gis } } }).google?.accounts.id
  if (!id) return ''
  return new Promise((resolve) => {
    id.initialize({ client_id: liveCfg()?.googleClientId, use_fedcm_for_prompt: true, callback: (r: { credential?: string }) => resolve(String(r?.credential || '')) })
    id.prompt((n) => {
      if (!n.isNotDisplayed?.() && !n.isSkippedMoment?.()) return
      const host = elementById('gis-btn')
      if (host) id.renderButton(host, { theme: 'outline', size: 'large', width: 320 })
      else resolve('')
    })
  })
}
