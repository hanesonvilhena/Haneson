import AccentIcon from './AccentIcon'
import SectionLabel from './SectionLabel'
import RevealText from './RevealText'
import { useEffect, useRef } from 'react'
import { ArrowUpRight, BarChart3, Check, MapPin, Navigation, Search, ShieldCheck, TrendingUp, Users } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { trackClick } from './analytics'
import './BenefitsSection.css'
import './BenefitsMotion.css'

gsap.registerPlugin(ScrollTrigger)
const benefitAsset = (file: string) => import.meta.env.BASE_URL + 'assets/' + encodeURIComponent(file)
const customerBenefits=[
 {icon:Search,tone:'location' as const,title:'Seja encontrado na região',text:'Ajude quem procura uma lavanderia por perto a encontrar informações atualizadas sobre sua unidade.'},
 {icon:ShieldCheck,tone:'trust' as const,title:'Transmita confiança',text:'Mostre a loja com fotos reais, serviços e preços que o cliente pode consultar antes da visita.'},
 {icon:Navigation,tone:'web' as const,title:'Facilite a chegada dos clientes',text:'Deixe a rota e o WhatsApp a um toque de distância.'},
]
const ownerBenefits=[
 {icon:TrendingUp,tone:'ads' as const,title:'Divulgue sua lavanderia',text:'Divulgue sua unidade com campanhas voltadas a pessoas da sua região.'},
 {icon:BarChart3,tone:'analytics' as const,title:'Acompanhe os resultados',text:'Veja quais canais geram visitas ao site, cliques no WhatsApp e pedidos de rota.'},
]

function BenefitsList({items}:{items:ReadonlyArray<{icon:typeof Search;tone:import('./AccentIcon').IconTone;title:string;text:string}>}){
 return <ul className="bn-list" role="list">{items.map(item=><li key={item.title}><AccentIcon icon={item.icon} tone={item.tone} size={30}/><div><h4>{item.title}</h4><p>{item.text}</p></div></li>)}</ul>
}

