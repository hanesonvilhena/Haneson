import SectionLabel from './SectionLabel'
import { useEffect, useRef } from 'react'
import { ArrowUpRight, Check, WashingMachine } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import RevealText from './RevealText'
import { trackClick } from './analytics'
import './AboutSection.css'

gsap.registerPlugin(ScrollTrigger)
const experience=[
 'Experiência na gestão de uma lavanderia.',
 'Conhecimento da operação self-service.',
 'Soluções para a sua unidade.',
 'Site e canais digitais integrados.',
 'Atendimento direto comigo.',
 'Opções para diferentes orçamentos.',
]

export default function AboutSection(){
 const section=useRef<HTMLElement>(null)
 useEffect(()=>{
  const root=section.current
  if(!root)return
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const context=gsap.context(()=>{
    gsap.timeline({defaults:{ease:'power3.out'},scrollTrigger:{trigger:'.ab-portrait',start:'top 83%',once:true}})
     .from('.ab-portrait-image',{y:20,opacity:.5,duration:.85})
     .from('.ab-person',{y:9,opacity:0,duration:.5},.35)
     .from('.ab-portrait-light',{xPercent:-120,opacity:0,duration:1.2},.2)
    root.querySelectorAll('.ab-milestone').forEach(item=>{
     const machines=item.querySelectorAll('.ab-machines svg')
     if(machines.length)gsap.from(machines,{y:7,opacity:0,duration:.45,stagger:.07,ease:'power3.out',scrollTrigger:{trigger:item,start:'top 88%',once:true}})
    })
   },root)
   return()=>context.revert()
  })
  return()=>media.revert()
 },[])
 return <section ref={section} className="hv-section ab-section" id="sobre" aria-labelledby="about-title">
  <div className="ab-inner">
   <div className="ab-layout">
    <header className="ab-heading"><SectionLabel className="ab-eyebrow">Quem está por trás</SectionLabel><RevealText as="h2" id="about-title">Já fui dono de uma lavanderia self-service.</RevealText></header>
    <figure className="ab-portrait">
     <div className="ab-portrait-image"><img src={import.meta.env.BASE_URL+'assets/haneson-retrato-halo-1000.webp'} width={1000} height={1000} loading="lazy" decoding="async" alt="Haneson Vilhena, à frente da Impulse IA Digital"/></div>
     <span className="ab-portrait-light" aria-hidden="true"/>
     <figcaption className="ab-person"><span>À frente da Impulse IA Digital</span><strong>Haneson Vilhena</strong><small>Presença digital para lavanderias</small></figcaption>
    </figure>
    <div className="ab-story">
     <blockquote className="ab-quote"><span aria-hidden="true">“</span><p className="ab-lead">Conheço os desafios desse mercado na prática.</p></blockquote>
     <p>Antes mesmo da inauguração, investi na divulgação pelo Google e pelas redes sociais, em anúncios pagos e em parcerias com influenciadores para atrair clientes desde o primeiro dia.</p>
     <p>A procura superou a capacidade da loja. Em apenas três meses, ampliei a operação de três para quatro pares de máquinas e expandi o espaço de convivência. Depois, instalamos mais um par, chegando a cinco.</p>
     <div className="ab-direct"><span aria-hidden="true"/><p>Essa experiência acompanha o trabalho que faço hoje para outras lavanderias.</p></div>
    </div>
   </div>
   <div className="ab-evidence" aria-labelledby="ab-evidence-title">
    <header><h3 id="ab-evidence-title">Da inauguração à expansão.</h3><p>Marcos da minha operação.</p></header>
    <dl className="ab-milestones">
     {[{time:'No início',value:3,description:'pares de máquinas'},{time:'Em três meses',value:4,description:'pares e mais espaço'},{time:'Depois da expansão',value:5,description:'pares de máquinas'}].map(step=><div className="ab-milestone" key={step.value}><dt>{step.time}</dt><dd><strong>{step.value}</strong><span>{step.description}</span><span className="ab-machines" aria-hidden="true">{Array.from({length:step.value},(_,i)=><WashingMachine key={i} className={i>=3?'ab-added-machine':undefined} size={19} strokeWidth={1.5}/>)}</span></dd></div>)}
     <div className="ab-milestone ab-revenue"><dt>Na minha operação</dt><dd><strong><span>Mais de</span>R$ 30 mil</strong><span>de faturamento mensal alcançado</span></dd></div>
    </dl>
   </div>
   <footer className="ab-footer"><div><h3>O que levo para a sua lavanderia</h3><ul role="list">{experience.map(item=><li key={item}><Check size={15} aria-hidden="true"/>{item}</li>)}</ul></div><a href="#planos" className="ab-cta cta-beam" onClick={()=>trackClick({label:'CONHECER OS PLANOS',destination:'#planos'})}><span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-rim"/><span className="cta-beam-sweep"/></span><span>Conhecer os planos</span><ArrowUpRight size={18} aria-hidden="true"/></a></footer>
  </div>
 </section>
}
