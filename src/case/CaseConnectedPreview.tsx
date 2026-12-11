import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import EcosystemSection from '../EcosystemSection'
import { trackCase } from './caseTracking'

/** The institutional animation itself, with a compact presentation and no duplicated logic. */
export default function CaseConnectedPreview() {
  const [paused, setPaused] = useState(false)
  return <div className={`ci-native-ecosystem${paused ? ' ci-motion-paused' : ''}`}>
    <EcosystemSection compact onWebsiteClick={() => trackCase('click_site_lavanderia', 'animacao')}/>
    <button className="ci-motion-toggle" type="button" onClick={() => setPaused(value => !value)} aria-label={paused ? 'Continuar animação das conexões' : 'Pausar animação das conexões'} aria-pressed={paused}>{paused ? <Play size={12} aria-hidden="true"/> : <Pause size={12} aria-hidden="true"/>}</button>
  </div>
}
