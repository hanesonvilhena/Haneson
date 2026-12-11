import AccentIcon, { type IconTone } from './AccentIcon'
import './InvestmentMotion.css'
import SectionLabel from './SectionLabel'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowDown, ArrowUpRight, Check, CreditCard, Globe2, MapPin, Megaphone, MessageCircle, Monitor, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react'
import RevealText from './RevealText'
import { brl, implementationPlans, monthlyPlans, planMessage, siteConfig, whatsappUrl } from './siteConfig'
import { trackClick } from './analytics'

function useInvestmentEntrance() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const section = root.current
    if (!section) return
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const running = new Set<Animation>()
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        entry.target.setAttribute('data-arrived', 'true')
        if (preference.matches) continue
        const animation = entry.target.animate([{ opacity: .55, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 650, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' })
        running.add(animation)
        animation.onfinish = () => running.delete(animation)
        entry.target.querySelectorAll('.ip-visual-node, .ip-process-step, .ip-plan li').forEach((node, index) => {
          const reveal = node.animate([{ opacity: .3, transform: 'translateY(9px) scale(.96)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 550, delay: Math.min(index * 110, 770), easing: 'cubic-bezier(0.23, 1, 0.32, 1)' })
          running.add(reveal)
          reveal.onfinish = () => running.delete(reveal)
        })
      }
    }, { threshold: .12 })
    section.querySelectorAll('[data-investment-reveal]').forEach(card => observer.observe(card))
    const visuals=new Map<HTMLElement,boolean>()
    const syncVisuals=()=>visuals.forEach((visible,visual)=>visual.toggleAttribute('data-visual-playing',visible&&!document.hidden&&!preference.matches))
    const visualObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>visuals.set(entry.target as HTMLElement,entry.isIntersecting&&entry.intersectionRatio>=.3))
      syncVisuals()
    },{threshold:[0,.3],rootMargin:'-80px 0px 0px'})
    section.querySelectorAll<HTMLElement>('.ip-plan-visual').forEach(visual=>{visuals.set(visual,false);visualObserver.observe(visual)})
    const reduce = () => { if (preference.matches) running.forEach(animation => animation.cancel());syncVisuals() }
    preference.addEventListener('change', reduce)
    document.addEventListener('visibilitychange',syncVisuals)
    return () => { observer.disconnect();visualObserver.disconnect();visuals.forEach((_,visual)=>visual.removeAttribute('data-visual-playing'));running.forEach(animation => animation.cancel()); preference.removeEventListener('change', reduce);document.removeEventListener('visibilitychange',syncVisuals) }

  }, [])
  return root
}

function Contact({ message, children, plan }: { message: string; children: string; plan?: string }) {
  const href = whatsappUrl(message)
  if (!href) return <span>Canal comercial em configuração.</span>
  return <a className="ip-contact" href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackClick({ label: children, destination: 'whatsapp', plan })}><span>{children}</span><ArrowUpRight size={18} aria-hidden="true"/><span className="hv-sr-only"> pelo WhatsApp (nova aba)</span></a>
}

