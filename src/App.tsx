import CommercialSections from './CommercialSections'
import { siteConfig } from './siteConfig'
import { trackClick } from './analytics'
import { useEffect, useRef, useState } from 'react'

import { ArrowUpRight, ArrowDown, FileText, Globe2, MapPin, Megaphone, MessageCircle, Menu, Pause, Play, X } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import './styles.css'
import './hero-light.css'
gsap.registerPlugin(ScrollTrigger)
const example = siteConfig.projectUrl
const heroServices = [
  { label: 'SITES DE ALTA CONVERSÃO', icon: Globe2 },
  { label: 'GOOGLE MAPS & SEO LOCAL', icon: MapPin },
  { label: 'REDES SOCIAIS', icon: MessageCircle },
  { label: 'TRÁFEGO PAGO', icon: Megaphone },
]
function SiteHeader({onContact}:{onContact:()=>void}) {
 const [open,setOpen]=useState(false)
 const menuButton = useRef<HTMLButtonElement>(null)
 const [scrolled,setScrolled]=useState(false)
 const [overDark, setOverDark] = useState(false)
 useEffect(() => {
   if (!open) return
   const startY = window.scrollY
   const closeOnScroll = () => {
     if (Math.abs(window.scrollY - startY) < 4) return
     if (document.activeElement?.closest('#project-menu')) {
       menuButton.current?.focus({ preventScroll: true })
     }
     setOpen(false)
   }
   const closeOutside = (event: PointerEvent) => {
     if (event.target instanceof Element && !event.target.closest('#project-menu, .nav-menu-toggle')) setOpen(false)
   }
   const closeOnNavigation = () => setOpen(false)
   window.addEventListener('scroll', closeOnScroll, { passive: true })
   document.addEventListener('pointerdown', closeOutside)
   window.addEventListener('hashchange', closeOnNavigation)
   return () => {
     window.removeEventListener('scroll', closeOnScroll)
     document.removeEventListener('pointerdown', closeOutside)
     window.removeEventListener('hashchange', closeOnNavigation)
   }
 }, [open])
 useEffect(() => {
   let frame = 0
   const update = () => {
     frame = 0
     setScrolled(window.scrollY > 24)
     const section = document.elementsFromPoint(window.innerWidth / 2, 38)
       .find(element => element.matches('main section'))
     setOverDark(section?.matches('.hv-solutions, .hv-pricing, .hv-final') ?? false)
   }
   const schedule = () => {
     if (!frame) frame = requestAnimationFrame(update)
   }
   const escape = (event: KeyboardEvent) => {
     if (event.key === 'Escape' && menuButton.current?.getAttribute('aria-expanded') === 'true') {
       setOpen(false)
       menuButton.current.focus()
     }
   }
   schedule()
   window.addEventListener('scroll', schedule, { passive: true })
   window.addEventListener('resize', schedule)
   window.addEventListener('keydown', escape)
   return () => {
     cancelAnimationFrame(frame)
     window.removeEventListener('scroll', schedule)
     window.removeEventListener('resize', schedule)
     window.removeEventListener('keydown', escape)
   }
 }, [])
 return <header className={`site-header nav-light nav-aura ${scrolled?'is-scrolled':''} ${overDark?'is-over-dark':''}`}><div className="header-inner"><a href="#inicio" aria-label="Haneson Vilhena — início" className="brand"><img width="640" height="214" src={import.meta.env.BASE_URL+'assets/hv-logo-640.webp'} alt="Haneson Vilhena"/></a><nav className="desktop-nav" aria-label="Navegação principal"><a href="#solucoes">Soluções</a><a href="#portfolio">Portfólio</a><a href="#planos">Planos</a></nav><div className="header-actions"><button type="button" className="circle-button nav-proposal" aria-label="Solicitar proposta" title="Solicitar proposta" onClick={() => { setOpen(false); onContact() }}><FileText size={18} strokeWidth={1.75} aria-hidden="true"/></button><button ref={menuButton} className="circle-button nav-menu-toggle" aria-label={open?'Fechar menu':'Abrir menu'} aria-expanded={open} aria-controls="project-menu" onClick={()=>setOpen(!open)}>{open?<X size={16} strokeWidth={1.5}/>:<Menu size={16} strokeWidth={1.5}/>}</button></div></div><AnimatePresence>{open&&<motion.nav id="project-menu" data-lenis-prevent="" className="project-menu" aria-label="Menu do projeto" initial={{opacity:0,scale:.95}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.95}} transition={{duration:.2,ease:[.23,1,.32,1]}}><span className="menu-label">EXPLORE SUA PRESENÇA DIGITAL</span>{[['Soluções','solucoes'],['Portfólio','portfolio'],['Benefícios','beneficios'],['Planos','planos'],['Sobre','sobre'],['Contato','contato']].map(([label,id])=><a key={id} href={`#${id}`} onClick={()=>setOpen(false)}>{label}<ArrowDown size={16}/></a>)}</motion.nav>}</AnimatePresence></header>
}
function AmbientGlow(){return <div className="ambient" aria-hidden="true"><div className="light-field field-one"/><div className="light-field field-two"/><div className="light-field field-gold"/></div>}
function HeroVisual() {
  const visual = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)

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

  return (
    <div ref={visual} className={paused ? 'hero-visual is-motion-paused' : 'hero-visual'}>
      <div className="hero-visual-halo" aria-hidden="true"/>
      <div className="composition-parallax">
        <div className="hero-art-drift">
          <picture className="hero-art">
            <source media="(max-width: 640px)" type="image/webp" srcSet={`${import.meta.env.BASE_URL}assets/hero-mobile-640.webp 640w, ${import.meta.env.BASE_URL}assets/ecossistema-itaipu-mobile.webp 937w`} sizes="100vw" width="937" height="1678"/>
            <source media="(max-width: 640px)" srcSet={`${import.meta.env.BASE_URL}assets/ecossistema-itaipu-mobile.png`} width="937" height="1678"/>
            <source type="image/webp" srcSet={`${import.meta.env.BASE_URL}assets/hero-desktop-1280.webp 1280w, ${import.meta.env.BASE_URL}assets/hero-desktop-1678.webp 1678w`} sizes="(max-width: 800px) 100vw, 60vw" width="1678" height="937"/>
            <img src={`${import.meta.env.BASE_URL}assets/marketing-lavanderia-desktop.png`} width="1678" height="937" alt="Máquina de lavanderia com o site real apresentado em notebook e celular" fetchPriority="high"/>
          </picture>
        </div>
      </div>
      <div className="hero-orbit" aria-hidden="true"><span className="hero-orbit-signal"/></div>
      <button className="hero-motion-toggle" type="button"
        aria-label={paused ? 'Retomar animação da Hero' : 'Pausar animação da Hero'}
        onClick={() => setPaused(value => !value)}>
        {paused ? <Play size={15} aria-hidden="true"/> : <Pause size={15} aria-hidden="true"/>}
      </button>
    </div>
  )
}
function ScrollIndicator(){return <a className="scroll-indicator" href="#a-solucao"><span className="scroll-line"/><span>EXPLORE O PRÓXIMO PASSO</span><ArrowDown size={13}/></a>}
function HeroSection(){return <section id="inicio" className="hero hero-light"><AmbientGlow/><div className="hero-grid page-width"><div className="hero-copy"><div className="eyebrow"><span/>PRESENÇA DIGITAL PARA LAVANDERIAS SELF-SERVICE</div><h1>{['SUA LAVANDERIA','MERECE SER','ENCONTRADA.'].map((line,i)=><span className="line-mask" key={line}><span className={i===2?'headline-line green':'headline-line'}>{line}</span></span>)}</h1><p className="hero-description">Atraia clientes da sua região com um site profissional, presença estratégica no Google, redes sociais e tráfego pago — tudo acompanhado por dados e métricas.</p><div className="chips">{heroServices.map(({ label, icon: Icon }) => <span key={label}><Icon aria-hidden="true" size={13} strokeWidth={1.7}/>{label}</span>)}</div><div className="hero-actions"><a className="primary-button cta-beam" href={example} target="_blank" rel="noreferrer"><span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-rim"/><span className="cta-beam-sweep"/></span>VER PROJETO REAL <ArrowUpRight size={19}/></a><a className="secondary-button" href="#a-solucao">CONHECER SOLUÇÕES <ArrowDown size={16}/></a></div></div><HeroVisual/></div><div className="hero-bottom page-width"><ScrollIndicator/><span>HANESON VILHENA <span className="muted">/</span> ESTRATÉGIA & PRESENÇA DIGITAL</span><span className="edition">01 — PRESENÇA</span></div></section>}
export default function App(){const root=useRef<HTMLDivElement>(null); const smoothScroll = useRef<Lenis | null>(null);
useEffect(()=>{const mm=gsap.matchMedia();mm.add({ desktop: '(min-width: 801px)', mobile: '(max-width: 800px)', motion: '(prefers-reduced-motion: no-preference)' },({conditions})=>{if(!conditions?.motion)return;const mobile=conditions.mobile;const lenis=new Lenis({anchors:{offset:-80},duration:1.05});smoothScroll.current = lenis;lenis.on('scroll',ScrollTrigger.update);const tick=(time:number)=>lenis.raf(time*1000);gsap.ticker.add(tick);const ctx=gsap.context(()=>{const tl=gsap.timeline({defaults:{ease:'power3.out',duration:.8}});tl.from('.site-header',{y:-12,opacity:0},0).from('.hero-copy .eyebrow',{y:12,opacity:0},.15).from('.headline-line',{yPercent:110,stagger:.1},.25).from('.hero-description, .chips, .hero-actions, .hero-note',{y:15,opacity:0,stagger:.08},.55);if(!mobile)tl.from('.hero-art',{y:26,scale:.98,opacity:.86,duration:1.05},.95);if(mobile){gsap.to('.composition-parallax',{y:-14,ease:'none',scrollTrigger:{trigger:'.hero-visual',start:'top 85%',end:'bottom 20%',scrub:true}});gsap.to('.hero-visual-halo',{y:15,opacity:.6,ease:'none',scrollTrigger:{trigger:'.hero-visual',start:'top 85%',end:'bottom 20%',scrub:true}});return}const scroll={trigger:'.hero',start:'top top',end:'bottom top',scrub:1.2};gsap.to('.composition-parallax',{y:-30,scrollTrigger:scroll});gsap.to('.ambient',{y:60,opacity:.65,scrollTrigger:scroll});},root);return()=>{ctx.revert();gsap.ticker.remove(tick);smoothScroll.current = null;lenis.destroy()}});return()=>mm.revert()},[])
return <MotionConfig reducedMotion="user"><div ref={root} onClickCapture={e=>{const link=(e.target as Element).closest('.hero a');if(link instanceof HTMLAnchorElement)trackClick({label:link.textContent?.trim()??'Hero',destination:link.getAttribute('href')??undefined})}}><a href="#problema" className="skip-link">Pular para o conteúdo</a><SiteHeader onContact={()=>{document.getElementById('contato')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});trackClick({label:'Solicitar proposta',destination:'#contato'})}}/><main><HeroSection/><CommercialSections scrollToPosition={position => { const lenis = smoothScroll.current; if (lenis) lenis.scrollTo(position, { immediate: true }); else window.scrollTo({ top: position, behavior: "instant" }) }}/></main></div></MotionConfig>}
