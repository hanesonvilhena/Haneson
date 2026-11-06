import ProblemSection from './ProblemSection'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Globe2, MapPin, MessageCircle, Navigation, Search, ShieldCheck, Sparkles, TrendingUp, BarChart3, Camera, Megaphone, X } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { brl, commercialPhoneLabel, implementationPlans, monthlyPlans, planMessage, siteConfig, whatsappUrl } from './siteConfig'
import { trackClick } from './analytics'
import './commercial.css'
import './solution-slides.css'

gsap.registerPlugin(ScrollTrigger)
const media = (name: string) => `${import.meta.env.BASE_URL}portfolio/${name}`
const asset = (name: string) => `${import.meta.env.BASE_URL}assets/${encodeURIComponent(name)}`

function SectionLabel({ children, number }: { children: ReactNode; number?: string }) {
  return <div className="hv-section-label"><span><i/>{children}</span>{number && <span className="hv-section-number">{number} / PRESENÇA DIGITAL</span>}</div>
}
function SectionHeading({ label, title, text, number, center = false }: { label: string; title: ReactNode; text?: string; number?: string; center?: boolean }) {
  return <div className={`hv-heading hv-reveal${center ? ' hv-centered' : ''}`}><SectionLabel number={number}>{label}</SectionLabel><h2>{title}</h2>{text && <p>{text}</p>}</div>
}
function AnchorCTA({ href, children, secondary = false, beam = false }: { href: string; children: ReactNode; secondary?: boolean; beam?: boolean }) {
  return <a className={`hv-button${secondary ? ' hv-button-secondary' : ''}${beam ? ' cta-beam' : ''}`} href={href} onClick={() => trackClick({ label: String(children), destination: href })}>
    {beam && <span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-rim"/><span className="cta-beam-sweep"/></span>}
    {children}<ArrowRight size={16} aria-hidden="true"/>
  </a>
}
function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className="hv-button hv-button-secondary" href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackClick({ label: String(children), destination: href })}>{children}<ArrowUpRight size={16} aria-hidden="true"/><span className="hv-sr-only"> (abre em nova aba)</span></a>
}
function WhatsAppCTA({ message, children, secondary = false, plan, floating = false, beam = false }: { message: string; children: ReactNode; secondary?: boolean; plan?: string; floating?: boolean; beam?: boolean }) {
  const href = whatsappUrl(message)
  if (!href) return <span className="hv-contact-unavailable" role="status">Canal comercial em configuração.</span>
  return <a className={floating ? 'hv-floating-whatsapp' : `hv-button${secondary ? ' hv-button-secondary' : ''}${beam ? ' cta-beam' : ''}`} href={href} target="_blank" rel="noopener noreferrer" aria-label={floating ? 'Conversar com Haneson Vilhena pelo WhatsApp (nova aba)' : undefined} onClick={() => trackClick({ label: typeof children === 'string' ? children : 'WhatsApp', destination: 'whatsapp', plan })}>{beam && <span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-rim"/><span className="cta-beam-sweep"/></span>}<MessageCircle size={floating ? 23 : 16} aria-hidden="true"/>{children}{!floating && <ArrowUpRight size={15} aria-hidden="true"/>}</a>
}

const solutions = [
  {
    tag: 'SITE PROFISSIONAL',
    title: 'SUA LAVANDERIA COM UM SITE EXCLUSIVO.',
    file: 'hero computador.webp',
    text: 'Criamos um site personalizado para sua unidade, com fotos, preços, horários, serviços e localização. Uma vitrine profissional que transmite confiança e fortalece sua presença nas buscas do Google.',
  },
  {
    tag: 'APAREÇA NO GOOGLE',
    title: 'SEJA MAIS VISÍVEL NAS BUSCAS DA SUA REGIÃO.',
    file: 'google meu negócio logo.webp',
    text: 'Otimizamos seu Perfil da Empresa no Google com técnicas de SEO local, informações completas e integração com o site para melhorar sua presença nas pesquisas e no Google Maps.',
  },
  {
    tag: 'INSTAGRAM E FACEBOOK',
    title: 'REDES SOCIAIS QUE TRANSMITEM PROFISSIONALISMO.',
    file: 'instagram.webp',
    text: 'Organizamos seus perfis, padronizamos a identidade visual e destacamos os diferenciais da sua lavanderia para receber melhor quem chega pelas redes sociais.',
  },
  {
    tag: 'ANÚNCIOS NA INTERNET',
    title: 'ALCANCE PESSOAS QUE PROCURAM SEUS SERVIÇOS.',
    file: 'google ads.webp',
    text: 'Criamos campanhas no Google, Instagram e Facebook para alcançar potenciais clientes da região, com segmentação e acompanhamento do desempenho.',
  },
  {
    tag: 'ACOMPANHE RESULTADOS',
    title: 'SAIBA O QUE SEUS ANÚNCIOS ESTÃO GERANDO.',
    file: 'google anali.webp',
    companion: 'google tag manager.webp',
    text: 'Configuramos Google Analytics e Tag Manager para acompanhar visitas, cliques no WhatsApp, solicitações de rotas e outras ações importantes, ajudando a melhorar suas campanhas.',
  },
  {
    tag: 'TUDO CONECTADO',
    title: 'TODOS OS CANAIS TRABALHANDO JUNTOS.',
    file: 'solution-connected.svg',
    text: 'Integramos site, Google, redes sociais, anúncios e ferramentas de acompanhamento para criar uma presença digital organizada e facilitar o caminho do cliente até sua lavanderia.',
  },
]
type ScrollPositionProps = { scrollToPosition: (position: number) => void }

export function SolutionsSection({ scrollToPosition }: ScrollPositionProps) {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const scrollJourney = useRef<ScrollTrigger | null>(null)
  const [active, setActive] = useState(0)
  const lastSlide = solutions.length - 1

  useEffect(() => {
    const panel = section.current
    const viewport = track.current
    if (!panel || !viewport) return

    const media = gsap.matchMedia()
    media.add('(min-width: 901px) and (min-height: 680px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      let horizontalDistance = 0
      const measure = () => {
        horizontalDistance = viewport.scrollWidth - viewport.clientWidth
      }
      const syncSlide = ({ progress }: ScrollTrigger) => {
        viewport.scrollLeft = horizontalDistance * progress
        setActive(Math.round(progress * lastSlide))
      }

      const journey = ScrollTrigger.create({
        trigger: panel,
        pin: true,
        start: 'bottom bottom',
        end: () => `+=${lastSlide * Math.round(window.innerHeight * .48)}`,
        refreshPriority: 1,
        onRefreshInit: measure,
        onRefresh: syncSlide,
        onToggle: self => panel.classList.toggle('is-scroll-pinned', self.isActive),
        onUpdate: syncSlide,
      })
      scrollJourney.current = journey
      return () => {
        scrollJourney.current = null
        panel.classList.remove('is-scroll-pinned')
      }
    })
    return () => media.revert()
  }, [lastSlide])

  function centerSlide(index: number) {
    const journey = scrollJourney.current
    const position = journey?.scroll() ?? 0
    if (journey && position >= journey.start - 1 && position <= journey.end + 1) {
      scrollToPosition(journey.start + (journey.end - journey.start) * index / lastSlide)
      journey.update()
      return
    }

    const viewport = track.current
    const slide = viewport?.children.item(index)
    if (!viewport || !slide) return
    const bounds = viewport.getBoundingClientRect()
    const card = slide.getBoundingClientRect()
    viewport.scrollBy({
      left: card.left + card.width / 2 - bounds.left - bounds.width / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  function updateActive() {
    if (scrollJourney.current?.isActive) return
    const viewport = track.current
    if (!viewport) return
    const bounds = viewport.getBoundingClientRect()
    const center = bounds.left + bounds.width / 2
    let closest = 0
    let distance = Infinity
    for (const [index, slide] of Array.from(viewport.children).entries()) {
      const card = slide.getBoundingClientRect()
      const offset = Math.abs(card.left + card.width / 2 - center)
      if (offset < distance) {
        closest = index
        distance = offset
      }
    }
    setActive(closest)
  }
  return <section ref={section} className="hv-section hv-solutions" id="solucoes" aria-labelledby="solutions-title"><span id="a-solucao" className="hv-anchor-alias" aria-hidden="true"/><div className="hv-container"><div className="hv-heading hv-centered hv-reveal"><SectionLabel number="03">A SOLUÇÃO</SectionLabel><h2 id="solutions-title">SUA LAVANDERIA.<br/><em>TUDO CONECTADO.</em></h2></div><div className="hv-solution-slides">
      <div ref={track} id="solution-slides" className="hv-solutions-grid" data-lenis-prevent-touch="" role="region" aria-label="Serviços da Haneson Vilhena, carrossel horizontal" tabIndex={0} onScroll={updateActive} onKeyDown={event => {
        if (event.target !== event.currentTarget) return
        const next = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: solutions.length - 1 }[event.key]
        if (next === undefined) return
        event.preventDefault()
        centerSlide(Math.max(0, Math.min(solutions.length - 1, next)))
      }}>{solutions.map((item, i) => <article className="hv-service-card hv-reveal" key={item.title}><div className="hv-service-art"><span className="hv-index">0{i + 1}</span>{item.companion ? <div className="hv-service-icon-pair"><img src={asset(item.file)} alt="" width="150" height="150" loading="lazy" fetchPriority="low"/><img src={asset(item.companion)} alt="" width="150" height="150" loading="lazy" fetchPriority="low"/></div> : <img src={asset(item.file)} alt="" width="300" height="230" loading="lazy" fetchPriority="low"/>}{i === 2 && <img className="hv-companion-icon" src={asset('facebook.webp')} alt="" width="90" height="90" loading="lazy" fetchPriority="low"/>}{i === 3 && <img className="hv-companion-icon" src={asset('meta ads.webp')} alt="" width="90" height="90" loading="lazy" fetchPriority="low"/>}</div><div className="hv-service-copy"><span className="hv-micro-label">{item.tag}</span><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div>
      <div className="hv-slide-controls">
        <button type="button" className="hv-slide-arrow" aria-label="Serviço anterior" aria-controls="solution-slides" disabled={active === 0} onClick={() => centerSlide(active - 1)}><ChevronLeft size={20} aria-hidden="true"/></button>
        <div className="hv-slide-dots" role="group" aria-label="Selecionar serviço">
          {solutions.map((item, index) => <button type="button" key={item.tag} aria-label={`Serviço ${index + 1}: ${item.tag}`} aria-current={active === index ? 'true' : undefined} aria-controls="solution-slides" onClick={() => centerSlide(index)}/>)}
        </div>
        <button type="button" className="hv-slide-arrow" aria-label="Próximo serviço" aria-controls="solution-slides" disabled={active === solutions.length - 1} onClick={() => centerSlide(active + 1)}><ChevronRight size={20} aria-hidden="true"/></button>
      </div>
    </div><div className="hv-center-action"><AnchorCTA href="#portfolio">VER SOLUÇÕES NA PRÁTICA</AnchorCTA></div></div></section>
}

const portfolioTabs = [
  { id: 'site', label: 'Site profissional', icon: Globe2 },
  { id: 'google', label: 'Google', icon: Search },
  { id: 'instagram', label: 'Instagram', icon: Camera },
  { id: 'anuncios', label: 'Anúncios', icon: Megaphone },
] as const
type PortfolioTab = typeof portfolioTabs[number]['id']
const googlePrints = [
  { file: 'google-passo-2.jpg', height: 2430, title: 'Perfil da Empresa no Google' },
  { file: 'google-passo-1.jpg', height: 2438, title: 'Registro de busca orgânica local' },
  { file: 'google-trafego-5.jpg', height: 2433, title: 'Registro de anúncio patrocinado' },
  { file: 'google-galeria.jpg', height: 2341, title: 'Galeria do Perfil da Empresa no Google' },
]

function RealPrint({ file, title, width = 1284, height = 2778, onExpand }: { file: string; title: string; width?: number; height?: number; onExpand?: () => void }) {
  return <figure className="hv-real-print"><a href={media(file)} target="_blank" rel="noopener noreferrer" aria-label={onExpand ? `Ampliar: ${title}` : `Ampliar: ${title} (nova aba)`} aria-haspopup={onExpand ? 'dialog' : undefined} onClick={event => {
    if (!onExpand || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onExpand()
  }}><img src={media(file)} width={width} height={height} loading="lazy" fetchPriority="low" decoding="async" alt={title}/><span className="hv-print-expand"><ArrowUpRight size={15} aria-hidden="true"/> Ampliar print real</span></a><figcaption>{title}</figcaption></figure>
}
const instagramPrints = [
  { file: 'instagram-captura-1.jpg', height: 2541, title: 'Perfil real da unidade no Instagram' },
  { file: 'instagram-captura-2.jpg', height: 2559, title: 'Feed e comunicação visual da unidade' },
]

const adPrints = [
  { file: 'anuncio-trafego-1.jpg', width: 1284, height: 2566, title: 'Anúncios no Instagram e Facebook' },
  { file: 'anuncio-trafego-2.jpg', width: 1284, height: 2600, title: 'Anúncios no Instagram e Facebook' },
  { file: 'anuncio-trafego-3.jpg', width: 1283, height: 2552, title: 'Anúncios no Instagram e Facebook' },
  { file: 'anuncio-trafego-4.jpg', width: 1284, height: 2414, title: 'Anúncios no Google' },
  { file: 'anuncio-trafego-6.jpg', width: 1284, height: 2426, title: 'Anúncios no Google' },
  { file: 'anuncio-trafego-7.jpg', width: 1284, height: 2608, title: 'Anúncios no Google' },
]

function PortfolioPrintGallery({ prints, label, gridClass = 'hv-print-grid' }: {
  prints: { file: string; title: string; width?: number; height: number }[]
  label: string
  gridClass?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const current = prints[index]
  const move = (delta: number) => setIndex(previous => (previous + delta + prints.length) % prints.length)

  return <>
    <div className={gridClass} data-lenis-prevent-touch="">
      {prints.map((print, position) => <RealPrint key={print.file} {...print} onExpand={() => {
        setIndex(position)
        dialog.current?.showModal()
      }}/>)}
    </div>
    <dialog ref={dialog} className="hv-google-viewer" aria-label={label} data-lenis-prevent="" onKeyDown={event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }}>
      <div className="hv-google-viewer-body">
        <button type="button" className="hv-google-viewer-close" aria-label="Fechar visualizador" onClick={() => dialog.current?.close()}><X size={22} aria-hidden="true"/></button>
        <div className="hv-google-viewer-image">
          <img src={media(current.file)} alt={current.title} width={current.width ?? 1284} height={current.height} loading="lazy" fetchPriority="low"/>
        </div>
        <div className="hv-google-viewer-controls">
          <button type="button" aria-label="Foto anterior" onClick={() => move(-1)}><ChevronLeft size={22} aria-hidden="true"/></button>
          <p aria-live="polite"><strong>{current.title}</strong><span>{index + 1} / {prints.length}</span></p>
          <button type="button" aria-label="Próxima foto" onClick={() => move(1)}><ChevronRight size={22} aria-hidden="true"/></button>
        </div>
      </div>
    </dialog>
  </>
}

export function PortfolioSection() {
  const [tab, setTab] = useState<PortfolioTab>('site')
  const [hasChangedTab, setHasChangedTab] = useState(false)
  function selectTab(next: PortfolioTab, animate: boolean) {
    if (next !== tab) setHasChangedTab(animate)
    setTab(next)
  }
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  return <section className="hv-section hv-portfolio" id="portfolio" aria-labelledby="portfolio-title"><div className="hv-container"><div className="hv-portfolio-heading"><div className="hv-heading hv-reveal"><SectionLabel number="04">PORTFÓLIO REAL</SectionLabel><h2 id="portfolio-title">UMA LAVANDERIA REAL. <em>VEJA O PROJETO POR DENTRO.</em></h2><p>Explore o site, o perfil no Google, o Instagram e os anúncios da #1 Lavanderia Express Itaipu, em Niterói.</p></div><div className="hv-project-label"><span className="hv-gold-dot"/>PROJETO REAL<span>#1 Lavanderia Express<br/>Itaipu · Niterói</span></div></div><div className="hv-tabs" role="tablist" aria-label="Demonstrações do portfólio">{portfolioTabs.map((item, i) => <button key={item.id} ref={el => { tabRefs.current[i] = el }} type="button" role="tab" id={`tab-${item.id}`} aria-controls={`panel-${item.id}`} aria-selected={tab === item.id} tabIndex={tab === item.id ? 0 : -1} onClick={event => selectTab(item.id, event.detail > 0)} onKeyDown={e => { let next = i; if (e.key === 'ArrowRight') next = (i + 1) % portfolioTabs.length; else if (e.key === 'ArrowLeft') next = (i - 1 + portfolioTabs.length) % portfolioTabs.length; else if (e.key === 'Home') next = 0; else if (e.key === 'End') next = portfolioTabs.length - 1; else return; e.preventDefault(); tabRefs.current[next]?.focus() }}><item.icon size={17} aria-hidden="true"/>{item.label}</button>)}</div>
  {portfolioTabs.map(item => <div key={item.id} role="tabpanel" id={`panel-${item.id}`} aria-labelledby={`tab-${item.id}`} hidden={tab !== item.id} tabIndex={0} className={`hv-portfolio-panel${hasChangedTab ? " hv-panel-transition" : ""}`}>
    {item.id === 'site' && <><div className="hv-site-showcase hv-reveal">
      <a className="hv-site-composition" href={asset('hero computador.webp')} target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagem do projeto em computador e celular (nova aba)">
        <img src={asset('hero computador.webp')} width="1672" height="941" loading="lazy" fetchPriority="low" decoding="async" alt="Site da #1 Lavanderia Express Itaipu em notebook e celular"/>
      </a>
    </div><div className="hv-portfolio-caption"><div><h3>O essencial antes de sair de casa.</h3><p>No site, o cliente consulta preços e horários, traça a rota e fala com a unidade pelo WhatsApp.</p></div><ExternalLink href={siteConfig.projectUrl}>ACESSAR SITE REAL</ExternalLink></div></>}
    {item.id === 'google' && <>
      <PortfolioPrintGallery prints={googlePrints} label="Fotos do Google" gridClass="hv-print-grid hv-three-prints"/>
      <div className="hv-portfolio-caption">
        <p>Veja fotos, horários e como chegar na ficha da lavanderia no Google.</p>
        <ExternalLink href={siteConfig.googleProfileUrl}>VER FICHA NO GOOGLE</ExternalLink>
      </div>
    </>}
    {item.id === 'instagram' && <><PortfolioPrintGallery prints={instagramPrints} label="Fotos do Instagram"/><div className="hv-portfolio-caption"><p>Veja como o perfil e as publicações apresentam a unidade no Instagram.</p><ExternalLink href={siteConfig.instagramUrl}>VER INSTAGRAM REAL</ExternalLink></div></>}
    {item.id === 'anuncios' && <PortfolioPrintGallery prints={adPrints} label="Fotos de anúncios" gridClass="hv-print-grid hv-ad-print-grid"/>}
  </div>)}
  <div className="hv-center-action"><AnchorCTA href="#planos" beam>CONHECER OS PLANOS</AnchorCTA></div>
  </div></section>
}

const benefits = [
  { icon: Search, title: 'Seja encontrado na região', text: 'Ajude quem procura uma lavanderia por perto a encontrar informações atualizadas sobre sua unidade.' },
  { icon: ShieldCheck, title: 'Transmita confiança', text: 'Mostre a loja com fotos reais, serviços e preços que o cliente pode consultar antes da visita.' },
  { icon: Navigation, title: 'Facilite a chegada dos clientes', text: 'Deixe a rota e o WhatsApp a um toque de distância.' },
  { icon: TrendingUp, title: 'Divulgue sua lavanderia', text: 'Divulgue sua unidade com campanhas voltadas a pessoas da sua região.' },
  { icon: BarChart3, title: 'Acompanhe os resultados', text: 'Veja quais canais geram visitas ao site, cliques no WhatsApp e pedidos de rota.' },
]
export function BenefitsSection() {
  const journey = useRef<HTMLOListElement>(null)
  const progress = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!journey.current || !progress.current) return
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(progress.current, { scaleY: 0 }, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: journey.current, start: 'top 76%', end: 'bottom 55%', scrub: true },
      })
    })
    return () => motion.revert()
  }, [])

  return (
    <section className="hv-section hv-benefits" id="beneficios" aria-labelledby="benefits-title">
      <div className="hv-container hv-benefits-layout">
        <div className="hv-benefits-intro">
          <div className="hv-heading">
            <SectionLabel number="05">OS BENEFÍCIOS</SectionLabel>
            <h2 id="benefits-title">DA PRIMEIRA BUSCA<br/>À CHEGADA<br/><em>NA SUA LOJA.</em></h2>
          </div>
          <div className="hv-benefits-action"><AnchorCTA href="#planos">COMPARAR PLANOS</AnchorCTA></div>
        </div>
        <div className="hv-benefit-journey">
          <div className="hv-benefit-rail" aria-hidden="true"><span ref={progress}/></div>
          <ol ref={journey} className="hv-benefit-list" role="list">
            {benefits.map((item, index) => (
              <li key={item.title}>
                <span className="hv-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span className="hv-benefit-icon"><item.icon size={23} strokeWidth={1.5} aria-hidden="true"/></span>
                <div className="hv-benefit-copy"><h3>{item.title}</h3><p>{item.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
export function AboutSection() {
  const section = useRef<HTMLElement>(null)

  useEffect(() => {
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.hv-about-heading', {
        y: 12, opacity: .6, duration: .55, ease: 'power3.out',
        scrollTrigger: { trigger: '.hv-about-heading', start: 'top 88%', once: true },
      })
      gsap.timeline({ scrollTrigger: { trigger: '.hv-about-brand', start: 'top 85%', once: true } })
        .from('.hv-about-portrait', { y: 24, opacity: .35, duration: .75, ease: 'power3.out' })
        .from('.hv-about-brand figcaption > *', { y: 8, opacity: .4, duration: .45, stagger: .06, ease: 'power3.out' }, .2)
      gsap.fromTo('.hv-about-portrait img', { scale: 1.12 }, {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hv-about-brand',
          start: 'top 90%',
          end: 'center 32%',
          scrub: true,
        },
      })
      gsap.from('.hv-about-copy .hv-checklist li', {
        y: 8, opacity: .55, duration: .45, stagger: .05, ease: 'power3.out',
        scrollTrigger: { trigger: '.hv-about-copy .hv-checklist', start: 'top 90%', once: true },
      })
    }, section)
    return () => motion.revert()
  }, [])

  return (
    <section ref={section} className="hv-section hv-about" id="sobre" aria-labelledby="about-title">
      <div className="hv-container hv-about-grid">
        <div className="hv-heading hv-about-heading">
          <SectionLabel number="06">QUEM ESTÁ POR TRÁS</SectionLabel>
          <h2 id="about-title">JÁ FUI DONO DE UMA LAVANDERIA SELF-SERVICE.</h2>
        </div>
        <figure className="hv-about-brand">
          <div className="hv-about-portrait">
            <img src={asset('haneson-retrato-halo.png')} width="1254" height="1254" loading="lazy" fetchPriority="low" decoding="async" alt="Retrato de Haneson Vilhena"/>
          </div>
          <figcaption>
            <span className="hv-micro-label">EXPERIÊNCIA QUE CONECTA</span>
            <strong>Haneson Vilhena</strong>
            <small>Presença digital para lavanderias</small>
          </figcaption>
        </figure>
        <div className="hv-about-copy">
          <p className="hv-about-story">No dia a dia da loja, eu cuidava da operação, controlava os custos e pensava em como atrair mais clientes da região. Hoje, uso essa experiência para criar sites e organizar a presença digital de lavanderias independentes e franqueadas, ajudando os clientes a encontrar a loja e saber como chegar.</p>
          <ul className="hv-checklist" role="list">
            {[
              'Experiência na gestão de uma lavanderia.',
              'Conhecimento da operação self-service.',
              'Soluções para a sua unidade.',
              'Site e canais digitais integrados.',
              'Atendimento direto comigo.',
              'Opções para diferentes orçamentos.',
            ].map(text => <li key={text}><Check size={15} aria-hidden="true"/>{text}</li>)}
          </ul>
          <AnchorCTA href="#planos" secondary>CONHECER OS PLANOS</AnchorCTA>
        </div>
      </div>
    </section>
  )
}
export function PricingSection() {
  const rail = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  function movePlan(direction: number) {
    const grid = rail.current
    if (!grid || (direction < 0 ? edges.start : edges.end)) return
    const first = grid.children[0]
    const second = grid.children[1]
    if (!(first instanceof HTMLElement) || !(second instanceof HTMLElement)) return
    grid.scrollBy({
      left: direction * (second.offsetLeft - first.offsetLeft),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  return (
    <section className="hv-section hv-pricing" id="planos" aria-labelledby="pricing-title">
      <div className="hv-container">
        <div className="hv-heading hv-centered">
          <SectionLabel number="07">PLANOS E INVESTIMENTOS</SectionLabel>
          <h2 id="pricing-title">O QUE SUA LAVANDERIA<br/><em>PRECISA HOJE?</em></h2>
          <p>Compare o que cada pacote de implantação inclui. Você pode começar pelo site e adicionar outros serviços conforme a necessidade da sua unidade.</p>
        </div>
        <div className="hv-pricing-controls" role="group" aria-label="Navegar pelos planos">
          <button type="button" aria-label="Voltar um plano" aria-controls="pricing-track" aria-disabled={edges.start} onClick={() => movePlan(-1)}><ChevronLeft size={21} aria-hidden="true"/></button>
          <button type="button" aria-label="Avançar um plano" aria-controls="pricing-track" aria-disabled={edges.end} onClick={() => movePlan(1)}><ChevronRight size={21} aria-hidden="true"/></button>
        </div>
        <div ref={rail} id="pricing-track" className="hv-pricing-grid" role="region" aria-label="Comparar planos de implantação" tabIndex={0} data-lenis-prevent-touch="" onScroll={({ currentTarget }) => {
          const start = currentTarget.scrollLeft <= 1
          const end = currentTarget.scrollWidth - currentTarget.clientWidth - currentTarget.scrollLeft <= 1
          setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end })
        }}>
          {implementationPlans.map((plan, index) => (
            <article className={`hv-price-card${plan.featured ? ' hv-featured' : ''}`} key={plan.id} aria-labelledby={`pricing-${plan.id}`}>
              {plan.featured
                ? <div className="hv-featured-label"><Sparkles size={14} aria-hidden="true"/> MAIS COMPLETO</div>
                : <span className="hv-price-kicker">IMPLANTAÇÃO · 0{index + 1}</span>}
              <h3 id={`pricing-${plan.id}`}><span>{plan.name}</span></h3>
              <div className="hv-price">
                <strong>{brl(plan.price)}</strong><span>à vista</span>
              </div>
              <p>{plan.description}</p>
              <ul role="list">{plan.features.map(feature => <li key={feature}><Check size={15} aria-hidden="true"/>{feature}</li>)}</ul>
              <WhatsAppCTA message={planMessage(plan)} plan={plan.id}>QUERO ESTE PLANO</WhatsAppCTA>
              <span className="hv-unit-note">Implantação única · por unidade</span>
            </article>
          ))}
        </div>
        <div className="hv-pricing-terms">
          <p className="hv-terms">{siteConfig.terms.implementation}</p>
          <a className="hv-text-link" href="#parcelamento">Consulte também as opções de parcelamento <ArrowRight size={15} aria-hidden="true"/></a>
        </div>
      </div>
    </section>
  )
}
export function MonthlySection() {
  const section = useRef<HTMLElement>(null)

  useEffect(() => {
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('.hv-monthly-rule', section.current).forEach(rule => {
        gsap.from(rule, {
          scaleX: 0.08,
          opacity: 0.35,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: { trigger: rule.parentElement, start: 'top 88%', once: true },
        })
      })
      gsap.fromTo('.hv-installment-reflection', { xPercent: -145, opacity: 0 }, {
        xPercent: 145,
        opacity: 0.85,
        duration: 1.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: '#parcelamento .hv-table-wrap', start: 'top 86%', once: true },
      })
    }, section)
    return () => motion.revert()
  }, [])

  return (
    <section ref={section} className="hv-section hv-monthly" id="gestao" aria-labelledby="monthly-title">
      <div className="hv-container">
        <div className="hv-heading">
          <SectionLabel number="08">CRESCIMENTO CONTÍNUO</SectionLabel>
          <h2 id="monthly-title">ACOMPANHE E AJUSTE<br/><em>SUAS CAMPANHAS MÊS A MÊS.</em></h2>
        </div>
        <div className="hv-monthly-grid">
          {monthlyPlans.map(plan => (
            <article className={plan.addon ? 'hv-monthly-card hv-monthly-addon' : 'hv-monthly-card'} key={plan.id}>
              <span className="hv-micro-label">{plan.addon ? 'SERVIÇO ADICIONAL' : 'GESTÃO MENSAL'}</span>
              <h3>{plan.name}</h3>
              <div className="hv-price">{plan.addon ? '+ ' : ''}{brl(plan.price)}<span>/mês</span></div>
              <i className="hv-monthly-rule" aria-hidden="true"/>
              <p>{plan.description}</p>
            </article>
          ))}
        </div>
        <div className="hv-monthly-action">
          <p className="hv-terms">
            <strong>{siteConfig.terms.monthlyMinimum}</strong>{' '}
            {siteConfig.terms.monthly}
          </p>
          <WhatsAppCTA message={siteConfig.messages.monthly} beam>CONTRATAR GESTÃO MENSAL</WhatsAppCTA>
        </div>
        <section className="hv-installments" id="parcelamento" aria-labelledby="installments-title">
          <div>
            <i className="hv-monthly-rule hv-installment-rule" aria-hidden="true"/>
            <span className="hv-micro-label">FLEXIBILIDADE PARA COMEÇAR</span>
            <h3 id="installments-title">PAGUE À VISTA OU PARCELE <em>EM ATÉ 10 VEZES.</em></h3>
            <p>{siteConfig.terms.installment}</p>
            <WhatsAppCTA message={siteConfig.messages.payment} secondary>TIRAR DÚVIDAS SOBRE PAGAMENTO</WhatsAppCTA>
          </div>
          <div className="hv-table-wrap">
            <table>
              <caption>
                Investimento por unidade · implantação única
                <span className="hv-installment-reflection" aria-hidden="true"/>
              </caption>
              <thead>
                <tr><th scope="col">Pacote</th><th scope="col">À vista</th><th scope="col">Cartão em 10x</th></tr>
              </thead>
              <tbody>
                {implementationPlans.map(plan => (
                  <tr key={plan.id}>
                    <th scope="row">{plan.name}</th>
                    <td>{brl(plan.price)}</td>
                    <td><span className="hv-installment-count">10x</span>{' '}{brl(plan.installment)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  )
}

const faq = [
  ['Posso contratar somente o site?', 'Sim. Com o Site Essencial, você começa com um site personalizado para sua unidade e pode contratar outros serviços depois.'],
  ['O site é personalizado para minha unidade?', 'Sim. O site é personalizado para a unidade, com as fotos, os serviços, os horários, a localização e os canais de contato da sua loja.'],
  ['Preciso fornecer fotos da loja?', 'Fotos reais ajudam o cliente a reconhecer sua lavanderia. Na conversa inicial, combinamos quais fotos e informações você precisa enviar.'],
  ['O domínio está incluído?', 'Não. O domínio e os serviços de terceiros são cobrados separadamente da implantação.'],
  ['Posso parcelar a implantação?', `Sim, em até 10 vezes no cartão, com acréscimo. Confira a tabela de valores acima.`],
  ['O investimento nos anúncios está incluído?', 'Não. A verba de anúncios é paga separadamente pelo cliente. A mensalidade corresponde à gestão e à prestação dos serviços contratados.'],
  ['Por que o contrato de tráfego pago é de seis meses?', 'A gestão de tráfego pago é um trabalho contínuo de acompanhamento e otimização. Por isso, a condição comercial prevê um contrato mínimo de seis meses. Não há garantia de resultados.'],
  ['Vocês garantem primeiro lugar no Google?', 'Não garantimos posição no Google nem resultados comerciais. Nosso trabalho é melhorar a apresentação da unidade, organizar os canais e acompanhar indicadores.'],
  ['Posso contratar mais serviços depois?', 'Sim. Você pode começar pelo que sua unidade precisa hoje e ampliar sua presença digital com outros serviços e gestão mensal conforme seus objetivos.'],
]
export function HowToSection() {
  const [open, setOpen] = useState<number | null>(null)
  const faqRefs = useRef<(HTMLButtonElement | null)[]>([])
  const process = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const motion = gsap.matchMedia()
    motion.add({
      desktop: '(min-width: 801px)',
      mobile: '(max-width: 800px)',
      enabled: '(prefers-reduced-motion: no-preference)',
    }, ({ conditions }) => {
      if (!conditions?.enabled) return
      gsap.from('.hv-process-trace', {
        ...(conditions.desktop ? { scaleX: 0 } : { scaleY: 0 }),
        ease: 'none',
        scrollTrigger: { trigger: process.current, start: 'top 86%', end: 'bottom 60%', scrub: true },
      })
    }, process)
    return () => motion.revert()
  }, [])

  return (
    <section className="hv-section hv-how" id="como-contratar" aria-label="Como contratar">
      <div className="hv-container">
        <SectionHeading label="COMO CONTRATAR" number="09" title={<>DA PRIMEIRA CONVERSA<br/><em>À IMPLANTAÇÃO.</em></>}/>
        <ol className="hv-process-grid" ref={process} role="list">
          {[
            ['Conversamos sobre sua loja', 'Conte como você divulga a unidade hoje e o que gostaria de melhorar.'],
            ['Você escolhe o pacote', 'Compare as opções e escolha os serviços que fazem sentido para sua loja.'],
            ['Implantamos os serviços', 'Criamos o site e configuramos os canais incluídos no pacote escolhido.'],
            ['Acompanhamos sua estratégia', 'Se você contratar a gestão mensal, acompanhamos os indicadores e ajustamos as campanhas.'],
          ].map(([title, text], i) => (
            <li key={title}>
              <span className="hv-process-number" aria-hidden="true">0{i + 1}</span>
              {i === 0 && <i className="hv-process-trace" aria-hidden="true"/>}
              <div><h3>{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ol>
        <section className="hv-faq-layout" id="duvidas-frequentes" aria-labelledby="faq-title">
          <div>
            <span className="hv-micro-label">DÚVIDAS FREQUENTES</span>
            <h3 id="faq-title">Antes de começar,<br/><em>vamos esclarecer.</em></h3>
            <p>Confira o que está incluído, o que você precisa enviar e como funciona o pagamento.</p>
            <WhatsAppCTA message={siteConfig.messages.questions} secondary>TIRAR DÚVIDAS NO WHATSAPP</WhatsAppCTA>
          </div>
          <div className="hv-faq">
            {faq.map(([question, answer], i) => (
              <div className="hv-faq-item" key={question}>
                <h4>
                  <button
                    ref={el => { faqRefs.current[i] = el }}
                    type="button"
                    id={`faq-question-${i}`}
                    aria-expanded={open === i}
                    aria-controls={`faq-answer-${i}`}
                    onClick={() => setOpen(current => current === i ? null : i)}
                    onKeyDown={event => {
                      let next: number
                      switch (event.key) {
                        case 'ArrowDown': next = (i + 1) % faq.length; break
                        case 'ArrowUp': next = (i - 1 + faq.length) % faq.length; break
                        case 'Home': next = 0; break
                        case 'End': next = faq.length - 1; break
                        default: return
                      }
                      event.preventDefault()
                      faqRefs.current[next]?.focus()
                    }}
                  >
                    {question}<ChevronDown size={18} aria-hidden="true"/>
                  </button>
                </h4>
                <div id={`faq-answer-${i}`} aria-labelledby={`faq-question-${i}`} role="region" hidden={open !== i}>
                  <p>{answer}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  )
}
export function FinalSection() {
  const contact = useRef<HTMLElement>(null)

  useEffect(() => {
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.hv-final-seam', {
        scaleX: 0.12,
        opacity: 0.3,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: { trigger: contact.current, start: 'top 80%', once: true },
      })
    }, contact)
    return () => motion.revert()
  }, [])

  return (
    <>
      <section ref={contact} className="hv-section hv-final" id="contato" aria-labelledby="contact-title">
        <div className="hv-container hv-final-content">
          <div className="hv-heading">
            <SectionLabel number="10">VAMOS CONVERSAR</SectionLabel>
            <h2 id="contact-title">QUAL É O PRÓXIMO PASSO<br/><em>PARA A SUA LAVANDERIA?</em></h2>
            <p>Conte como os clientes encontram sua loja hoje. Pelo WhatsApp, conversamos sobre sua unidade e sobre o que faz sentido incluir na proposta.</p>
          </div>
          <div className="hv-final-desk">
            <i className="hv-final-seam" aria-hidden="true"/>
            <div className="hv-final-actions">
              <WhatsAppCTA message={siteConfig.messages.proposal} beam>QUERO UMA PROPOSTA</WhatsAppCTA>
              <ExternalLink href={siteConfig.projectUrl}>VER PROJETO REAL</ExternalLink>
            </div>
            <a className="hv-contact-number" href={whatsappUrl(siteConfig.messages.proposal) ?? '#contato'} target="_blank" rel="noopener noreferrer">WhatsApp comercial · {commercialPhoneLabel()}</a>
          </div>
        </div>
      </section>
      <footer className="hv-footer" role="contentinfo">
        <div className="hv-container">
          <div className="hv-footer-top">
            <div className="hv-footer-brand">
              <a href="#inicio" aria-label="Haneson Vilhena — voltar ao início">
                <img src={asset('hv-logo-640.webp')} alt="Haneson Vilhena" width="640" height="214" loading="lazy" fetchPriority="low"/>
              </a>
              <p>Presença digital especializada.<br/><strong>Uma lavanderia de cada vez.</strong></p>
            </div>
            <nav aria-label="Navegação do rodapé">
              {[['Soluções', 'solucoes'], ['Portfólio', 'portfolio'], ['Benefícios', 'beneficios'], ['Planos', 'planos'], ['Sobre', 'sobre'], ['Contato', 'contato']].map(([label, id]) => (
                <a key={id} href={`#${id}`}>{label}</a>
              ))}
            </nav>
          </div>
          <div className="hv-footer-bottom">
            <div className="hv-footer-legal">
              <span>© {new Date().getFullYear()} Haneson Vilhena</span>
              <p>Serviço independente de presença digital. Sem vínculo de representação oficial com franqueadoras.</p>
            </div>
            <a href="#inicio">Voltar ao início <span aria-hidden="true">↑</span></a>
          </div>
        </div>
      </footer>
      <WhatsAppCTA floating message={siteConfig.messages.proposal}><span className="hv-sr-only">Conversar no WhatsApp</span></WhatsAppCTA>
    </>
  )
}

export default function CommercialSections({ scrollToPosition }: ScrollPositionProps) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('.hv-reveal').forEach(el => gsap.from(el, { y: 20, opacity: 0, duration: .7, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 94%', once: true } }))
      }, root)
      return () => ctx.revert()
    })
    mm.add('(max-width: 800px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.hv-service-art', { y: 10, opacity: .55, duration: .45, stagger: .04, scrollTrigger: { trigger: '.hv-solutions-grid', start: 'top 85%', once: true } })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])
  return <div ref={root} className="hv-commercial"><ProblemSection/><SolutionsSection scrollToPosition={scrollToPosition}/><PortfolioSection/><BenefitsSection/><AboutSection/><PricingSection/><MonthlySection/><HowToSection/><FinalSection/></div>
}
