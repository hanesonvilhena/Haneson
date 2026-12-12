import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import { applyMobileTextCompatibility } from './mobile-text-compat'
applyMobileTextCompatibility()
const root = document.getElementById('root')!
const render = (Page: typeof App) => {
  const app = <StrictMode><Page/></StrictMode>
  if (root.hasChildNodes()) hydrateRoot(root, app)
  else createRoot(root).render(app)
}
if (/^\/case-itaipu\/?$/.test(window.location.pathname)) {
  void import('./case/CaseItaipu').then(({ default: CaseItaipu }) => render(CaseItaipu))
} else render(App)
import './palette.css'
import './mobile-refinement.css'
import './section-colors.css'
import './hero-orbit.css'
import './nav-aura.css'
import './interface-details.css'
import './portfolio.css'
import './about.css'
import './pricing.css'
import './monthly.css'
import './how-to.css'
import './final.css'
import './mobile-spacing.css'
import './cta-beam.css'
import './section-boundaries.css'
import './typography.css'
import './impulse-hero.css'
import './hero-signature.css'

import './premium-light.css'


import './itaipu-typography.css'


import './hero-mobile-image-motion.css'

import './hero-mobile-details.css'

import './journey-viewport.css'

import './ecosystem-cinematic.css'

import './solution-mobile-type.css'

import './hero-mobile-type.css'

import './investment-redesign.css'
import './mobile-browser-compat.css'
import './brand-identity.css'
import './section-labels.css'




import './icon-life.css'

import './section-palette.css'

import './footer-refinement.css'
import './hero-mobile-desktop-composition.css'
