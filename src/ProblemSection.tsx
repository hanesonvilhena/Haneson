import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, CircleMinus, Image as ImageIcon, Search, Store } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { trackClick } from './analytics'
import './problem-journey.css'

gsap.registerPlugin(ScrollTrigger)

export const journeySteps = [
  { title: 'SEU CLIENTE JÁ ESTÁ PROCURANDO.', text: 'Quem busca por “lavanderia” no Google já precisa do serviço. Sua loja aparece?', label: 'O cliente procura', screen: { file: 'jornada-passo-1.webp', width: 1284, height: 2438, alt: 'Captura da primeira etapa da busca por lavanderia' }, annotation: 'Aparecer na busca', icon: Search },
  { title: 'SUA LOJA APARECE NO GOOGLE?', text: 'Um perfil incompleto pode dificultar sua visibilidade e abrir espaço para outras opções.', label: 'Sua loja aparece?', screen: { file: 'jornada-passo-2.webp', width: 1284, height: 2430, alt: 'Captura da segunda etapa da busca por lavanderia' }, annotation: 'Visibilidade local', icon: ImageIcon },
  { title: 'ELE ENCONTRA AS INFORMAÇÕES?', text: 'Um site conectado ao Google reúne preços, horários, fotos e localização para facilitar a visita.', label: 'As informações estão claras?', screen: { file: 'jornada-site-mobile.webp', width: 447, height: 831, alt: 'Captura do site da lavanderia em tela de celular' }, annotation: 'Um site reúne as respostas', icon: CircleMinus },
  { title: 'CLAREZA AJUDA NA ESCOLHA.', text: 'Ser encontrado é só o começo. Informações claras ajudam o cliente a considerar sua lavanderia.', label: 'A decisão acontece', screen: { file: 'jornada-passo-4.webp', width: 1284, height: 2341, alt: 'Captura da etapa final da jornada' }, annotation: 'Informações que dão confiança', icon: Store },
]

function DesktopJourneyCaptures({ active }: { active: number }) {
  const [ready, setReady] = useState<number[]>([])
  const [visible, setVisible] = useState(0)
  const displayed = ready.includes(active) ? active : visible

  useEffect(() => {
    if (ready.includes(active)) setVisible(active)
  }, [active, ready])

  return journeySteps.map(({ screen }, index) => (
    <img
      key={screen.file}
      className="journey-phone-capture"
      src={import.meta.env.BASE_URL + 'assets/' + screen.file}
      alt={screen.alt}
      width={screen.width}
      height={screen.height}
      loading="lazy" fetchPriority="low"
      decoding="async"
      draggable={false}
      style={{ visibility: index === displayed ? 'visible' : 'hidden' }}
      aria-hidden={index !== displayed}
      onLoad={async ({ currentTarget }) => {
        try {
          await currentTarget.decode()
          setReady(previous => [...previous, index])
        } catch {
          // Keep the current capture if the next image cannot be decoded.
        }
      }}
    />
  ))
}

function JourneyPhone({ active, reduced, direction }: { active: number; reduced: boolean; direction?: number }) {
  const mobile = direction !== undefined
  const screen = journeySteps[active].screen
  return <div className="journey-stage" data-scene={active + 1}><div className="journey-scene-halo"/><div className="journey-relief journey-relief-one"/><div className="journey-relief journey-relief-two"/><div className="journey-phone-depth"><motion.div className="journey-phone" ><div className="journey-phone-buttons"/><div className="journey-phone-screen journey-phone-screen--capture">{mobile ? <AnimatePresence initial={false}><motion.img className="journey-phone-capture" key={screen.file} src={import.meta.env.BASE_URL + 'assets/' + screen.file} alt={screen.alt} width={screen.width} height={screen.height} loading="lazy" fetchPriority="low" decoding="async" draggable={false} initial={reduced ? false : { opacity: 0, x: direction * 8 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: reduced ? 0 : .2 }}/></AnimatePresence> : <DesktopJourneyCaptures active={active}/>}</div></motion.div><motion.div className="journey-annotation" key={`note-${active}`} initial={mobile && !reduced ? { opacity: 0, x: direction * 8 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: reduced ? 0 : .2 }}><span className="journey-annotation-icon"><ArrowUpRight size={14} strokeWidth={2} aria-hidden="true"/></span><span>{journeySteps[active].annotation}</span></motion.div></div><div className="journey-stage-shadow"/></div>
}

