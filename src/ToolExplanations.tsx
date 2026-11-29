import RevealText from './RevealText'
import { useCallback, useEffect, useRef } from 'react'
import { ArrowUpRight, Check, Heart, MapPin, MessageCircle, MousePointer2, Search, Shirt, Sparkles } from 'lucide-react'
import gsap from 'gsap'
import { trackClick } from './analytics'
import './ToolExplanations.css'
import './ToolDemonstrations.css'
import './ToolFinish.css'

const tools = [
 { tag: 'Site da sua lavanderia', title: 'Tudo o que o cliente precisa, em um só lugar.', text: 'Antes de sair de casa, o cliente quer saber como funciona, quanto custa e onde fica. Seu site reúne essas respostas, mostra sua lavanderia e facilita a conversa pelo WhatsApp ou a escolha da rota.', files: ['ecosystem-site-mobile.jpeg'] },
 { tag: 'Sua loja no Google', title: 'Sua lavanderia nas buscas do Google.', text: 'Cuidamos das fotos, dos horários e das informações da sua loja no Google. Assim, quem busca uma lavanderia por perto encontra um perfil completo, conhece sua unidade e vê como chegar.', files: ['google meu negócio logo.webp'] },
 { tag: 'Instagram e Facebook', title: 'Dê confiança antes da primeira visita.', text: 'Mostre o ambiente, explique como usar as máquinas e apresente os cuidados da sua lavanderia. Organizamos suas redes para que o cliente conheça a loja e se sinta mais seguro para visitá-la.', files: ['instagram.webp', 'facebook.webp'] },
 { tag: 'Anúncios na internet', title: 'Apresente sua loja a mais pessoas da região.', text: 'Anunciamos sua lavanderia no Google, Instagram e Facebook para quem está por perto. Acompanhamos os resultados e ajustamos as campanhas para aproveitar melhor seu investimento.', files: ['google ads.webp', 'meta ads.webp'] },
 { tag: 'Acompanhamento dos resultados', title: 'Do anúncio à visita à sua loja.', text: 'O foco é trazer mais pessoas para sua lavanderia. Acompanhamos os pedidos de rota e os cliques em “Como chegar” para entender o que leva o cliente a procurar sua loja e ajustar os anúncios.', files: ['google anali.webp', 'google tag manager.webp'] },
]
const titleLines = [
 ['Tudo o que o cliente', 'precisa, em um só lugar.'],
 ['Sua lavanderia nas', 'buscas do Google.'],
 ['Dê confiança antes', 'da primeira visita.'],
 ['Apresente sua loja a', 'mais pessoas da região.'],
 ['Do anúncio à visita', 'à sua loja.'],
]
type Tool = typeof tools[number]
const asset = (file: string) => import.meta.env.BASE_URL + 'assets/' + encodeURIComponent(file)

function Demonstration({ tool, index }: { tool: Tool; index: number }) {
 return <div className={`te-demo te-demo-${index}`}>
  <div className="te-demo-halo"/>
  {index === 0 ? <>
   <div className="te-demo-phone te-demo-frame"><img src={asset(tool.files[0])} alt="" width={668} height={1280} loading="lazy" decoding="async"/></div>
   <div className="te-demo-site-actions te-demo-step"><span><MessageCircle/>Conversar</span><span><MapPin/>Como chegar</span></div>
   <span className="te-demo-site-note te-demo-step"><Check/>Sua loja, a um toque.</span>
  </> : <>
   <div className="te-demo-icons">{tool.files.map(file => <img className="te-demo-icon" key={file} src={asset(file)} alt="" width={300} height={300} loading="lazy" decoding="async"/>)}</div>
   <div className="te-demo-frame">
    {index === 1 && <><div className="te-demo-search"><Search/>lavanderia perto de mim</div><div className="te-demo-result te-demo-step"><span className="te-demo-pin"><MapPin/></span><div><strong>Sua lavanderia</strong><span>Fotos, horários e endereço</span></div><Check/></div><div className="te-demo-route te-demo-step"><MapPin/>Ver como chegar<ArrowUpRight/></div></>}
    {index === 2 && <><div className="te-demo-profile"><span><Shirt/></span><div><strong>Sua lavanderia</strong><span>Conheça a nossa unidade</span></div></div><div className="te-demo-posts"><span className="te-demo-step"><Shirt/>Como funciona</span><span className="te-demo-step"><Sparkles/>Nossa loja</span><span className="te-demo-step"><MapPin/>Onde estamos</span></div><div className="te-demo-social-footer te-demo-step"><Heart/>Uma boa impressão começa aqui.</div></>}
    {index === 3 && <><div className="te-demo-ad-label">Anúncio ilustrativo</div><strong className="te-demo-ad-title te-demo-step">Uma lavanderia perto de você.</strong><p className="te-demo-ad-copy te-demo-step">Conheça a unidade e veja como chegar.</p><div className="te-demo-ad-action te-demo-step">Conhecer a lavanderia<ArrowUpRight/></div></>}
    {index === 4 && <><div className="te-demo-chart-title">O caminho até sua lavanderia</div><div className="te-demo-chart"><div><i className="te-demo-bar"/><span>Pedidos de rota</span></div><div><i className="te-demo-bar"/><span>Como chegar</span></div><div><i className="te-demo-bar"/><span>Visitas ao site</span></div></div><div className="te-demo-chart-note te-demo-step"><Check/>O próximo passo é chegar à loja.</div></>}
   </div>
  </>}
  {index !== 4 && <span className="te-demo-cursor"><MousePointer2/><i className="te-demo-click"/></span>}
  <span className="te-demo-shine"/>
 </div>
}

