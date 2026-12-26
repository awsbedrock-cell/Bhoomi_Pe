import './bootstrap'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { brand } from './config/brand'
import { rootElement, setDocumentTitle } from './lib/dom'
import App from './App'
import './index.css'

setDocumentTitle(brand.name)

const root = rootElement()
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
