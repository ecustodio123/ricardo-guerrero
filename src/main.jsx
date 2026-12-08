import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')
const catalogData = document.getElementById('initial-catalogs')
const catalogs = catalogData ? JSON.parse(catalogData.textContent) : undefined
const app = (
  <StrictMode>
    <BrowserRouter>
      <App catalogs={catalogs} />
    </BrowserRouter>
  </StrictMode>
)

if (root.hasAttribute('data-prerendered')) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