const planIcons = [Monitor, MapPin, MessageCircle, Globe2, Sparkles]
const planIconTones: IconTone[] = ['web', 'location', 'social', 'analytics', 'ads']
const planScopes = ['Seu endereço na internet', 'Site e busca local', 'Site, Instagram e Facebook', 'Seus canais conectados', 'Canais e medição no site']
function PlanName({ name }: { name: string }) {
  if (name.endsWith('no Google')) return <>{name.slice(0, -9)}<bdi className="ip-name-group">no Google</bdi></>
  if (name.startsWith('Aceleração Digital')) return <><bdi className="ip-name-group">Aceleração Digital</bdi>{name.slice(18)}</>
  return <>{name}</>
}
const channels = [
  { name: 'Perfil no Google', file: 'google meu negócio logo.webp' },
  { name: 'Instagram', file: 'instagram.webp' },
  { name: 'Facebook', file: 'facebook.webp' },
  { name: 'Google Analytics', file: 'google anali.webp' },
  { name: 'Tag Manager', file: 'google tag manager.webp' },
  { name: 'Google Ads', file: 'google ads.webp' },
  { name: 'Meta Ads', file: 'meta ads.webp' },
  { name: 'Pixel da Meta', file: 'meta ads.webp' },
]
const planChannels = [[3, 4, 7], [0, 3, 4, 7], [1, 2, 3, 4, 7], [0, 1, 2, 3, 4, 7], [0, 1, 2, 3, 4, 7]]
const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${encodeURIComponent(file)}`
const goals = [
  { id: 'all', label: 'Ver todos', plans: ['site', 'google', 'social', '360', 'complete'] },
  { id: 'site', label: 'Só o site', plans: ['site'] },
  { id: 'google', label: 'Site + Google', plans: ['google', '360', 'complete'] },
  { id: 'social', label: 'Site + redes', plans: ['social', '360', 'complete'] },
  { id: 'complete', label: 'Tudo conectado', plans: ['360', 'complete'] },
]

// Original lightweight spotlight, inspired by React Bits: move one light layer,
// without an animation loop, inherited CSS variables or React updates per frame.
function moveLight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || !matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return
  const light = event.currentTarget.querySelector<HTMLElement>('.ip-card-light')
  if (!light) return
  const rect = event.currentTarget.getBoundingClientRect()
  light.style.transform = `translate(${event.clientX - rect.left - 160}px, ${event.clientY - rect.top - 160}px)`
}

function PlanVisual({ index }: { index: number }) {
  const primary=planChannels[index].filter(channel=>channel<3)
  const measurement=planChannels[index].filter(channel=>channel>=3)
  const groups=primary.length?[primary,measurement]:[measurement]
  return <div className={`ip-plan-visual${index === 0 ? ' ip-visual-site' : ''}`}>
    <div className="ip-mini-site ip-visual-node"><img src={asset('ecosystem-site-mobile.jpeg')} alt="Site original da Lavanderia Express Itaipu" width={668} height={1280} loading="lazy" decoding="async"/></div>
    <span className="ip-visual-connection" aria-hidden="true"><ArrowUpRight size={18}/></span><div className="ip-channel-nodes">{groups.map((group,groupIndex)=><div key={groupIndex} className={`ip-node-set${groupIndex>0?' ip-node-measurement':''}`}>{group.map(channelIndex => <span key={channelIndex} className="ip-channel-node ip-visual-node"><img src={asset(channels[channelIndex].file)} alt={channels[channelIndex].name} width={36} height={36} loading="lazy" decoding="async"/></span>)}</div>)}</div>
    <span className="ip-visual-caption">{index === 0 ? 'Sua loja com um endereço próprio' : 'Criação e configuração inicial'}</span>
  </div>
}

export function PricingSection() {
  const root = useInvestmentEntrance()
  const [goal, setGoal] = useState('all')
  const instant = useRef(false)
  const previousGoal = useRef('all')
  const selection = goals.find(item => item.id === goal) ?? goals[0]
  useEffect(() => {
    if (previousGoal.current === goal) return
    previousGoal.current = goal
    if (instant.current || matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const animations = [...(root.current?.querySelectorAll('.ip-plan:not([hidden])') ?? [])].map((card, index) => card.animate([{ opacity: .4, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 300, delay: index * 45, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }))
    return () => animations.forEach(animation => animation.cancel())
  }, [goal, root])
  return <section ref={root} className="hv-section hv-pricing ip-pricing" id="planos" aria-labelledby="pricing-title">
    <div className="hv-container">
      <header className="ip-heading">
        <SectionLabel as="span" className="ip-eyebrow" tone="dark">Planos e investimento</SectionLabel>
        <RevealText as="h2" id="pricing-title">O próximo passo<br/>da sua lavanderia.</RevealText>
        <RevealText as="p" variant="body">Comece pelo que sua loja precisa hoje. Compare os pacotes e escolha o que faz sentido para você.</RevealText>
      </header>
      <div className="ip-payment-guide" data-investment-reveal>
        <div><AccentIcon className="ip-guide-icon" icon={Monitor} tone="web" size={38}/><p><strong>Implantação: uma única vez.</strong><span>Criação e configuração dos seus canais.</span></p></div>
        <a href="#gestao">Procurando gestão mensal? <ArrowDown size={17} aria-hidden="true"/></a>
      </div>
      <div className="ip-plan-finder">
        <div className="ip-finder-heading"><Sparkles size={19} aria-hidden="true"/><strong>O que você quer para sua loja?</strong><span>Escolha as opções que deseja comparar.</span></div>
        <div className="ip-goals" role="group" aria-label="Escolher o que comparar">{goals.map(item => <button key={item.id} data-filter-id={item.id} type="button" aria-pressed={goal === item.id} aria-controls="investment-options" onClick={event => { instant.current = event.detail === 0; setGoal(item.id) }}><Check size={14} aria-hidden="true"/>{item.label}</button>)}</div>
        <p className="ip-finder-status" role="status">{goal === 'all' ? '5 pacotes de implantação. Escolha no seu ritmo.' : `${selection.plans.length} ${selection.plans.length === 1 ? 'pacote para começar pelo site.' : 'pacotes com as ferramentas que você escolheu.'}`}</p>
      </div>
      <div className="ip-plan-grid" id="investment-options" data-count={selection.plans.length} aria-label="Pacotes de implantação">
        {implementationPlans.map((plan, index) => {
          const Icon = planIcons[index]
          return <article hidden={!selection.plans.includes(plan.id)} onPointerMove={moveLight} className={`hv-price-card ip-plan${plan.featured ? ' ip-plan-complete' : ''}`} key={plan.id} data-plan-id={plan.id} aria-labelledby={`pricing-${plan.id}`} data-investment-reveal>
            <span className="ip-card-light" aria-hidden="true"/>
            <div className="ip-plan-top"><AccentIcon className="ip-tool-icon" icon={Icon} tone={planIconTones[index]} size={44}/><span className="ip-scope">{plan.featured ? 'O pacote mais completo' : planScopes[index]}</span></div>
            <PlanVisual index={index}/>
            <h3 id={`pricing-${plan.id}`}><PlanName name={plan.name}/></h3>
            <div className="ip-value"><strong>{brl(plan.price)}</strong><span>à vista / por unidade</span></div>
            <p className="ip-description">{plan.description}</p>
            <ul role="list">{plan.features.map(feature => <li key={feature}><Check size={16} aria-hidden="true"/><span>{feature}</span></li>)}</ul>
            {plan.scopeNote && <p className="ip-plan-note">{plan.scopeNote}</p>}
            <Contact message={planMessage(plan)} plan={plan.id}>Quero este plano</Contact>
            <span className="ip-once">Pagamento único de implantação</span>
          </article>
        })}
      </div>
      <div className="ip-terms"><ShieldCheck size={21} aria-hidden="true"/><p>{siteConfig.terms.implementation}</p><a href="#parcelamento">Ver parcelamento <ArrowUpRight size={16} aria-hidden="true"/></a></div>
    </div>
  </section>
}

export function MonthlySection() {
  const root = useInvestmentEntrance()
  return <section ref={root} className="hv-section hv-monthly ip-monthly" id="gestao" aria-labelledby="monthly-title">
    <div className="hv-container">
      <header className="ip-heading ip-monthly-heading"><div><SectionLabel as="span" className="ip-eyebrow">Depois da implantação</SectionLabel><RevealText as="h2" id="monthly-title">Sua presença cresce.<br/>O cuidado segue.</RevealText></div><RevealText as="p" variant="body">Na gestão mensal, montamos suas campanhas no Google ou na Meta e acompanhamos os resultados para ajustar os anúncios.</RevealText></header>
      <div className="ip-month-grid">{monthlyPlans.map((plan, index) => {
        const Icon = index === 0 ? TrendingUp : index === 1 ? Megaphone : MessageCircle
        return <article key={plan.id} onPointerMove={moveLight} className={`ip-month-card${plan.addon ? ' ip-addon' : ''}`} data-investment-reveal>
          <span className="ip-card-light" aria-hidden="true"/>
          <div className="ip-month-top"><AccentIcon icon={Icon} tone={index === 0 ? 'web' : index === 1 ? 'ads' : 'social'} size={35}/><span>{plan.addon ? 'Serviço adicional' : 'Gestão de campanhas'}</span></div>
          <h3>{plan.name}{plan.nameDetail && <> {plan.nameDetail}</>}</h3>
          <div className="ip-value"><strong>{plan.addon ? '+ ' : ''}{brl(plan.price)}</strong><span>/mês</span></div>
          <div className="ip-month-process" aria-label={plan.addon ? 'Criamos, agendamos e publicamos' : 'Criamos, acompanhamos e ajustamos'}>{(plan.addon ? ['Criamos', 'Agendamos', 'Publicamos'] : ['Criamos', 'Acompanhamos', 'Ajustamos']).map((step, stepIndex) => <span key={step} className="ip-process-step"><i aria-hidden="true">{stepIndex === 0 ? <Megaphone size={17}/> : stepIndex === 1 ? <TrendingUp size={17}/> : <Check size={17}/>}</i>{step}</span>)}</div>
          <p>{plan.description}</p>
        </article>
      })}</div>
      <div className="ip-month-action"><p><strong>{siteConfig.terms.monthlyMinimum}</strong>{' '}{siteConfig.terms.monthly}</p><Contact message={siteConfig.messages.monthly}>Conversar sobre a gestão</Contact></div>
      <section className="ip-installments" id="parcelamento" aria-labelledby="installments-title" data-investment-reveal>
        <div className="ip-installment-intro"><AccentIcon className="ip-payment-symbol" icon={CreditCard} tone="ads" size={40}/><span className="ip-eyebrow">Formas de pagamento</span><h3 id="installments-title">À vista ou<br/>em até 10 vezes.</h3><p>{siteConfig.terms.installment}</p><a href={whatsappUrl(siteConfig.messages.payment) ?? undefined} target="_blank" rel="noopener noreferrer" onClick={() => trackClick({ label: 'Tirar dúvidas sobre pagamento', destination: 'whatsapp' })}>Tirar dúvidas sobre pagamento <ArrowUpRight size={16} aria-hidden="true"/><span className="hv-sr-only"> (nova aba)</span></a></div>
        <div className="ip-payment-table"><table><caption>Implantação única · valores por unidade</caption><thead><tr><th scope="col">Pacote</th><th scope="col">À vista</th><th scope="col">Cartão em 10x</th></tr></thead><tbody>{implementationPlans.map(plan => <tr key={plan.id}><th scope="row">{plan.name}</th><td>{brl(plan.price)}</td><td><span>10x </span>{brl(plan.installment)}</td></tr>)}</tbody></table></div>
      </section>
      <p className="hv-hiring-note" id="como-contratar"><strong>Como começar</strong><span>Conversamos sobre sua loja, definimos o pacote e iniciamos a implantação.</span></p>
    </div>
  </section>
}
