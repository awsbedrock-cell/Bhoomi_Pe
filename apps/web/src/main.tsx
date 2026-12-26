import './bootstrap'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { brand } from '@shared/config/brand'
import { rootElement, setDocumentTitle } from './lib/dom'
import App from './App'
import { hydrateLive } from '@shared/platform/live'
import './index.css'

setDocumentTitle(brand.name)

void hydrateLive().finally(() => {
  const root = rootElement()
  if (root) {
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  }
})
