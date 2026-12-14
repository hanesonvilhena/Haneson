import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import CaseItaipu from './CaseItaipu'
import { applyMobileTextCompatibility } from '../mobile-text-compat'

applyMobileTextCompatibility()
const root = document.getElementById('root')!
const page = <StrictMode><CaseItaipu/></StrictMode>
if (root.hasChildNodes()) hydrateRoot(root, page)
else createRoot(root).render(page)
