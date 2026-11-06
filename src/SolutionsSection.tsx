import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Pause, Play } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './solutions.css'

gsap.registerPlugin(ScrollTrigger)
const base = import.meta.env.BASE_URL + 'assets/'
const items = [
 {title:'SITES DE ALTA CONVERSÃO',file:'solution-site.webp',tone:'#97DB37',description:'Sites profissionais responsivos, personalizados para a unidade e preparados para facilitar o contato do cliente.'},
 {title:'GOOGLE MAPS & SEO LOCAL',file:'google meu negócio logo.webp',tone:'#438bdf',description:'Otimização do Perfil da Empresa no Google para melhorar a apresentação e a visibilidade nas buscas locais.'},
 {title:'GOOGLE ADS',file:'google ads.webp',tone:'#b7b13c',description:'Campanhas de Pesquisa para alcançar pessoas procurando lavanderias e serviços na região.'},
 {title:'META ADS',file:'meta ads.webp',tone:'#238ee5',description:'Anúncios no Instagram e Facebook para divulgar sua lavanderia ao público local.'},
 {title:'INSTAGRAM',file:'instagram.webp',tone:'#d6903e',description:'Identidade visual, organização do perfil, destaques e conteúdo estratégico.'},
 {title:'FACEBOOK',file:'facebook.webp',tone:'#2877de',description:'Presença visual padronizada e integração com a comunicação da unidade.'},
 {title:'GOOGLE TAG MANAGER',file:'google tag manager.webp',tone:'#429cec',description:'Configuração de eventos e acompanhamento das interações digitais relevantes.'},
 {title:'GOOGLE ANALYTICS 4',file:'google anali.webp',tone:'#e5a12d',description:'Análise de acessos e comportamento dos visitantes para orientar melhorias.'},
]
function ServiceCard({item,index}:{item:typeof items[number],index:number}) {
 return <article className={'solution-card'+(index===0?' solution-card-site':'')} style={{'--service-tone':item.tone} as React.CSSProperties} tabIndex={0}>
  <div className="solution-card-art"><img src={base+encodeURIComponent(item.file)} alt="" width="320" height="220" loading="lazy"/></div>
  <div className="solution-card-copy"><span className="solution-card-number">0{index+1}</span><h3>{item.title}</h3><p>{item.description}</p></div>
 </article>
}
export default function SolutionsSection(){
 const section=useRef<HTMLElement>(null)
 const [paused,setPaused]=useState(false)
 const [visible,setVisible]=useState(false)
 useEffect(()=>{const target=section.current;if(!target)return;const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:'100px'});observer.observe(target);const mm=gsap.matchMedia();mm.add('(prefers-reduced-motion: no-preference)',()=>{const ctx=gsap.context(()=>{
  const tl=gsap.timeline({scrollTrigger:{trigger:target,start:'top 78%'},defaults:{ease:'power3.out'}})
  tl.from('.solution-label',{opacity:0,y:12,duration:.55})
   .from('.solution-letter',{opacity:0,yPercent:65,duration:.7,stagger:.018},.15)
   .from('.solution-subtitle',{opacity:0,y:18,duration:.7},.65)
   .from('.solution-cta',{opacity:0,y:12,duration:.6},.85)
  gsap.from('.solution-set-primary .solution-card:nth-child(-n+4)',{opacity:0,y:30,duration:.85,stagger:.07,scrollTrigger:{trigger:'.solution-gallery',start:'top 90%'}})
  gsap.from('.solution-set-primary .solution-card:nth-child(n+5)',{opacity:0,y:30,duration:.85,stagger:.07,delay:.2,scrollTrigger:{trigger:'.solution-gallery',start:'top 90%'}})
 },target);return()=>ctx.revert()});return()=>{observer.disconnect();mm.revert()}},[])
 return <section ref={section} className={'solutions-section'+(paused?' is-paused':'')+(visible?' is-visible':'')} id="a-solucao" aria-labelledby="solution-title">
  <div className="solution-heading page-width">
   <span className="solution-label"><span/>A SOLUÇÃO COMPLETA</span>
   <h2 id="solution-title" aria-label="SUA LAVANDERIA. TUDO CONECTADO.">{['SUA LAVANDERIA.','TUDO CONECTADO.'].map((line,i)=><span key={line} className={'solution-title-line'+(i?' solution-title-green':'')} aria-hidden="true">{[...line].map((letter,j)=><span className="solution-letter" key={j}>{letter===' '?'\u00a0':letter}</span>)}</span>)}</h2>
   <p className="solution-subtitle">Integramos sites, Google, redes sociais e anúncios para ampliar a visibilidade da sua lavanderia, fortalecer sua presença digital e facilitar a chegada de novos clientes.</p>
   <a className="solution-cta" href="#servicos-disponiveis">CONHEÇA NOSSAS SOLUÇÕES <ArrowRight size={17}/></a>
  </div>
  <div className="solution-gallery" id="servicos-disponiveis" role="region" aria-label="Oito soluções para a presença digital da sua lavanderia">
   <div className="solution-track">
    <div className="solution-set solution-set-primary">{items.map((item,index)=><ServiceCard key={item.title} item={item} index={index}/>)}</div>
    <div className="solution-set solution-set-clone" aria-hidden="true" inert>{items.map((item,index)=><ServiceCard key={item.title} item={item} index={index}/>)}</div>
   </div>
  </div>
  <div className="solution-controls"><button type="button" onClick={()=>setPaused(!paused)} aria-pressed={paused}>{paused?<Play size={12}/>:<Pause size={12}/>} {paused?'Retomar galeria':'Pausar galeria'}</button></div>
 </section>
}
