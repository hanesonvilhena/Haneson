import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, BarChart3, ChevronDown, Globe2, Layers3, MapPin, Megaphone, MessageCircle, Monitor, Play, UsersRound } from 'lucide-react'
import { caseAsset, caseInfo, caseMedia, type CaseEvent } from './caseContent'
import { CaseVideo } from './CaseMedia'
import CaseConnectedPreview from './CaseConnectedPreview'
import { trackCase, useCaseTracking } from './caseTracking'
import { initMetaTracking } from '../metaTracking'
import { emitTracking } from '../siteTracking'
import './case-itaipu.css'
import './case-conversion.css'
import './case-typography.css'

const links: { title: string; subtitle: string; href: string; event: CaseEvent; preview: string; icon?: typeof Globe2; image?: string }[] = [
  { title: 'Site da lavanderia', subtitle: 'Abra e explore o projeto', href: caseInfo.website, event: 'click_site_lavanderia', preview: caseAsset('case-site-thumb-20261214.webp'), icon: Globe2 },
  { title: 'Ver o Instagram', subtitle: 'Perfil e publicações do case', href: caseInfo.instagram, event: 'click_instagram_lavanderia', preview: caseMedia('previews/instagram-atual-1-preview.webp'), image: 'instagram.webp' },
  { title: 'Ver a loja no Google', subtitle: 'Perfil real da unidade', href: caseInfo.google, event: 'click_perfil_google', preview: caseMedia('previews/google-passo-2-preview.webp'), image: 'google meu negócio logo.webp' },
]

