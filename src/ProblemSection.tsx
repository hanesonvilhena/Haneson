import SectionLabel from './SectionLabel'
import RevealText from './RevealText'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { journeyPosterPreview } from './journeyPoster'
import { MapPin, MousePointer2, Search, Store } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
import './journey-flow.css'
import './journey-mobile-captions.css'
import './journey-heading.css'

export const journeySteps = [
  { title: 'Ele pesquisa.', text: 'Ele procura uma lavanderia por perto no Google e compara as primeiras opções que aparecem.', context: 'Google', file: 'motion-01-website.mp4', poster: 'motion-01-poster.webp', alt: 'Busca por lavanderia em Itaipu e resultados locais no Google' },
  { title: 'Ele encontra.', text: 'Ele conhece sua loja pelo perfil no Google. Fotos, avaliações e informações atualizadas ajudam a transmitir confiança.', context: 'Perfil da Empresa', file: 'motion-02-website.mp4', poster: 'motion-02-poster.webp', alt: 'Perfil da lavanderia no Google com fotos, avaliações e informações' },
  { title: 'Ele escolhe.', text: 'No site, ele consulta serviços, preços e localização e traça a rota até a loja. Essas informações também ajudam o Google a entender sua lavanderia.', context: 'Site e localização', file: 'motion-03-site-2026-12-14.mp4', poster: 'motion-03-poster-fast-20261214.webp', alt: 'Site da lavanderia e rota para chegar à loja' },
]

