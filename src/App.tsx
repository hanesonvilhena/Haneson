import AccentIcon from './AccentIcon'
import NeighborhoodConversion from './NeighborhoodConversion'
import RevealText from './RevealText'
import CommercialSections from './CommercialSections'
import { siteConfig, whatsappUrl } from './siteConfig'
import { trackClick } from './analytics'
import { initSiteTracking } from './siteTracking'
import { useEffect, useRef, useState } from 'react'

import { ArrowUpRight, Globe2, MapPin, Megaphone, MessageCircle, Monitor, MousePointer2, Search, Sparkles } from 'lucide-react'
import { MotionConfig } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import './styles.css'
import './hero-light.css'
gsap.registerPlugin(ScrollTrigger)
const example = '/case-itaipu/'
const heroServices = [
  { label: 'SITE PROFISSIONAL', icon: Globe2, tone: 'web' as const },
  { label: 'SUA LOJA NO GOOGLE', icon: MapPin, tone: 'location' as const },
  { label: 'REDES SOCIAIS', icon: MessageCircle, tone: 'social' as const },
  { label: 'ANÚNCIOS PAGOS', icon: Megaphone, tone: 'ads' as const },
]
function SiteHeader() {
 const [scrolled,setScrolled]=useState(false)
 const header=useRef<HTMLElement>(null)
 const frost=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const node=header.current,layer=frost.current
  const capsule=node?.querySelector<HTMLElement>('.header-inner')
  if(!node||!layer||!capsule)return
  const measure=()=>{
   // Measure the layout box, so hiding the navbar does not shrink its halo.
   const top=parseFloat(getComputedStyle(node).top)||0
   layer.style.setProperty('--nav-frost-height',`${top+capsule.offsetHeight+24}px`)
  }
  measure()
  const observer=new ResizeObserver(measure)
  observer.observe(capsule)
  window.addEventListener('resize',measure,{passive:true})
  return()=>{observer.disconnect();window.removeEventListener('resize',measure)}
 },[])
 useEffect(()=>{
   const update=()=>setScrolled(window.scrollY>24)
   update();window.addEventListener('scroll',update,{passive:true})
   return()=>window.removeEventListener('scroll',update)
 },[])
 const contact=whatsappUrl(siteConfig.messages.proposal) ?? '#contato'
 return <><div ref={frost} className="impulse-nav-frost" aria-hidden="true"><i/><i/><i/></div><header ref={header} className={`site-header nav-light nav-aura impulse-header ${scrolled?'is-scrolled':''}`}>
   <div className="header-inner">
     <a href="#inicio" aria-label="Impulse IA Digital — início" className="brand"><img width="1200" height="235" src={import.meta.env.BASE_URL+'assets/brand/impulseia-orbita-light.webp'} alt="Impulse IA Digital"/></a>
     <nav className="desktop-nav" aria-label="Navegação principal"><a href="#solucoes">Soluções</a><a href="#portfolio">Portfólio</a><a href="#planos">Planos</a><a href="#sobre">Sobre</a></nav>
     <div className="header-actions"><a className="nav-proposal impulse-nav-contact cta-beam" href={contact} target="_blank" rel="noopener noreferrer" aria-label="Contato com a Impulse IA pelo WhatsApp (nova aba)" onClick={()=>trackClick({label:'Navbar Contato',destination:'whatsapp'})}><span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-sweep"/></span><MessageCircle size={16} aria-hidden="true"/><span className="nav-contact-desktop">Vamos conversar</span><span className="nav-contact-mobile">Contato</span><ArrowUpRight size={16} aria-hidden="true"/></a></div>
   </div>
 </header></>
}

