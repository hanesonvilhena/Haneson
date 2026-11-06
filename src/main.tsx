import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
const root = document.getElementById('root')!
const app = <StrictMode><App/></StrictMode>
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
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