export default function ProblemSection() {
  const section = useRef<HTMLElement>(null)
  const heading = useRef<HTMLElement>(null)
  const videos = useRef<(HTMLVideoElement | null)[]>([])
  const reduced = useReducedMotion()
  const enabled = !reduced
  const [failed, setFailed] = useState<number[]>([])

  useEffect(() => {
    const node = heading.current
    if (!node || reduced || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      node.dataset.journeyEntered = 'true'
      observer.disconnect()
    }, { threshold: .45, rootMargin: '-80px 0px 0px' })
    observer.observe(node)
    return () => { observer.disconnect(); delete node.dataset.journeyEntered }
  }, [reduced])

  useEffect(() => {
    const elements = videos.current.filter((video): video is HTMLVideoElement => !!video)
    const ratios = new Map<HTMLVideoElement, number>()
    const loadPoster = (video: HTMLVideoElement) => {
      if (video.dataset.poster && video.getAttribute('poster') !== video.dataset.poster) video.poster = video.dataset.poster
    }
    let current: HTMLVideoElement | undefined
    const update = () => {
      const next = !document.hidden && enabled
        ? elements.reduce<HTMLVideoElement | undefined>((best, video) => {
          const ratio = ratios.get(video) ?? 0
          return ratio >= .25 && ratio > (best ? ratios.get(best) ?? 0 : 0) ? video : best
        }, undefined)
        : undefined
      if (current === next) return
      elements.forEach(video => { if (video !== next) video.pause() })
      current = next
      if (next) {
        loadPoster(next)
        if (!next.getAttribute('src')) next.src = next.dataset.src!
        if (next.ended) next.currentTime = 0
        void next.play().catch(() => { /* Posters remain visible if autoplay is unavailable. */ })
      }
    }
    // Prepare the real poster ahead of scrolling, preserving the original phone sizing.
    const posters = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        loadPoster(entry.target as HTMLVideoElement)
        posters.unobserve(entry.target)
      })
    }, { rootMargin: '900px 0px' })
    // Video playback and its existing warmup distance remain unchanged.
    const loader = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const video = entry.target as HTMLVideoElement
        if (!entry.isIntersecting || video.getAttribute('src')) return
        video.src = video.dataset.src!
        loader.unobserve(video)
      })
    }, { rootMargin: '350px 0px' })
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        ratios.set(entry.target as HTMLVideoElement, entry.intersectionRatio)
        entry.target.closest('.jf-scene')?.classList.toggle('jf-in-view', entry.intersectionRatio >= .25)
      })
      update()
    }, { threshold: Array.from({ length: 21 }, (_, index) => index / 20), rootMargin: '-96px 0px 0px' })
    elements.forEach(video => { if (video.dataset.poster) posters.observe(video); loader.observe(video); observer.observe(video) })
    document.addEventListener('visibilitychange', update)
    return () => {
      loader.disconnect()
      posters.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
      elements.forEach(video => video.pause())
    }
  }, [enabled])

  useEffect(() => {
    if (!section.current || reduced || !('IntersectionObserver' in window)) return
    const animations = new Set<Animation>()
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        const animation = entry.target.animate(
          [{ opacity: .35, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 300, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
        )
        animations.add(animation)
        void animation.finished.then(() => animations.delete(animation)).catch(() => {})
        observer.unobserve(entry.target)
      })
    }, { threshold: .08 })
    section.current.querySelectorAll('.jf-scene').forEach(scene => observer.observe(scene))
    return () => { observer.disconnect(); animations.forEach(animation => animation.cancel()) }
  }, [reduced])

  useEffect(() => {
    if (!section.current || reduced) return
    const context = gsap.context(() => {
      gsap.fromTo('.jf-trace-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: {
        trigger: '.jf-scenes', start: 'top 65%', end: 'bottom 65%', scrub: true,
      } })
    }, section)
    return () => context.revert()
  }, [reduced])

  useEffect(() => {
    const element = section.current
    if (!element) return
    const mobile = window.matchMedia('(max-width: 800px)')
    const captions = [...element.querySelectorAll<HTMLElement>('.jf-copy')]
    const navbar = document.querySelector<HTMLElement>('.site-header .header-inner')
    const phone = element.querySelector<HTMLElement>('.jf-phone')
    let frame = 0
    let previous = ''
    let disposed = false
    const measure = () => {
      frame = 0
      if (!mobile.matches || disposed) return
      const captionHeight = Math.ceil(Math.max(...captions.map(caption => caption.getBoundingClientRect().height)))
      const navOffset = Math.max(88, Math.ceil((navbar?.getBoundingClientRect().bottom ?? 78) + 10))
      const style = phone ? getComputedStyle(phone) : null
      const chrome = style ? ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce((sum, property) => sum + parseFloat(style[property as keyof CSSStyleDeclaration] as string), 0) : 30
      const key = [captionHeight, navOffset, chrome].join(':')
      if (key === previous) return
      previous = key
      element.style.setProperty('--jf-caption-space', captionHeight + 'px')
      element.style.setProperty('--jf-nav-offset', navOffset + 'px')
      element.style.setProperty('--jf-phone-chrome', chrome + 'px')
      ScrollTrigger.refresh()
    }
    const schedule = () => {
      if (!frame && !disposed) frame = requestAnimationFrame(measure)
    }
    const observer = new ResizeObserver(schedule)
    captions.forEach(caption => observer.observe(caption))
    if (navbar) observer.observe(navbar)
    window.addEventListener('resize', schedule, { passive: true })
    mobile.addEventListener('change', schedule)
    void document.fonts.ready.then(schedule)
    schedule()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', schedule)
      mobile.removeEventListener('change', schedule)
    }
  }, [])

  const asset = (file: string) => import.meta.env.BASE_URL + 'assets/' + file
  return <section ref={section} id="problema" className="hv-section hv-journey-flow" aria-labelledby="jf-title">
    <div className="jf-inner">
      <header ref={heading} className="jf-header">
        <div>
          <SectionLabel className="jf-eyebrow" tone="dark">A jornada do seu cliente</SectionLabel>
          <RevealText as="h2" id="jf-title"><span>Da busca no Google</span>{' '}<span>à visita à sua lavanderia.</span></RevealText>
          <RevealText as="p" variant="body" className="jf-header-intro">Antes de sair de casa, ele pesquisa, compara as opções e escolhe onde ir. Veja esse caminho.</RevealText>
          <div className="jf-journey-preview" aria-hidden="true">
            <span className="jf-preview-path"><i/></span>
            <span className="jf-preview-stop"><span className="jf-preview-icon"><Search size={19}/></span><span>Busca</span></span>
            <span className="jf-preview-stop"><span className="jf-preview-icon"><MapPin size={19}/></span><span>Localização</span></span>
            <span className="jf-preview-stop"><span className="jf-preview-icon"><Store size={19}/></span><span>Sua loja</span></span>
          </div>
        </div>
      </header>
      <div className="jf-story"><div className="jf-trace" aria-hidden="true"><span className="jf-trace-fill"/></div><ol className="jf-scenes">
        {journeySteps.map((step, index) => <li key={step.file} className="jf-scene">
          <article data-step={`0${index + 1}`} className="jf-chapter" aria-labelledby={`jf-step-${index}`}>
            <div className="jf-copy"><span className="jf-card-light" aria-hidden="true"/><span className="jf-step"><span>0{index + 1}</span><MousePointer2 className="jf-click" size={15} aria-hidden="true"/>{step.context}</span><h3 id={`jf-step-${index}`}>{step.title}</h3><p>{step.text}</p></div>
            <figure className="jf-media">
              <div className="jf-phone"><span className="jf-phone-speaker" aria-hidden="true"/><video ref={element => { videos.current[index] = element }} data-src={asset(step.file)} data-poster={index===2?asset(step.poster):undefined} poster={index===2?journeyPosterPreview:asset(step.poster)} width={index===2?1080:720} height={index===2?2278:1520} muted playsInline loop preload="none" aria-label={step.alt} onError={() => setFailed(previous => previous.includes(index) ? previous : [...previous, index])}/></div>
              {failed.includes(index) && <figcaption role="status">Vídeo indisponível. Confira a descrição desta etapa acima.</figcaption>}
            </figure>
          </article>
        </li>)}
      </ol></div>
      <p className="jf-example">Jornada ilustrada com a #1 Lavanderia Express Itaipu.</p>
    </div>
  </section>
}