function AmbientGlow(){return <div className="ambient" aria-hidden="true"><div className="light-field field-one"/><div className="light-field field-two"/><div className="light-field field-gold"/></div>}
function HeroVisual() {
  const visual = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = visual.current
    if (!layer || !('IntersectionObserver' in window)) return
    let inView = false
    const syncMotion = () => layer.toggleAttribute('data-in-view', inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      syncMotion()
    })
    observer.observe(layer)
    document.addEventListener('visibilitychange', syncMotion)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncMotion)
    }
  }, [])

  useEffect(() => {
    const layer=visual.current
    const spot=layer?.querySelector<HTMLElement>('.hero-pointer-light')
    if(!layer||!spot) return
    const media=gsap.matchMedia()
    media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',()=>{
      let frame=0, x=0, y=0
      let bounds=layer.getBoundingClientRect()
      const enter=()=>{bounds=layer.getBoundingClientRect();spot.style.opacity='1'}
      const move=(event:PointerEvent)=>{
        x=event.clientX-bounds.left; y=event.clientY-bounds.top
        if(!frame)frame=requestAnimationFrame(()=>{spot.style.transform=`translate3d(${x-180}px,${y-180}px,0)`;frame=0})
      }
      const leave=()=>{spot.style.opacity='0'}
      layer.addEventListener('pointerenter',enter);layer.addEventListener('pointermove',move);layer.addEventListener('pointerleave',leave)
      return()=>{cancelAnimationFrame(frame);layer.removeEventListener('pointerenter',enter);layer.removeEventListener('pointermove',move);layer.removeEventListener('pointerleave',leave);spot.style.opacity='0'}
    })
    return()=>media.revert()
  },[])

  return (
    <div ref={visual} className="hero-visual">
      <div className="hero-scene-canvas">
      <div className="hero-visual-halo" aria-hidden="true"/>
      <div className="hero-stage-atmosphere" aria-hidden="true"><span className="hero-stage-aura"/><span className="hero-stage-grid"/><span className="hero-pointer-light"/><span className="hero-stage-orbit"/><span className="hero-stage-spark spark-one"/><span className="hero-stage-spark spark-two"/></div>
      <div className="hero-stage-label"><span/>Seu negócio. Em todos os caminhos.</div>
      <svg className="hero-stage-connectors" viewBox="0 0 800 600" fill="none" preserveAspectRatio="none" aria-hidden="true"><path d="M130 140C250 140 210 230 330 260M680 180C580 180 620 300 510 330M220 500C260 420 320 480 400 380" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 7"/><circle cx="330" cy="260" r="4" fill="currentColor"/><circle cx="510" cy="330" r="4" fill="currentColor"/></svg>
      <div className="composition-parallax">
        <div className="hero-art-drift">
          <picture className="hero-art">
            <source media="(max-width: 900px)" type="image/webp" srcSet={`${import.meta.env.BASE_URL}assets/hero-desktop-1678.webp`} width="1678" height="937"/>
            <source type="image/webp" srcSet={`${import.meta.env.BASE_URL}assets/hero-desktop-900.webp 900w, ${import.meta.env.BASE_URL}assets/hero-desktop-1280.webp 1280w, ${import.meta.env.BASE_URL}assets/hero-desktop-1678.webp 1678w`} sizes="(max-width: 800px) 100vw, 60vw" width="1678" height="937"/>
            <img src={`${import.meta.env.BASE_URL}assets/marketing-lavanderia-desktop.png`} width="1678" height="937" alt="Máquina de lavanderia com o site real apresentado em notebook e celular" fetchPriority="high" draggable={false}/>
          </picture>
        </div>
      </div>
      <div className="hero-message-dock"><div className="hero-floating-card hero-search-card"><div className="hero-floating-card-inner"><AccentIcon className="hero-card-icon" icon={Search} tone="location" size={34}/><div><small><span className="hero-card-desktop-label">NO GOOGLE</span><span className="hero-card-mobile-label">GOOGLE</span></small><strong><span className="hero-card-desktop-message">Pronto para ser encontrado.</span><span className="hero-card-mobile-message">Pronto para<br/>ser encontrado.</span></strong><span className="hero-card-searchline"><MapPin size={11} aria-hidden="true"/>lavanderia na sua região</span></div></div></div>
      <div className="hero-floating-card hero-site-card"><div className="hero-floating-card-inner"><AccentIcon className="hero-card-icon" icon={Monitor} tone="web" size={34}/><div><small>SEU SITE</small><strong><span className="hero-card-desktop-message">Uma boa impressão.<br/>O próximo clique.</span><span className="hero-card-mobile-message">Uma boa impressão.<br/>O próximo clique.</span></strong><span className="hero-card-site-line"><i/><i/><i/><i/><i/><i/></span></div><MousePointer2 className="hero-card-cursor" size={23} aria-hidden="true"/></div></div>
      <div className="hero-floating-card hero-contact-card"><div className="hero-floating-card-inner"><AccentIcon className="hero-card-icon" image="whatsapp.webp" tone="contact" size={34}/><div><small><span className="hero-card-desktop-label">CONEXÃO DIRETA</span><span className="hero-card-mobile-label">CONTATO</span></small><strong><span className="hero-card-desktop-message">Da tela até a sua loja.</span><span className="hero-card-mobile-message">Da tela até<br/>a sua loja.</span></strong></div><span className="hero-card-status"/></div></div></div>
      <div className="hero-orbit" aria-hidden="true"><span className="hero-orbit-signal"/></div>
      </div>
    </div>
  )
}
function HeroSection(){
 return <section id="inicio" className="hero hero-light impulse-hero">
   <AmbientGlow/>
   <div className="hero-grid page-width">
     <HeroVisual/>
     <div className="hero-copy">
       <div className="eyebrow"><Sparkles size={13} aria-hidden="true"/>PRESENÇA DIGITAL PARA LAVANDERIAS SELF-SERVICE</div>
       <RevealText as="h1" variant="hero">{['SUA LAVANDERIA','MERECE SER','ENCONTRADA.'].map((line,i)=><span className="line-mask" key={line}><span className={i===2?'headline-line green':'headline-line'}>{line}</span></span>)}</RevealText>
       <RevealText as="p" variant="body" className="hero-description">Atraia clientes da sua região com um site profissional, sua loja no Google, redes sociais e anúncios — com análise dos resultados.</RevealText>
       <div className="hero-actions"><a className="primary-button cta-beam" href={example}><span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-rim"/><span className="cta-beam-sweep"/></span>VER PROJETO REAL <ArrowUpRight size={21} aria-hidden="true"/></a></div>
       <div className="chips">{heroServices.map(({label,icon:Icon,tone})=><span key={label}><AccentIcon icon={Icon} tone={tone} size={23}/>{label}</span>)}</div>
     </div>
   </div>
 </section>
}

