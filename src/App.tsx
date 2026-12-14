import AccentIcon from './AccentIcon'
import NeighborhoodConversion from './NeighborhoodConversion'
import RevealText from './RevealText'
import CommercialSections from './CommercialSections'
import { siteConfig, whatsappUrl } from './siteConfig'
import { trackClick } from './analytics'
import { initSiteTracking } from './siteTracking'
import { heroImageSizes, heroImageSources } from './heroMedia'
import { useEffect, useRef, useState } from 'react'

import { ArrowUpRight, Globe2, MapPin, Megaphone, MessageCircle, Sparkles } from 'lucide-react'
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
     <a href="#inicio" aria-label="Impulse IA Digital — início" className="brand"><img width="1200" height="235" src={import.meta.env.BASE_URL+'assets/brand/impulseia-orbita-light.webp'} srcSet={import.meta.env.BASE_URL+'assets/brand/logo-nav-20261214-480.webp 480w, '+import.meta.env.BASE_URL+'assets/brand/impulseia-orbita-light.webp 1200w'} sizes="(max-width: 900px) 132px, 176px" alt="Impulse IA Digital"/></a>
     <nav className="desktop-nav" aria-label="Navegação principal"><a href="#solucoes">Soluções</a><a href="#portfolio">Portfólio</a><a href="#planos">Planos</a><a href="#sobre">Sobre</a></nav>
     <div className="header-actions"><a className="nav-proposal impulse-nav-contact cta-beam" href={contact} target="_blank" rel="noopener noreferrer" aria-label="Contato com a Impulse IA pelo WhatsApp (nova aba)" onClick={()=>trackClick({label:'Navbar Contato',destination:'whatsapp'})}><span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-sweep"/></span><MessageCircle size={16} aria-hidden="true"/><span className="nav-contact-desktop">Vamos conversar</span><span className="nav-contact-mobile">Contato</span><ArrowUpRight size={16} aria-hidden="true"/></a></div>
   </div>
 </header></>
}

function HeroVisual() {
  const visual = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = visual.current
    if (!node) return
    let visible = false
    const update = () => node.toggleAttribute('data-art-active', visible && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(node)
    document.addEventListener('visibilitychange', update)
    const mm = gsap.matchMedia()
    mm.add('(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const tilt = node.querySelector<HTMLElement>('.hero-motion-tilt')
      if (!tilt) return
      gsap.set(tilt, { transformPerspective: 1600, transformOrigin: '50% 50%' })
      const rotateX = gsap.quickTo(tilt, 'rotationX', { duration: .55, ease: 'power3.out' })
      const rotateY = gsap.quickTo(tilt, 'rotationY', { duration: .55, ease: 'power3.out' })
      let bounds = node.getBoundingClientRect()
      const measure = () => { bounds = node.getBoundingClientRect() }
      const move = (event: PointerEvent) => {
        const x = gsap.utils.clamp(-1, 1, (event.clientX - bounds.left) / bounds.width * 2 - 1)
        const y = gsap.utils.clamp(-1, 1, (event.clientY - bounds.top) / bounds.height * 2 - 1)
        rotateX(-y * 1.5)
        rotateY(x * 2)
      }
      const reset = () => { rotateX(0); rotateY(0) }
      node.addEventListener('pointerenter', measure)
      node.addEventListener('pointermove', move)
      node.addEventListener('pointerleave', reset)
      window.addEventListener('resize', measure, { passive: true })
      window.addEventListener('scroll', measure, { passive: true })
      return () => {
        node.removeEventListener('pointerenter', measure)
        node.removeEventListener('pointermove', move)
        node.removeEventListener('pointerleave', reset)
        window.removeEventListener('resize', measure)
        window.removeEventListener('scroll', measure)
      }
    })
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
      node.removeAttribute('data-art-active')
      mm.revert()
    }
  }, [])
  return <div ref={visual} className="hero-visual hero-visual-static">
    <div className="hero-motion-tilt"><div className="hero-motion-float">
    <picture className="hero-static-picture">
      <source type="image/avif" srcSet={heroImageSources.avif} sizes={heroImageSizes}/>
      <source type="image/webp" srcSet={heroImageSources.webp} sizes={heroImageSizes}/>
      <img src={import.meta.env.BASE_URL + 'assets/impulseia-hero-ecossistema-2026-12-13.png'} width="2720" height="2176" alt="Ecossistema digital para lavanderias: site no notebook, perfil no Google no celular e fachada da loja conectados às ferramentas de marketing e à plataforma Impulsa IA" fetchPriority="high" loading="eager" decoding="async" draggable={false}/>
    </picture>
    </div></div>
  </div>
}
function HeroSection(){
 return <section id="inicio" className="hero hero-light impulse-hero">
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
useEffect(()=>{const mm=gsap.matchMedia();mm.add('(prefers-reduced-motion: no-preference)',()=>{const lenis=new Lenis({anchors:{offset:-80},duration:1.05});smoothScroll.current=lenis;lenis.on('scroll',ScrollTrigger.update);const tick=(time:number)=>lenis.raf(time*1000);gsap.ticker.add(tick);const ctx=gsap.context(()=>{gsap.timeline({defaults:{ease:'power3.out',duration:.8}}).from('.hero-copy .eyebrow',{y:12,opacity:0},.15).from('.chips, .hero-actions, .hero-note',{y:15,opacity:0,stagger:.08},.55)},root);return()=>{ctx.revert();gsap.ticker.remove(tick);smoothScroll.current=null;lenis.destroy()}});return()=>mm.revert()},[])
return <MotionConfig reducedMotion="user"><div ref={root} className="impulse-site" data-palette="tools-dark" onClickCapture={e=>{const link=(e.target as Element).closest('.hero a');if(link instanceof HTMLAnchorElement)trackClick({label:link.textContent?.trim()??'Hero',destination:link.getAttribute('href')??undefined})}}><a href="#problema" className="skip-link">Pular para o conteúdo</a><SiteHeader/><main><HeroSection/><CommercialSections scrollToPosition={position => { const lenis = smoothScroll.current; if (lenis) lenis.scrollTo(position, { immediate: true }); else window.scrollTo({ top: position, behavior: "instant" }) }}/></main><NeighborhoodConversion/></div></MotionConfig>}