function JourneyControls({ active, onSelect }: { active: number; onSelect: (index: number) => void }) {
  return <div className="journey-scene-controls" role="group" aria-label="Explorar as etapas da jornada">{journeySteps.map((step, i) => <button key={step.label} type="button" aria-label={`Ver etapa ${i + 1}: ${step.label}`} aria-pressed={active === i} onClick={() => onSelect(i)}><span>0{i + 1}</span><step.icon size={15} aria-hidden="true"/></button>)}</div>
}

function JourneyPager({ active, onMove }: { active: number; onMove: (delta: number) => void }) {
  return <div className="journey-step-pager" role="group" aria-label="Passar imagens da jornada">
    <button type="button" aria-label="Cena anterior" onClick={() => onMove(-1)}><ChevronLeft size={18} aria-hidden="true"/></button>
    <span className="journey-mobile-carousel-count">0{active + 1} / 0{journeySteps.length}</span>
    <button type="button" aria-label="Próxima cena" onClick={() => onMove(1)}><ChevronRight size={18} aria-hidden="true"/></button>
  </div>
}

export default function ProblemSection() {
  const section = useRef<HTMLElement>(null)
  const mobileCarousel = useRef<HTMLDivElement>(null)
  const mobilePin = useRef<ScrollTrigger | null>(null)
  const mobileViewport = useRef<HTMLDivElement>(null)
  const chapters = useRef<(HTMLLIElement | null)[]>([])
  const [active, setActive] = useState(0)
  const [direction, setDirection] = useState(1)
  const hasInteracted = useRef(false)
  const swipeStart = useRef<{ id: number; x: number; y: number } | null>(null)
  const reduced = useReducedMotion() ?? false

  useEffect(() => {
    const viewport = mobileViewport.current
    if (!viewport) return
    const fit = () => {
      const { width, height } = viewport.getBoundingClientRect()
      if (width > 0 && height > 0) {
        const scale = Math.min(1, Math.max(0, width - 64) / 296, Math.max(0, height - 16) / 574)
        viewport.style.setProperty('--journey-scene-scale', String(scale))
      }
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const carousel = mobileCarousel.current
    if (!carousel) return
    const media = gsap.matchMedia()
    media.add('(max-width: 900px)', () => {
      const pin = ScrollTrigger.create({
        trigger: carousel,
        start: 'top 80px',
        end: () => '+=' + Math.max(480, window.innerHeight),
        pin: true,
        anticipatePin: 1,
        onToggle: self => carousel.toggleAttribute('data-journey-pinned', self.isActive),
        onUpdate: self => {
          const step = Math.min(journeySteps.length - 1, Math.floor(self.progress * journeySteps.length))
          setActive(step)
        },
      })
      mobilePin.current = pin
      let gesture: { x: number; y: number; step: number; handled: boolean; button: HTMLButtonElement | null } | null = null

      const start = (event: TouchEvent) => {
        const touch = event.touches[0]
        gesture = pin.isActive && event.touches.length === 1
          ? {
            x: touch.clientX,
            y: touch.clientY,
            step: Math.min(journeySteps.length - 1, Math.floor(pin.progress * journeySteps.length)),
            handled: false,
            button: (event.target as Element).closest<HTMLButtonElement>('.journey-step-pager button'),
          }
          : null
      }
      const move = (event: TouchEvent) => {
        if (!gesture || gesture.handled || event.touches.length !== 1) return
        const touch = event.touches[0]
        const delta = gesture.y - touch.clientY
        if (Math.abs(delta) < 42 || Math.abs(delta) <= Math.abs(touch.clientX - gesture.x)) return
        const direction = delta > 0 ? 1 : -1
        gesture.handled = true
        if (gesture.step + direction < 0 || gesture.step + direction >= journeySteps.length) {
          const boundary = direction > 0 ? pin.end : pin.start
          window.scrollTo({ top: boundary + 88 * direction, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
          return
        }
        selectMobileStep(direction, gesture.step)
      }
      const cancel = () => { gesture = null }
      const end = (event: TouchEvent) => {
        const tap = gesture
        cancel()
        const touch = event.changedTouches[0]
        if (!tap?.button || tap.handled || !touch || !event.cancelable) return
        if (Math.hypot(touch.clientX - tap.x, touch.clientY - tap.y) > 10) return
        // Activate once even when the browser suppresses a click after a pinned swipe.
        event.preventDefault()
        tap.button.click()
      }
      carousel.addEventListener('touchstart', start, { passive: true })
      carousel.addEventListener('touchmove', move, { passive: true })
      carousel.addEventListener('touchend', end, { passive: false })
      carousel.addEventListener('touchcancel', cancel)
      return () => {
        mobilePin.current = null
        carousel.removeAttribute('data-journey-pinned')
        carousel.removeEventListener('touchstart', start)
        carousel.removeEventListener('touchmove', move)
        carousel.removeEventListener('touchend', end)
        carousel.removeEventListener('touchcancel', cancel)
      }
    })
    return () => media.revert()
  }, [])

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add({ desktop: '(min-width: 901px)', mobile: '(max-width: 900px)', motion: '(prefers-reduced-motion: no-preference)', static: '(prefers-reduced-motion: reduce)' }, context => {
      const canAnimate = context.conditions?.motion
      const isMobile = context.conditions?.mobile
      const ctx = gsap.context(() => {
        chapters.current.forEach((chapter, i) => {
          if (!chapter || isMobile) return
          ScrollTrigger.create({ trigger: chapter, start: 'top 58%', end: 'bottom 58%', onToggle: self => { if (self.isActive) setActive(i) } })
          if (canAnimate && !isMobile) gsap.from(chapter.querySelector('.journey-chapter-copy'), { y: 23, opacity: 0, duration: .7, ease: 'power2.out', scrollTrigger: { trigger: chapter, start: 'top 88%', once: true } })
        })
        if (canAnimate) {
          if (isMobile) gsap.from('.journey-mobile-scene-motion', { y: 14, opacity: .65, ease: 'none', scrollTrigger: { trigger: '.journey-mobile-phone-viewport', start: 'top 90%', end: 'top 56%', scrub: true } })
          gsap.from('.journey-title-word', { yPercent: 110, duration: .85, stagger: .06, ease: 'power3.out', scrollTrigger: { trigger: '.journey-heading', start: 'top 86%', once: true } })
          gsap.from('.journey-intro', { y: 15, opacity: 0, duration: .8, scrollTrigger: { trigger: '.journey-intro', start: 'top 90%', once: true } })
          if (!isMobile) gsap.from('.journey-visual-column .journey-phone-depth', { y: 35, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.journey-visual-column .journey-stage', start: 'top 86%', once: true } })
          if (!isMobile) gsap.fromTo('.journey-rail-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.journey-narrative', start: 'top 58%', end: 'bottom 58%', scrub: .5 } })
          if (!isMobile) gsap.fromTo('.journey-visual-column .journey-scene-halo', { scale: .9, y: -12 }, { scale: 1.1, y: 15, ease: 'none', scrollTrigger: { trigger: '.journey-story', start: 'top 75%', end: 'bottom 40%', scrub: 1 } })
          gsap.from('.journey-closing-word', { opacity: 0, y: 15, stagger: .035, duration: .65, ease: 'power2.out', scrollTrigger: { trigger: '.journey-closing', start: 'top 85%', once: true } })
        }
      }, section)
      let mounted = true
      let refreshFrame = 0
      const refresh = () => { if (mounted) { cancelAnimationFrame(refreshFrame); refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh()) } }
      document.fonts.ready.then(refresh)
      window.addEventListener('orientationchange', refresh)
      refresh()
      return () => { mounted = false; cancelAnimationFrame(refreshFrame); window.removeEventListener('orientationchange', refresh); ctx.revert() }
    })
    return () => mm.revert()
  }, [])

  function selectStep(index: number) {
    setActive(index)
    if (window.matchMedia('(min-width: 901px)').matches) chapters.current[index]?.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' })
  }

  function selectMobileStep(delta: number, startIndex?: number) {
    hasInteracted.current = true
    setDirection(delta)
    const pin = mobilePin.current
    if (!pin?.isActive) {
      setActive(index => gsap.utils.clamp(0, journeySteps.length - 1, index + delta))
      return
    }
    const index = Math.min(journeySteps.length - 1, Math.floor(pin.progress * journeySteps.length))
    const next = gsap.utils.clamp(0, journeySteps.length - 1, (startIndex ?? index) + delta)
    if (next === index) return
    setActive(next)
    const progress = next === journeySteps.length - 1 ? 1 : (next + .5) / journeySteps.length
    pin.scroll(Math.min(pin.end - 4, pin.start + (pin.end - pin.start) * progress))
    ScrollTrigger.update()
  }

  return <section ref={section} className="hv-section hv-problem journey-problem" id="problema" aria-labelledby="problem-title"><div className="journey-background" aria-hidden="true"><div className="journey-background-grid"/><div className="journey-background-relief"/></div><div className="hv-container"><header className="journey-heading"><div className="journey-eyebrow"><span/>O PROBLEMA<span/></div><h2 id="problem-title"><span className="journey-title-mask">{['SUA', 'LOJA', 'ESTÁ', 'SENDO'].map(word => <span key={word} className="journey-title-word">{word} </span>)}</span><span className="journey-title-mask"><em className="journey-title-word">ENCONTRADA?</em></span></h2><p className="journey-intro">Antes da visita, o cliente pesquisa e compara. Sua lavanderia aparece no Google e mostra o que ele precisa saber?</p></header><div className="journey-story"><div ref={mobileCarousel} className="journey-mobile-carousel" data-lenis-prevent-touch><div className="journey-mobile-carousel-surface"><div className="journey-mobile-live-copy" aria-live="polite" aria-atomic="true"><motion.div key={active} initial={reduced || !hasInteracted.current ? false : {opacity:.65}} animate={{opacity:1}} transition={{duration:reduced?0:.18}}><div className="journey-chapter-label"><span>0{active+1}</span>A JORNADA DE UM CLIENTE</div><h3 aria-label={journeySteps[active].title}>{journeySteps[active].label}</h3><p>{journeySteps[active].text}</p></motion.div></div><div ref={mobileViewport} className="journey-mobile-phone-viewport"><div className="journey-mobile-phone-canvas"
    onPointerDown={event => {
      if (event.pointerType === 'mouse' || !event.isPrimary) return
      swipeStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
      event.currentTarget.setPointerCapture(event.pointerId)
    }}
    onPointerCancel={() => { swipeStart.current = null }}
    onPointerUp={event => {
      const start = swipeStart.current
      if (start?.id !== event.pointerId) return
      swipeStart.current = null
      const x = event.clientX - start.x
      const y = event.clientY - start.y
      if (Math.abs(x) >= 40 && Math.abs(x) > Math.abs(y) * 1.4) selectMobileStep(x < 0 ? 1 : -1)
    }}>
    <div className="journey-mobile-aura" aria-hidden="true"><i/><span/></div><div className="journey-mobile-scene-motion"><JourneyPhone active={active} reduced={reduced} direction={direction}/></div></div><JourneyPager active={active} onMove={selectMobileStep}/></div><p className="journey-mobile-carousel-disclaimer">Deslize para cima ou use as setas</p></div></div><div className="journey-visual-column"><div className="journey-visual-sticky"><div className="journey-visual-label"><span className="journey-tiny-square"/> A JORNADA DE UM CLIENTE <span>0{active + 1} / 04</span></div><div className="journey-desktop-device"><JourneyPhone active={active} reduced={reduced}/><JourneyControls active={active} onSelect={selectStep}/><JourneyPager active={active} onMove={delta => selectStep((active + delta + journeySteps.length) % journeySteps.length)}/></div><p className="journey-demo-disclaimer">Demonstração genérica. Não representa um resultado real do Google nem uma loja específica.</p></div></div><div className="journey-narrative-shell"><span className="journey-rail" aria-hidden="true"><span className="journey-rail-fill"/></span><ol className="journey-narrative">{journeySteps.map((step, i) => <li ref={el => { chapters.current[i] = el }} key={step.label} id={`jornada-etapa-${i + 1}`} className={`journey-chapter${active === i ? ' is-active' : ''}`}><div className="journey-chapter-marker" aria-hidden="true"><span/></div><div className="journey-chapter-copy"><div className="journey-chapter-label"><span>0{i + 1}</span>{step.label}</div><h3>{step.title}</h3><p>{step.text}</p></div></li>)}</ol></div></div><div className="journey-closing"><span className="journey-closing-rule" aria-hidden="true"/><p className="journey-closing-kicker">O CLIENTE DECIDE ANTES DE CHEGAR.</p><h3>{['NÃO', 'BASTA', 'TER', 'UMA', 'BOA', 'LAVANDERIA.'].map(word => <span className="journey-closing-word" key={word}>{word} </span>)}<br/>{['SEUS', 'CLIENTES', 'PRECISAM'].map(word => <span className="journey-closing-word" key={word}>{word} </span>)}<em className="journey-closing-word">ENCONTRÁ-LA.</em></h3><a className="hv-button journey-solution-cta" href="#solucoes" onClick={() => trackClick({ label: 'DESCOBRIR COMO MELHORAR', destination: '#solucoes' })}>DESCOBRIR COMO MELHORAR <ArrowUpRight size={17} aria-hidden="true"/></a><div className="journey-next"><span/>A SEGUIR: A SOLUÇÃO <ArrowDown size={13}/></div></div></div></section>
}
