import { useLayoutEffect } from 'react'
import { HashRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { env } from '@shared/config/env'
import { setDevice } from '@shared/lib/device'
import { t } from '@shared/lib/i18n'
import { setNavigator } from '@shared/lib/nav'
import { pages } from '@shared/pages'
import { googleCredential } from './lib/google'
import Page from './Page'
import Playground from './Playground'
import EmptyState from './components/EmptyState'
import { copyText, currentOrigin, downloadText, openExternal, pickImage, readImageAsDataUrl, videoStill } from './lib/dom'

setDevice({
  copy: copyText, open: openExternal, save: downloadText, origin: () => { const at = currentOrigin() || env.publicBaseUrl; return at ? `${at}/#` : '' },
  google: googleCredential,
  pickPhoto: async (place) => {
    const got = await pickImage('image/*', place)
    return got ? { src: await readImageAsDataUrl(got.file, 640), name: got.file.name, geoLat: got.geoLat, geoLng: got.geoLng } : null
  },
  pickVideo: async () => {
    const got = await pickImage('video/*', true)
    return got ? { src: await videoStill(got.file, 640).catch(() => ''), name: got.file.name, geoLat: got.geoLat, geoLng: got.geoLng } : null
  },
})
/** Gives shared code the router, and remembers whether there is a page to go back to. */
function Navigator() {
  const navigate = useNavigate()
  const { key } = useLocation()
  useLayoutEffect(() => setNavigator({ go: (to) => navigate(to), replace: (to) => navigate(to, { replace: true }), back: (to) => (key === 'default' ? navigate(to) : navigate(-1)) }), [navigate, key])
  return null
}
/** Every route comes from its page file. */
export default function App() {
  return (
    <HashRouter>
      <Navigator />
      <Routes>
        {pages.map((p) => <Route key={p.id} path={p.route} element={<Page id={p.id} />} />)}
        <Route path="/playground" element={<Playground />} />
        <Route path="*" element={<main className="mx-auto max-w-xl p-s8"><h1 className="mb-s4 font-display text-2xl font-extrabold text-content">{t('We cannot find this page')}</h1><EmptyState title="The link may be old." label="Go to the start" to="/" /></main>} />
      </Routes>
    </HashRouter>
  )
}
