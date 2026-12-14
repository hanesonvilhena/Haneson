import ToolScene from './ToolScenes'
import RevealText from './RevealText'
import { useCallback, useEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import gsap from 'gsap'
import { trackClick } from './analytics'
import './ToolExplanations.css'
import './ToolDemonstrations.css'
import './ToolFinish.css'

const tools = [
 { tag: 'Site da sua lavanderia', title: 'Tudo o que o cliente precisa, em um só lugar.', text: 'Antes de sair de casa, o cliente quer saber como funciona, quanto custa e onde fica. Seu site reúne essas respostas, mostra sua lavanderia e facilita a conversa pelo WhatsApp ou a escolha da rota.', files: ['ecosystem-site-mobile-2026-12-13.jpeg'] },
 { tag: 'Sua loja no Google', title: 'Sua loja nas buscas de quem está por perto.', text: 'O perfil reúne fotos, horários e endereço para quem busca uma lavanderia na região e facilita o pedido de rota.', files: ['google meu negócio logo.webp'] },
 { tag: 'Instagram e Facebook', title: 'Confiança antes da primeira visita.', text: 'As redes mostram o ambiente e como sua lavanderia funciona, para o cliente conhecer a loja antes de ir.', files: ['instagram.webp', 'facebook.webp'] },
 { tag: 'Anúncios na internet', title: 'Sua loja alcança mais pessoas da região.', text: 'Os anúncios divulgam sua lavanderia no Google, Instagram e Facebook e levam quem está por perto ao seu site.', files: ['google ads.webp', 'meta ads.webp'] },
 { tag: 'Acompanhamento dos resultados', title: 'Mais clareza sobre o interesse na sua loja.', text: 'Os relatórios mostram visitas ao site, cliques em rotas e contatos para orientar os próximos ajustes.', files: ['google anali.webp', 'google tag manager.webp'] },
]
const titleLines = [
 ['Tudo o que o cliente', 'precisa, em um só lugar.'],
 ['Sua loja nas buscas', 'de quem está por perto.'],
 ['Confiança antes', 'da primeira visita.'],
 ['Sua loja alcança mais', 'pessoas da região.'],
 ['Mais clareza sobre o', 'interesse na sua loja.'],
]
type Tool = typeof tools[number]
const asset = (file: string) => import.meta.env.BASE_URL + 'assets/' + encodeURIComponent(file)

function Demonstration({ tool, index }: { tool: Tool; index: number }) {
 return <div className={`te-demo te-demo-${index}`}>
  <div className="te-demo-halo"/>
  {index > 0 && <div className="te-demo-icons">{tool.files.map(file => <img className="te-demo-icon" key={file} src={asset(file)} alt="" width={300} height={300} loading="lazy" decoding="async"/>)}</div>}
  <ToolScene index={index}/>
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
   const tl = gsap.timeline({ repeat: -1, repeatDelay: 0, defaults: { ease: 'power3.out' } })
   timeline.current = tl
   const q = gsap.utils.selector(panel)
   tl.fromTo(q('.te-demo-halo'), { opacity: .2, scale: .92 }, { opacity: .7, scale: 1.05, duration: 1.2 }, .1)
   tl.fromTo(q('.te-demo-shine'), { xPercent: -110, opacity: 0 }, { xPercent: 110, opacity: .65, duration: 1.3 }, .4)
   tl.to(q('.te-demo-shine'), { opacity: 0, duration: .2 }, 1.7)
   tl.to(q('.te-demo-halo'), { opacity: .3, scale: 1, duration: 1 }, 4.4)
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
  <header className="te-heading"><RevealText as="h2" id="tools-title"><span className="te-heading-line">Como cada ferramenta</span>{' '}<span className="te-heading-line">ajuda sua lavanderia.</span></RevealText><RevealText as="p" variant="body">Da primeira busca no Google à visita à sua loja.</RevealText></header>
  <ol className="te-grid">{tools.map((tool,index)=><li key={tool.tag} className={index===0?'te-featured':undefined}><ToolCard tool={tool} index={index}/></li>)}</ol>
  <div className="te-footer"><a className="te-cta cta-beam" href="#portfolio" onClick={()=>trackClick({label:'Ver soluções na prática',destination:'#portfolio'})}><span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-rim"/><span className="cta-beam-sweep"/></span><span>Ver soluções na prática</span><ArrowUpRight size={18} aria-hidden="true"/></a></div>
 </div></section>
}