export default function App(){const root=useRef<HTMLDivElement>(null); const smoothScroll = useRef<Lenis | null>(null);
useEffect(()=>initSiteTracking(),[])
useEffect(() => {
  const page = root.current
  if (!page || typeof IntersectionObserver === 'undefined') return

  const visible = new Set<Element>()
  const update = () => {
    for (const target of visible) target.toggleAttribute('data-ambient-visible', !document.hidden)
  }
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (isIntersecting && target.matches('.accent-icon')) target.setAttribute('data-accent-entered', '')
      if (target.matches('.jf-copy') && intersectionRatio >= .4) target.setAttribute('data-light-revealed', '')
      if (isIntersecting) visible.add(target)
      else visible.delete(target)
      target.toggleAttribute('data-ambient-visible', isIntersecting && !document.hidden)
    }
  }, { threshold: [0, .4] })
  page.setAttribute('data-ambient-observed', '')
  for (const target of page.querySelectorAll('.hero, .cta-beam, .jf-copy, .accent-icon')) observer.observe(target)
  document.addEventListener('visibilitychange', update)
  return () => {
    observer.disconnect()
    page.removeAttribute('data-ambient-observed')
    document.removeEventListener('visibilitychange', update)
  }
}, [])
useEffect(()=>{const mm=gsap.matchMedia();mm.add({ desktop: '(min-width: 801px)', mobile: '(max-width: 800px)', motion: '(prefers-reduced-motion: no-preference)' },({conditions})=>{if(!conditions?.motion)return;const mobile=conditions.mobile;const lenis=new Lenis({anchors:{offset:-80},duration:1.05});smoothScroll.current = lenis;lenis.on('scroll',ScrollTrigger.update);const tick=(time:number)=>lenis.raf(time*1000);gsap.ticker.add(tick);const ctx=gsap.context(()=>{const tl=gsap.timeline({defaults:{ease:'power3.out',duration:.8}});tl.from('.hero-copy .eyebrow',{y:12,opacity:0},.15).from('.chips, .hero-actions, .hero-note',{y:15,opacity:0,stagger:.08},.55);tl.from('.hero-floating-card',{y:18,opacity:0,stagger:.12,duration:.65},1.05);if(!mobile)tl.from('.hero-art',{y:26,scale:.98,opacity:.86,duration:1.05},.95);if(mobile){tl.from('.hero-art',{y:16,scale:.97,opacity:.86,duration:.8},.1);tl.fromTo('.hero-visual-halo',{scale:.9,opacity:.15},{scale:1,opacity:.6,duration:1.1},.15);gsap.to('.composition-parallax',{y:-8,ease:'none',scrollTrigger:{trigger:'.hero-visual',start:'top top',end:'bottom top',scrub:true}});gsap.to('.hero-visual-halo',{y:6,ease:'none',scrollTrigger:{trigger:'.hero-visual',start:'top top',end:'bottom top',scrub:true}});return}const scroll={trigger:'.hero',start:'top top',end:'bottom top',scrub:1.2};gsap.to('.composition-parallax',{y:-30,scrollTrigger:scroll});gsap.to('.ambient',{y:60,opacity:.65,scrollTrigger:scroll});},root);return()=>{ctx.revert();gsap.ticker.remove(tick);smoothScroll.current = null;lenis.destroy()}});return()=>mm.revert()},[])
return <MotionConfig reducedMotion="user"><div ref={root} className="impulse-site" data-palette="tools-dark" onClickCapture={e=>{const link=(e.target as Element).closest('.hero a');if(link instanceof HTMLAnchorElement)trackClick({label:link.textContent?.trim()??'Hero',destination:link.getAttribute('href')??undefined})}}><a href="#problema" className="skip-link">Pular para o conteúdo</a><SiteHeader/><main><HeroSection/><CommercialSections scrollToPosition={position => { const lenis = smoothScroll.current; if (lenis) lenis.scrollTo(position, { immediate: true }); else window.scrollTo({ top: position, behavior: "instant" }) }}/></main><NeighborhoodConversion/></div></MotionConfig>}