function ToolCard({ tool, index }: { tool: Tool; index: number }) {
 const card = useRef<HTMLElement>(null)
 const context = useRef<gsap.Context | null>(null)
 const timeline = useRef<gsap.core.Timeline | null>(null)
 const play = useCallback(() => {
  const panel = card.current
  if (!panel || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  context.current?.revert()
  panel.setAttribute('data-playing', '')
  context.current = gsap.context(() => {
   const tl = gsap.timeline({ repeat: -1, repeatDelay: .45, defaults: { ease: 'power3.out' } })
   timeline.current = tl
   const q = gsap.utils.selector(panel)
   tl.from(q('.te-demo-frame'), { y: 10, scale: .97, opacity: .4, duration: .65 }, 0)
   if(q('.te-demo-icon').length)tl.from(q('.te-demo-icon'), { y: 12, rotation: -10, scale: .9, opacity: .3, duration: .75, stagger: .12 }, .1)
   tl.from(q('.te-demo-step'), { y: 8, opacity: 0, duration: .55, stagger: .22 }, .55)
   tl.fromTo(q('.te-demo-halo'), { opacity: .2, scale: .92 }, { opacity: .7, scale: 1.05, duration: 1.2 }, .1)
   if(q('.te-demo-bar').length)tl.from(q('.te-demo-bar'), { scaleY: .08, duration: 1.25, stagger: .2, transformOrigin: '50% 100%' }, .45)
   if(q('.te-demo-cursor').length){
    tl.fromTo(q('.te-demo-cursor'), { x: 20, y: 22, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: .65 }, 1.1)
    tl.fromTo(q('.te-demo-click'), { scale: .5, opacity: .8 }, { scale: 2.6, opacity: 0, duration: .7 }, 1.8)
    tl.to(q('.te-demo-cursor'), { opacity: 0, duration: .3 }, 2.6)
   }
   tl.fromTo(q('.te-demo-shine'), { xPercent: -110, opacity: 0 }, { xPercent: 110, opacity: .65, duration: 1.3 }, .4)
   tl.to(q('.te-demo-shine'), { opacity: 0, duration: .2 }, 1.7)
   tl.to(q('.te-demo-halo'), { opacity: .3, scale: 1, duration: .8 }, 2.5)
  }, panel)
 }, [])
 useEffect(() => {
  const panel = card.current
  const scene = panel?.querySelector('.te-demo')
  if (!panel || !scene) return
  let visible = false
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
  const sync = () => {
   if(preference.matches){
    context.current?.revert()
    context.current=null
    timeline.current=null
    panel.removeAttribute('data-playing')
    return
   }
   if(visible && !document.hidden){
    if(!timeline.current)play()
    timeline.current?.resume()
    panel.setAttribute('data-playing','')
   }else{
    timeline.current?.pause()
    panel.removeAttribute('data-playing')
   }
  }
  const observer = new IntersectionObserver(([entry]) => {
   visible=entry.isIntersecting && entry.intersectionRatio>=.2
   if(visible)panel.setAttribute('data-entered','')
   sync()
  }, { threshold: [0,.2], rootMargin: '-96px 0px 0px' })
  observer.observe(scene)
  document.addEventListener('visibilitychange',sync)
  preference.addEventListener('change',sync)
  return ()=>{observer.disconnect();context.current?.revert();document.removeEventListener('visibilitychange',sync);preference.removeEventListener('change',sync)}
 },[play])
 return <article ref={card} className="te-card" aria-labelledby={`tool-title-${index+1}`}>
  <div className="te-meta"><span className="te-number" aria-hidden="true">0{index+1}</span><span>{tool.tag}</span></div>
  <div className="te-body">
   <div className="te-copy"><h3 id={`tool-title-${index+1}`}>{titleLines[index].map((line,lineIndex)=><span className="te-title-line" key={line}>{line}{lineIndex===0?' ':''}</span>)}</h3><p>{tool.text}</p></div>
   <div className="te-demo-container" aria-hidden="true"><Demonstration tool={tool} index={index}/></div>
  </div>
 </article>
}

export default function ToolExplanations() {
 return <section id="servicos" className="hv-section te-section" aria-labelledby="tools-title"><div className="te-inner">
  <header className="te-heading"><RevealText as="h2" id="tools-title"><span className="te-heading-line">Como cada ferramenta</span>{' '}<span className="te-heading-line">ajuda sua lavanderia.</span></RevealText><RevealText as="p" variant="body">Da primeira busca ao contato com a sua loja.</RevealText></header>
  <ol className="te-grid">{tools.map((tool,index)=><li key={tool.tag} className={index===0?'te-featured':undefined}><ToolCard tool={tool} index={index}/></li>)}</ol>
  <div className="te-footer"><a className="te-cta cta-beam" href="#portfolio" onClick={()=>trackClick({label:'Ver soluções na prática',destination:'#portfolio'})}><span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-rim"/><span className="cta-beam-sweep"/></span><span>Ver soluções na prática</span><ArrowUpRight size={18} aria-hidden="true"/></a></div>
 </div></section>
}