export default function BenefitsSection(){
 const root=useRef<HTMLElement>(null)
 useEffect(()=>{
  const section=root.current
  if(!section)return
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const cleanups:Array<()=>void>=[]
   const context=gsap.context(()=>{
    section.querySelectorAll<HTMLElement>('.bn-panel').forEach(panel=>{
     const demo=panel.querySelector('.bn-demo')!
     const timeline=gsap.timeline({paused:true,repeat:-1,repeatDelay:0,defaults:{ease:'power3.out'}})
     if(panel.classList.contains('bn-customer')){
      const route=panel.querySelector<HTMLElement>('.bn-route')!
      timeline.fromTo(panel.querySelector('.bn-search-beam'),{xPercent:-110,opacity:0},{xPercent:110,opacity:1,duration:1.3,ease:'none'},0)
       .fromTo(panel.querySelector('.bn-result'),{opacity:.65},{opacity:1,duration:.55},.25)
       .fromTo(panel.querySelector('.bn-confirm'),{scale:.94,opacity:.3},{scale:1,opacity:1,duration:.4},.65)
       .fromTo(panel.querySelector('.bn-route-dot'),{x:0,y:0,opacity:0},{x:0,y:0,opacity:1,duration:.2},.9)
       .to(panel.querySelector('.bn-route-dot'),{x:()=>route.clientWidth*.2675,y:0,duration:.6,ease:'none'},1.1)
       .to(panel.querySelector('.bn-route-dot'),{x:()=>route.clientWidth*.3,y:()=>route.clientHeight*.1625,duration:.18,ease:'none'},1.7)
       .to(panel.querySelector('.bn-route-dot'),{x:()=>route.clientWidth*.3,y:()=>route.clientHeight*.3625,duration:.22,ease:'none'},1.88)
       .to(panel.querySelector('.bn-route-dot'),{x:()=>route.clientWidth*.3325,y:()=>route.clientHeight*.525,duration:.18,ease:'none'},2.1)
       .to(panel.querySelector('.bn-route-dot'),{x:()=>route.clientWidth*.7,y:()=>route.clientHeight*.525,duration:.7,ease:'power1.inOut'},2.28)
       .fromTo(panel.querySelector('.bn-map-pin'),{y:-4,opacity:.55},{y:0,opacity:1,duration:.45},2.65)
       .fromTo(panel.querySelector('.bn-route-action'),{opacity:.65},{opacity:1,duration:.4},2.85)
       .to(panel.querySelector('.bn-route-dot'),{opacity:0,duration:.45},4.5)
       .to(panel.querySelector('.bn-result'),{opacity:.65,duration:.6},4.8)
      const resize=new ResizeObserver(()=>timeline.invalidate())
      resize.observe(route)
      cleanups.push(()=>resize.disconnect())
     }else{
      timeline.fromTo(panel.querySelectorAll('.bn-channel-fill'),{scaleX:.65},{scaleX:1,duration:1.15,stagger:.2},0)
       .fromTo(panel.querySelectorAll('.bn-channel-check'),{opacity:.3,scale:.94},{opacity:1,scale:1,duration:.4,stagger:.2},.7)
       .fromTo(panel.querySelector('.bn-channel-priority'),{opacity:.7},{opacity:1,duration:.6},1.1)
       .to(panel.querySelectorAll('.bn-channel-fill'),{scaleX:.65,duration:.9,stagger:.1},4.3)
       .to(panel.querySelectorAll('.bn-channel-check'),{opacity:.3,duration:.4,stagger:.1},4.6)
       .to(panel.querySelector('.bn-channel-priority'),{opacity:.7,duration:.4},5)
     }
     let visible=false
     const sync=()=>{
      const playing=visible&&!document.hidden
      panel.toggleAttribute('data-benefit-playing',playing)
      if(playing)timeline.resume();else timeline.pause()
     }
     const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting&&entry.intersectionRatio>=.3
      sync()
     },{threshold:[0,.3],rootMargin:'-80px 0px 0px'})
     observer.observe(demo)
     document.addEventListener('visibilitychange',sync)
     cleanups.push(()=>{observer.disconnect();panel.removeAttribute('data-benefit-playing');document.removeEventListener('visibilitychange',sync)})

    })
   },section)
   return()=>{cleanups.forEach(cleanup=>cleanup());context.revert()}
  })
  return()=>media.revert()
 },[])
 return <section ref={root} id="beneficios" className="hv-section bn-section" aria-labelledby="benefits-title">
  <div className="bn-inner">
   <header className="bn-heading"><SectionLabel className="bn-eyebrow">Os benefícios</SectionLabel><RevealText as="h2" id="benefits-title"><span>Mais clareza para o cliente.</span>{' '}<span>Mais controle para você.</span></RevealText><RevealText as="p" variant="body">Facilite a escolha de quem procura uma lavanderia e acompanhe o caminho até a sua loja.</RevealText></header>
   <div className="bn-grid">
    <article className="bn-panel bn-customer" aria-labelledby="bn-customer-title">
     <header className="bn-panel-heading"><AccentIcon icon={Users} tone="web" size={32}/><h3 id="bn-customer-title">Para quem vai visitar</h3></header>
     <div className="bn-demo bn-search-demo" role="img" aria-label="Exemplo ilustrativo: uma busca por lavanderia perto de mim encontra a loja e facilita a escolha da rota.">
      <div className="bn-search" aria-hidden="true"><Search size={17}/><span>lavanderia perto de mim</span><i className="bn-search-beam"/></div>
      <div className="bn-result" aria-hidden="true"><span className="bn-store"><img src={benefitAsset('lavanderia-storefront.webp')} alt="" width={900} height={900} loading="lazy" decoding="async"/></span><div><strong>Sua lavanderia</strong><span>Fotos, serviços e endereço</span></div><Check className="bn-confirm" size={18}/></div>
      <div className="bn-route" aria-hidden="true"><svg className="bn-route-map" viewBox="0 0 400 80" preserveAspectRatio="none"><path className="bn-map-streets" d="M0 15H400M0 58H400M70 0V80M190 0V80M325 0V80"/><path className="bn-map-road" d="M25 16H132Q145 16 145 29V45Q145 58 158 58H305"/></svg><span className="bn-route-dot"/><span className="bn-map-pin"><MapPin size={22}/></span><div className="bn-route-action"><Navigation size={16}/><span>Ver como chegar</span><ArrowUpRight size={15}/></div></div>
     </div>
     <BenefitsList items={customerBenefits}/>
    </article>
    <article className="bn-panel bn-owner" aria-labelledby="bn-owner-title">
     <header className="bn-panel-heading"><AccentIcon icon={BarChart3} tone="analytics" size={32}/><h3 id="bn-owner-title">Para quem cuida da loja</h3></header>
     <div className="bn-demo bn-channels-demo" role="img" aria-label="Exemplo ilustrativo de acompanhamento: buscas no Google, pedidos de rota e contatos pelo WhatsApp. As barras não representam resultados reais.">
      <span className="bn-demo-label" aria-hidden="true">Exemplo de acompanhamento</span><strong className="bn-demo-title" aria-hidden="true">O caminho até a sua loja.</strong>
      <div className="bn-channel" aria-hidden="true"><img className="bn-channel-brand" src={benefitAsset('google meu negócio logo.webp')} alt="" width={36} height={36} loading="lazy" decoding="async"/><span>Busca no Google</span><Check className="bn-channel-check" size={14}/><i><b className="bn-channel-fill"/></i></div>
      <div className="bn-channel bn-channel-priority" aria-hidden="true"><MapPin size={15}/><span>Pedidos de rota</span><Check className="bn-channel-check" size={14}/><i><b className="bn-channel-fill"/></i></div>
      <div className="bn-channel" aria-hidden="true"><img className="bn-channel-brand" src={benefitAsset('whatsapp.webp')} alt="" width={36} height={36} loading="lazy" decoding="async"/><span>Contato pelo WhatsApp</span><Check className="bn-channel-check" size={14}/><i><b className="bn-channel-fill"/></i></div>
     </div>
     <BenefitsList items={ownerBenefits}/>
     <div className="bn-owner-note"><MapPin size={18} aria-hidden="true"/><p>O foco é facilitar o próximo passo: <strong>a visita à sua lavanderia.</strong></p></div>
    </article>
   </div>
   <footer className="bn-footer"><p>Veja qual opção faz sentido para a sua loja.</p><a href="#planos" className="bn-cta cta-beam" onClick={()=>trackClick({label:'COMPARAR PLANOS',destination:'#planos'})}><span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-rim"/><span className="cta-beam-sweep"/></span><span>Comparar planos</span><ArrowUpRight size={18} aria-hidden="true"/></a></footer>
  </div>
 </section>
}
