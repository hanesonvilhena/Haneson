import RevealText from './RevealText'
import { useEffect, useRef } from 'react'
import { ArrowUpRight, BarChart3, Check, MapPin, MessageCircle, Navigation, Search, ShieldCheck, Store, TrendingUp, Users } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { trackClick } from './analytics'
import './BenefitsSection.css'

gsap.registerPlugin(ScrollTrigger)
const customerBenefits=[
 {icon:Search,title:'Seja encontrado na região',text:'Ajude quem procura uma lavanderia por perto a encontrar informações atualizadas sobre sua unidade.'},
 {icon:ShieldCheck,title:'Transmita confiança',text:'Mostre a loja com fotos reais, serviços e preços que o cliente pode consultar antes da visita.'},
 {icon:Navigation,title:'Facilite a chegada dos clientes',text:'Deixe a rota e o WhatsApp a um toque de distância.'},
]
const ownerBenefits=[
 {icon:TrendingUp,title:'Divulgue sua lavanderia',text:'Divulgue sua unidade com campanhas voltadas a pessoas da sua região.'},
 {icon:BarChart3,title:'Acompanhe os resultados',text:'Veja quais canais geram visitas ao site, cliques no WhatsApp e pedidos de rota.'},
]

function BenefitsList({items}:{items:typeof customerBenefits}){
 return <ul className="bn-list" role="list">{items.map(item=><li key={item.title}><item.icon size={21} strokeWidth={1.6} aria-hidden="true"/><div><h4>{item.title}</h4><p>{item.text}</p></div></li>)}</ul>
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
     const timeline=gsap.timeline({paused:true,repeat:1,repeatDelay:.8,defaults:{ease:'power3.out'}})
     if(panel.classList.contains('bn-customer')){
      timeline.fromTo(panel.querySelector('.bn-search-beam'),{xPercent:-110,opacity:0},{xPercent:110,opacity:1,duration:1.3,ease:'none'})
       .fromTo(panel.querySelector('.bn-result'),{y:9,opacity:.35},{y:0,opacity:1,duration:.55},.45)
       .fromTo(panel.querySelector('.bn-confirm'),{scale:.8,opacity:0},{scale:1,opacity:1,duration:.35},.8)
       .fromTo(panel.querySelector('.bn-route-dot'),{y:-20,opacity:0},{y:0,opacity:1,duration:.7},1.05)
       .fromTo(panel.querySelector('.bn-map-pin'),{y:-9,opacity:0},{y:0,opacity:1,duration:.5},1.2)
       .fromTo(panel.querySelector('.bn-route-action'),{opacity:.35},{opacity:1,duration:.4},1.35)
     }else{
      timeline.fromTo(panel.querySelectorAll('.bn-channel-fill'),{scaleX:.08},{scaleX:1,duration:1.1,stagger:.12})
       .fromTo(panel.querySelectorAll('.bn-channel-check'),{opacity:0},{opacity:1,duration:.3,stagger:.12},.65)
       .fromTo(panel.querySelector('.bn-channel-priority'),{opacity:.65},{opacity:1,duration:.5},1)
     }
     let started=false
     const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting&&!document.hidden){if(!started){started=true;timeline.play(0)}else timeline.resume()}
      else timeline.pause()
     },{threshold:.3,rootMargin:'-80px 0px 0px'})
     observer.observe(demo)
     const onVisibility=()=>{
      if(document.hidden)timeline.pause()
      else{const rect=demo.getBoundingClientRect();if(started&&rect.top<innerHeight&&rect.bottom>80)timeline.resume()}
     }
     document.addEventListener('visibilitychange',onVisibility)
     cleanups.push(()=>{observer.disconnect();document.removeEventListener('visibilitychange',onVisibility)})
    })
   },section)
   return()=>{cleanups.forEach(cleanup=>cleanup());context.revert()}
  })
  return()=>media.revert()
 },[])
 return <section ref={root} id="beneficios" className="hv-section bn-section" aria-labelledby="benefits-title">
  <div className="bn-inner">
   <header className="bn-heading"><p className="bn-eyebrow">Os benefícios</p><RevealText as="h2" id="benefits-title"><span>Mais clareza para o cliente.</span>{' '}<span>Mais controle para você.</span></RevealText><RevealText as="p" variant="body">Facilite a escolha de quem procura uma lavanderia e acompanhe o caminho até a sua loja.</RevealText></header>
   <div className="bn-grid">
    <article className="bn-panel bn-customer" aria-labelledby="bn-customer-title">
     <header className="bn-panel-heading"><span aria-hidden="true"><Users size={20}/></span><h3 id="bn-customer-title">Para quem vai visitar</h3></header>
     <div className="bn-demo bn-search-demo" role="img" aria-label="Exemplo ilustrativo: uma busca por lavanderia perto de mim encontra a loja e facilita a escolha da rota.">
      <div className="bn-search" aria-hidden="true"><Search size={17}/><span>lavanderia perto de mim</span><i className="bn-search-beam"/></div>
      <div className="bn-result" aria-hidden="true"><span className="bn-store"><Store size={23}/></span><div><strong>Sua lavanderia</strong><span>Fotos, serviços e endereço</span></div><Check className="bn-confirm" size={18}/></div>
      <div className="bn-route" aria-hidden="true"><svg className="bn-route-map" viewBox="0 0 400 80" preserveAspectRatio="none"><path className="bn-map-streets" d="M0 15H400M0 58H400M70 0V80M190 0V80M325 0V80"/><path className="bn-map-road" d="M25 16H132Q145 16 145 29V45Q145 58 158 58H305"/></svg><span className="bn-route-dot"/><span className="bn-map-pin"><MapPin size={22}/></span><div className="bn-route-action"><Navigation size={16}/><span>Ver como chegar</span><ArrowUpRight size={15}/></div></div>
     </div>
     <BenefitsList items={customerBenefits}/>
    </article>
    <article className="bn-panel bn-owner" aria-labelledby="bn-owner-title">
     <header className="bn-panel-heading"><span aria-hidden="true"><BarChart3 size={20}/></span><h3 id="bn-owner-title">Para quem cuida da loja</h3></header>
     <div className="bn-demo bn-channels-demo" role="img" aria-label="Exemplo ilustrativo de acompanhamento: buscas no Google, pedidos de rota e contatos pelo WhatsApp. As barras não representam resultados reais.">
      <span className="bn-demo-label" aria-hidden="true">Exemplo de acompanhamento</span><strong className="bn-demo-title" aria-hidden="true">O caminho até a sua loja.</strong>
      <div className="bn-channel" aria-hidden="true"><Search size={15}/><span>Busca no Google</span><Check className="bn-channel-check" size={14}/><i><b className="bn-channel-fill"/></i></div>
      <div className="bn-channel bn-channel-priority" aria-hidden="true"><MapPin size={15}/><span>Pedidos de rota</span><Check className="bn-channel-check" size={14}/><i><b className="bn-channel-fill"/></i></div>
      <div className="bn-channel" aria-hidden="true"><MessageCircle size={15}/><span>Contato pelo WhatsApp</span><Check className="bn-channel-check" size={14}/><i><b className="bn-channel-fill"/></i></div>
     </div>
     <BenefitsList items={ownerBenefits}/>
     <div className="bn-owner-note"><MapPin size={18} aria-hidden="true"/><p>O foco é facilitar o próximo passo: <strong>a visita à sua lavanderia.</strong></p></div>
    </article>
   </div>
   <footer className="bn-footer"><p>Veja qual opção faz sentido para a sua loja.</p><a href="#planos" className="bn-cta cta-beam" onClick={()=>trackClick({label:'COMPARAR PLANOS',destination:'#planos'})}><span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-rim"/><span className="cta-beam-sweep"/></span><span>Comparar planos</span><ArrowUpRight size={18} aria-hidden="true"/></a></footer>
  </div>
 </section>
}
