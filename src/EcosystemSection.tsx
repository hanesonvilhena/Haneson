import SectionLabel from './SectionLabel'
import RevealText from './RevealText'
import { useEffect, useRef, useState } from 'react'
import { Monitor, Store } from 'lucide-react'
import { siteConfig } from './siteConfig'
import './ecosystem.css'

type Connection = { id: string; path: string; delay: number; output?: boolean }
const channels = [
  { name: 'Perfil no Google', file: 'google meu negócio logo.webp' },
  { name: 'Instagram', file: 'instagram.webp' },
  { name: 'Facebook', file: 'facebook.webp' },
  { name: 'WhatsApp', file: 'whatsapp.webp' },
  { name: 'Google Ads', file: 'google ads.webp' },
  { name: 'Meta Ads', file: 'meta ads.webp' },
  { name: 'Google Analytics', file: 'google anali.webp' },
  { name: 'Tag Manager', file: 'google tag manager.webp' },
]
const navigationChannels = [
  { name: 'Waze', file: 'waze.png' },
  { name: 'Google Maps', file: 'google-maps.svg' },
]
export default function EcosystemSection({ compact = false, onWebsiteClick }: { compact?: boolean; onWebsiteClick?: () => void } = {}) {
  const activeChannels = [...channels, ...navigationChannels]
  const asset = (file: string) => (compact ? '/' : import.meta.env.BASE_URL) + 'assets/' + encodeURIComponent(file)
  const siteSources = [320,480,640].map(width => `${asset(`site-screen-20261214-${width}.webp`)} ${width}w`).join(', ') + `, ${asset('ecosystem-site-mobile-2026-12-13.jpeg')} 814w`
  const diagram = useRef<HTMLDivElement>(null)
  const [connections, setConnections] = useState<Connection[]>([])
  const [size, setSize] = useState({ width: 1100, height: 560 })

  useEffect(() => {
    const container = diagram.current
    if (!container) return
    let frame = 0
    let disposed = false
    const measure = () => {
      frame = 0
      if (disposed) return
      const bounds = container.getBoundingClientRect()
      const phone = container.querySelector<HTMLElement>('.ec-site-link')?.getBoundingClientRect()
      const machine = container.querySelector<HTMLElement>('.ec-washer-anchor')?.getBoundingClientRect()
      if (!phone || !machine || !bounds.width) return
      const mobile = compact || window.matchMedia('(max-width: 700px)').matches
      const hubX = phone.left - bounds.left + phone.width / 2
      const hubY = phone.top - bounds.top + phone.height / 2
      const secondBank = container.querySelector<HTMLElement>('.ec-tool-4 .ec-logo')?.getBoundingClientRect()
      const paths: Connection[] = [...container.querySelectorAll<HTMLElement>('.ec-logo')].map((node, index) => {
        const nodeBounds = node.getBoundingClientRect()
        const x = nodeBounds.left - bounds.left + nodeBounds.width / 2
        const y = nodeBounds.top - bounds.top + nodeBounds.height / 2
        const rightSide = x > hubX
        const startX = x + (rightSide ? -1 : 1) * nodeBounds.width / 2
        const endX = phone.left - bounds.left + (rightSide ? phone.width : 0)
        const row = index < 4 ? index : index < 8 ? index - 4 : 4
        if (!mobile && secondBank) {
          // Route the outer bank through the gaps above the inner icons.
          // Interleave phone ports in the same order to avoid crossed wires.
          const outerBank = index < 4 || index === 8
          const portY = hubY + (row * 2 + (outerBank ? 0 : 1) - 4.5) * 20
          if (outerBank) {
            const laneX = (startX + secondBank.left - bounds.left) / 2
            const gapY = y - 42
            const exitX = secondBank.right - bounds.left + 14
            const bend = Math.min(18, (laneX - startX) / 2)
            return { id: 'channel-' + index, path: `M ${startX} ${y} C ${laneX} ${y}, ${laneX - bend} ${gapY}, ${laneX + bend} ${gapY} L ${exitX} ${gapY} C ${exitX + (endX - exitX) * .5} ${gapY}, ${endX - 24} ${portY}, ${endX} ${portY}`, delay: index * .08 }
          }
          const controlX = startX + (endX - startX) * .55
          return { id: 'channel-' + index, path: `M ${startX} ${y} C ${controlX} ${y}, ${endX - 24} ${portY}, ${endX} ${portY}`, delay: index * .08 }
        }
        const endY = hubY + (row - 2) * (mobile ? 22 : 30)
        const control = (startX + endX) / 2
        return { id: 'channel-' + index, path: `M ${startX} ${y} C ${control} ${y}, ${control} ${endY}, ${endX} ${endY}`, delay: index * .08 }
      })
      const fromX = mobile ? hubX : phone.right - bounds.left
      const label = compact ? null : container.querySelector('.ec-site-label')?.getBoundingClientRect()
      const fromY = mobile ? (label?.bottom ?? phone.bottom) - bounds.top + (compact ? 4 : 18) : hubY
      const toX = machine.left - bounds.left + machine.width * (mobile ? .5 : .12)
      const toY = machine.top - bounds.top + machine.height * (mobile ? .13 : .55)
      const path = mobile
        ? `M ${fromX} ${fromY} C ${fromX} ${fromY + 30}, ${toX} ${toY - 25}, ${toX} ${toY}`
        : `M ${fromX} ${fromY} C ${fromX + 65} ${fromY}, ${toX - 65} ${toY}, ${toX} ${toY}`
      paths.push({ id: 'to-laundry', path, delay: compact ? 2.4 : 2.9, output: true })
      setSize({ width: bounds.width, height: bounds.height })
      setConnections(previous => JSON.stringify(previous) === JSON.stringify(paths) ? previous : paths)
    }
    const schedule = () => { if (!frame && !disposed) frame = requestAnimationFrame(measure) }
    const resize = new ResizeObserver(schedule)
    resize.observe(container)
    const phone = container.querySelector('.ec-phone')
    if (phone) resize.observe(phone)
    const images = [...container.querySelectorAll('img')]
    images.forEach(img => img.addEventListener('load', schedule))
    const visible = new IntersectionObserver(([entry]) => {
      container.toggleAttribute('data-ec-visible', entry.isIntersecting && !document.hidden)
      if (entry.isIntersecting) container.setAttribute('data-ec-entered', '')
    }, { threshold: .1 })
    visible.observe(container)
    const visibility = () => {
      const rect = container.getBoundingClientRect()
      container.toggleAttribute('data-ec-visible', !document.hidden && rect.bottom > 0 && rect.top < innerHeight)
    }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('resize', schedule, { passive: true })
    void document.fonts.ready.then(schedule)
    schedule()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      visible.disconnect()
      images.forEach(img => img.removeEventListener('load', schedule))
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('resize', schedule)
    }
  }, [compact])

  return <section id={compact ? undefined : 'solucoes'} className={`hv-section hv-ecosystem${compact ? ' ec-compact' : ''}`} aria-labelledby={compact ? undefined : 'ecosystem-title'} aria-label={compact ? 'Ferramentas conectadas ao site e à lavanderia' : undefined}>
    {!compact && <span id="a-solucao" className="hv-anchor-alias" aria-hidden="true"/>}
    <div className="ec-inner">
      {!compact && <header className="ec-heading"><SectionLabel className="ec-kicker">A solução</SectionLabel><RevealText as="h2" id="ecosystem-title"><span className="ec-title-line">Todos os canais</span>{' '}<span className="ec-title-line">conectados.</span></RevealText><RevealText as="p" variant="body">Google, redes sociais e anúncios conectados ao seu site para levar mais clientes até sua lavanderia.</RevealText></header>}
      <figure className="ec-figure" aria-labelledby={compact ? 'case-ec-caption' : 'ec-caption'}>
        <div ref={diagram} className="ec-diagram">
          <svg className="ec-connections" viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true" preserveAspectRatio="none">
            {connections.map(connection => <path key={connection.id} d={connection.path} className={connection.output ? 'ec-line ec-line-output' : 'ec-line'}/>)}
          </svg>
          <div className="ec-pulses" aria-hidden="true">{connections.map(connection => <span key={connection.id} className={`ec-pulse${connection.output ? ' ec-pulse-output' : ''}`} style={{ offsetPath: `path('${connection.path}')`, animationDelay: `${connection.delay}s` }}><i className="ec-signal-head"/></span>)}</div>
          <div className="ec-tools">{activeChannels.map((channel, index) => <div key={channel.name} className={`ec-tool ec-tool-${index}`}>
            <div className="ec-logo"><img src={asset(channel.file)} alt="" width={48} height={48} loading="lazy" decoding="async"/></div><span>{channel.name}</span>
          </div>)}</div>
          <div className="ec-site"><a className="ec-site-link" href={siteConfig.projectUrl} target="_blank" rel="noopener noreferrer" onClick={onWebsiteClick} aria-label="Ver o site real da Lavanderia Itaipu (nova aba)"><div className="ec-phone"><img src={asset('ecosystem-site-mobile-2026-12-13.jpeg')} srcSet={siteSources} sizes={compact?'126px':'(max-width: 900px) 144px, 176px'} alt="Site da Lavanderia Itaipu exibido no celular" width={814} height={1600} loading={compact?'eager':'lazy'} fetchPriority={compact?'high':undefined} decoding="async"/></div></a><p className="ec-site-label ec-destination-label"><Monitor aria-hidden="true"/><span>{compact ? 'Site da unidade' : 'Seu site'}</span></p></div>
          <div className="ec-laundry ec-laundry-storefront"><div className="ec-washer-anchor"><img className="ec-washer-image" srcSet={compact?[360,540].map(width=>`${asset('case-storefront-20261214-'+width+'.webp')} ${width}w`).join(', ')+', '+asset('lavanderia-storefront.webp')+' 900w':undefined} sizes={compact?'174px':undefined} src={asset('lavanderia-storefront.webp')} alt="Ilustração de uma lavanderia sem marca, com fachada roxa e máquinas visíveis pela vitrine" width={900} height={900} loading={compact?'eager':'lazy'} fetchPriority={compact?'high':undefined} decoding="async"/></div><p className="ec-destination-label"><Store aria-hidden="true"/><span>{compact ? 'Visita à lavanderia' : 'Sua lavanderia'}</span></p></div>
        </div>
        <figcaption id={compact ? 'case-ec-caption' : 'ec-caption'} className="hv-sr-only">{activeChannels.map(channel => channel.name).join(', ')} conectados ao site, que direciona o cliente à lavanderia.</figcaption>
      </figure>
    </div>
  </section>
}