export default function CaseItaipu() {
  const page = useRef<HTMLDivElement>(null)
  const [reportOpen, setReportOpen] = useState(false)
  useCaseTracking(page)
  useEffect(() => {
    initMetaTracking()
    document.title = caseInfo.title
    const metas: Record<string, string> = { description: caseInfo.description, 'og:title': caseInfo.title, 'og:description': caseInfo.description, 'og:url': caseInfo.url, 'og:image': new URL('og-case-itaipu-ecossistema-estudio-1200x630.png', caseInfo.url).href }
    for (const [key, value] of Object.entries(metas)) {
      const attr = key.startsWith('og:') ? 'property' : 'name'
      let meta = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
      if (!meta) { meta = document.createElement('meta'); meta.setAttribute(attr, key); document.head.append(meta) }
      meta.content = value
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => entry.target.toggleAttribute('data-ambient-visible', entry.isIntersecting)))
    page.current?.querySelectorAll('.ci-contact>a,.ci-retention').forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [])
  return <div className="case-page" ref={page}>
    <main className="ci-hub" aria-labelledby="case-title">
      <div className="ci-brand"><img src={caseAsset('brand/impulseia-orbita-dark.webp')} srcSet={[480,720].map(width=>`${caseAsset('brand/case-logo-20261214-'+width+'.webp')} ${width}w`).join(', ')+', '+caseAsset('brand/impulseia-orbita-dark.webp')+' 1200w'} sizes="220px" width={1200} height={235} alt="Um projeto da Impulse IA Digital"/></div>
      <header className="ci-hub-opening"><h1 id="case-title"><span className="ci-title-line">Ecossistema digital</span><span className="ci-title-line">para lavanderias</span><span className="ci-title-line ci-title-accent">self-service.</span></h1><p>Que tal conectar tudo isso à sua lavanderia?<a className="ci-explore-case" href="#case-atalhos">Explore o case de Itaipu<ArrowDown size={12} aria-hidden="true"/></a></p></header>
      <CaseConnectedPreview/>
      <p className="ci-case-status">Case de sucesso · Rio de Janeiro</p>
      <div className="ci-case-heading"><span className="ci-client-mark" aria-hidden="true">#1</span><div><h2>Lavanderia Express Itaipu</h2><p><MapPin size={12} aria-hidden="true"/>Cliente da Impulse IA · Niterói, RJ</p></div></div>
      <nav className="ci-shortcuts" id="case-atalhos" aria-label="Conhecer o projeto da lavanderia">
        {links.map(link => <a key={link.event} className="ci-shortcut" href={link.href} target="_blank" rel="noopener noreferrer" onClick={() => trackCase(link.event, 'atalhos')}>
          <span className="ci-shortcut-icon" aria-hidden="true">{link.image ? <img src={caseAsset(link.image)} width={26} height={26} alt="" decoding="async"/> : link.icon && <link.icon size={23}/>}</span>
          <img className="ci-link-preview" src={link.preview} width={160} height={210} alt="" aria-hidden="true" loading="lazy" decoding="async"/>
          <span className="ci-shortcut-copy"><strong>{link.title}</strong><span>{link.subtitle}</span></span>
          <ArrowUpRight className="ci-link-arrow" size={18} aria-hidden="true"/><span className="ci-sr"> (abre em nova aba)</span>
        </a>)}
      </nav>
      <details className="ci-report" id="case-relatorios" onToggle={event => {setReportOpen(event.currentTarget.open);if(event.currentTarget.open)trackCase('open_relatorios','case-relatorios')}}>
        <summary data-case-view="view_relatorios"><span className="ci-report-thumb" aria-hidden="true"><img src={caseMedia('report-scroll-poster.jpg')} width={480} height={1060} alt="" decoding="async"/><span><Play size={12}/></span></span><span className="ci-shortcut-copy"><strong>Ver relatório em vídeo</strong><span>Resumo + relatório técnico do mês</span></span><ChevronDown size={18} className="ci-report-chevron" aria-hidden="true"/></summary>
        {reportOpen && <div className="ci-report-viewer"><CaseVideo kind="report"/><p><BarChart3 size={13} aria-hidden="true"/>Relatório real da unidade de Itaipu.</p></div>}
      </details>
      <section className="ci-platform-note ci-retention" id="case-sistema" aria-labelledby="ci-platform-title" data-case-view="view_sistema_impulseia"><div className="ci-retention-heading"><span className="ci-platform-symbol" aria-hidden="true"><Layers3 size={26}/></span><div><span className="ci-platform-eyebrow">Plataforma exclusiva Impulse IA</span><h2 id="ci-platform-title">Marketing e clientes.<br/>Uma só plataforma.</h2></div></div><p className="ci-platform-copy">Campanhas e resultados, cadastro de clientes (CRM), histórico de consumo e reativação pelo WhatsApp, integrados em uma plataforma exclusiva para sua lavanderia.</p><ul className="ci-relationship-flow" aria-label="Funcionalidades da plataforma integrada">{[
        { icon: Megaphone, label: 'Campanhas', tone: 'campaigns' }, { icon: UsersRound, label: 'CRM e consumo', tone: 'crm' }, { icon: MessageCircle, label: 'Reativação', tone: 'whatsapp' },
      ].map(step => <li key={step.label} className={`ci-feature-${step.tone}`}><span aria-hidden="true">{step.tone === 'whatsapp' ? <img src={caseAsset('whatsapp.webp')} width={37} height={37} alt=""/> : <step.icon size={24}/>}</span><span>{step.label}</span></li>)}</ul><span className="ci-platform-status">Em desenvolvimento. Dados de clientes cadastrados e autorizados.</span></section>
      <section className="ci-contact" data-ambient-observed="true" aria-label="Contato e planos da Impulse IA">
        <p>Quer esse ecossistema na sua lavanderia?</p>
        <a className="cta-beam" href={caseInfo.contact} target="_blank" rel="noopener noreferrer" onClick={() => emitTracking('whatsapp_click', { cta_id: 'case_contact', section_id: 'case-itaipu', interest_type: 'proposal', case_id: 'itaipu', tracking_scope: 'case' })}><span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-rim"/><span className="cta-beam-sweep"/></span><span className="ci-action-icon ci-action-whatsapp" aria-hidden="true"><img src={caseAsset('whatsapp.webp')} width={38} height={38} alt=""/></span><span className="ci-contact-copy">Solicitar orçamento<small>Fale com a Impulse IA no WhatsApp</small></span><ArrowUpRight size={19} aria-hidden="true"/><span className="ci-sr"> (abre em nova aba)</span></a>
        <div className="ci-site-followup"><p>Prefere conhecer as opções primeiro?</p><a data-case-home="true" href="https://impulseiadigital.com.br/#planos" target="_blank" rel="noopener noreferrer" onClick={() => trackCase('click_planos_impulseia', 'planos')}><span className="ci-action-icon ci-action-site" aria-hidden="true"><Monitor size={23}/></span><span className="ci-site-copy">Conheça nossos planos e pacotes<small>No site da Impulse IA</small></span><ArrowUpRight size={17} aria-hidden="true"/><span className="ci-sr"> (abre em nova aba)</span></a></div>
      </section>
      <footer className="ci-hub-footer">Um projeto desenvolvido pela Impulse IA Digital.</footer>
    </main>
    {[25, 50, 75, 90].map(depth => <span className="ci-depth" key={depth} data-case-depth={`scroll_${depth}`} style={{ top: `${depth}%` }} aria-hidden="true"/>)}
  </div>
}
