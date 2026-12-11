import AccentIcon from './AccentIcon'
import SectionLabel from './SectionLabel'
import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, MessageCircle, Plus } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import RevealText from './RevealText'
import { siteConfig, whatsappUrl } from './siteConfig'
import { trackClick } from './analytics'
import './EndingSections.css'

gsap.registerPlugin(ScrollTrigger)
const faq=[
 ['Posso contratar somente o site?','Sim. Com o Site Essencial, você começa com um site personalizado para sua unidade e pode contratar outros serviços depois.'],
 ['O site é personalizado para minha unidade?','Sim. O site é personalizado para a unidade, com as fotos, os serviços, os horários, a localização e os canais de contato da sua loja.'],
 ['Preciso fornecer fotos da loja?','Fotos reais ajudam o cliente a reconhecer sua lavanderia. Na conversa inicial, combinamos quais fotos e informações você precisa enviar.'],
 ['O domínio está incluído?','Não. O registro do endereço do site, chamado domínio, e os serviços de terceiros são cobrados separadamente da implantação.'],
 ['Posso parcelar a implantação?','Sim, em até 10 vezes no cartão, com acréscimo. Confira a tabela de valores acima.'],
 ['O investimento nos anúncios está incluído?','Não. A verba de anúncios é paga separadamente pelo cliente. A mensalidade corresponde à gestão e à prestação dos serviços contratados.'],
 ['Por que o contrato de tráfego pago é de seis meses?','Na gestão mensal, montamos os anúncios no Google, na Meta ou em ambos, conforme o plano contratado, e acompanhamos as campanhas. O prazo mínimo de seis meses inclui essa configuração inicial e o trabalho contínuo de ajustes. A preparação do site não inclui a criação das campanhas. Não há garantia de resultados.'],
 ['Vocês garantem primeiro lugar no Google?','Não garantimos posição no Google nem resultados comerciais. Nosso trabalho é melhorar a apresentação da unidade, organizar os canais e acompanhar os resultados.'],
 ['Posso contratar mais serviços depois?','Sim. Você pode começar pelo que sua unidade precisa hoje e ampliar sua presença digital com outros serviços e gestão mensal conforme seus objetivos.'],
]
const groups=[{title:'Seu projeto',start:0,end:3},{title:'Valores e contratação',start:3,end:7},{title:'Resultados e próximos passos',start:7,end:9}]

export function FAQSection(){
 const [open,setOpen]=useState<number|null>(null)
 const [instant,setInstant]=useState(false)
 const buttons=useRef<(HTMLButtonElement|null)[]>([])
 const href=whatsappUrl(siteConfig.messages.questions)??'#contato'
 return <section className="hv-section fq-section" id="duvidas-frequentes" aria-labelledby="faq-title">
  <div className="ending-inner fq-layout">
   <header className="fq-heading"><SectionLabel className="ending-eyebrow">Dúvidas frequentes</SectionLabel><RevealText as="h2" id="faq-title">Antes de começar,<br/><em>vamos esclarecer.</em></RevealText><p>Confira o que está incluído, o que você precisa enviar e como funciona o pagamento.</p><a className="fq-help" href={href} target="_blank" rel="noopener noreferrer" onClick={()=>trackClick({label:'Tirar dúvidas no WhatsApp',destination:'whatsapp'})}><AccentIcon image="whatsapp.webp" tone="contact" size={24} plain/><span>Falar no WhatsApp</span><ArrowUpRight size={16} aria-hidden="true"/><span className="hv-sr-only"> (nova aba)</span></a></header>
   <div className="fq-groups" data-instant={instant?'true':'false'}>{groups.map(group=><div className="fq-group" key={group.title}>
    <h3>{group.title}</h3>
    {faq.slice(group.start,group.end).map(([question,answer],position)=>{
     const index=group.start+position
     const expanded=open===index
     return <div className="fq-item" key={question} data-open={expanded?'true':'false'}><h4><button ref={node=>{buttons.current[index]=node}} type="button" id={`faq-question-${index}`} aria-expanded={expanded} aria-controls={`faq-answer-${index}`} onClick={event=>{setInstant(event.detail===0);setOpen(previous=>previous===index?null:index)}} onKeyDown={event=>{
      let next:number
      switch(event.key){case 'ArrowDown':next=(index+1)%faq.length;break;case 'ArrowUp':next=(index-1+faq.length)%faq.length;break;case 'Home':next=0;break;case 'End':next=faq.length-1;break;default:return}
      event.preventDefault();buttons.current[next]?.focus()
     }}><span>{question}</span><span className="fq-toggle" aria-hidden="true"><Plus size={17}/></span></button></h4><div className="fq-answer" id={`faq-answer-${index}`} role="region" aria-labelledby={`faq-question-${index}`} aria-hidden={!expanded} inert={!expanded}><div className="fq-answer-inner"><p>{answer}</p></div></div></div>
    })}
   </div>)}</div>
  </div>
 </section>
}

export function FooterSection(){
 const footer=useRef<HTMLElement>(null)
 useEffect(()=>{
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const context=gsap.context(()=>{
    gsap.timeline({defaults:{ease:'power3.out'},scrollTrigger:{trigger:footer.current,start:'top 93%',once:true}})
     .from('.end-brand img',{y:12,opacity:.5,duration:.7})
     .from('.end-brand-halo',{opacity:0,scale:.94,duration:1},0)
     .from('.end-contact',{y:10,opacity:.5,duration:.6},.18)
     .from('.end-rule span',{scaleX:0,duration:.85,transformOrigin:'left'},.15)
   },footer)
   return()=>context.revert()
  })
  return()=>media.revert()
 },[])
 const contact=whatsappUrl(siteConfig.messages.proposal)??'#duvidas-frequentes'
 const neighborhood=whatsappUrl(siteConfig.messages.neighborhood)??'#duvidas-frequentes'
 return <footer ref={footer} className="hv-footer end-footer" id="contato" role="contentinfo">
  <div className="ending-inner">
   <div className="end-top">
    <div className="end-brand"><span className="end-brand-halo" aria-hidden="true"/><a href="#inicio" aria-label="Impulse IA Digital — voltar ao início"><img src={import.meta.env.BASE_URL+'assets/brand/impulseia-orbita-dark.webp'} width={1200} height={235} alt="Impulse IA Digital" loading="lazy" decoding="async"/></a><p>Presença digital especializada.<br/><strong>Uma lavanderia de cada vez.</strong></p></div>
    <nav className="end-nav" aria-label="Navegação do rodapé"><span>Navegue pelo site</span><div>{[['Soluções','solucoes'],['Portfólio','portfolio'],['Benefícios','beneficios'],['Planos','planos'],['Sobre','sobre'],['Contato','contato']].map(([label,id])=><a key={id} href={id==='contato'?contact:`#${id}`} target={id==='contato'?'_blank':undefined} rel={id==='contato'?'noopener noreferrer':undefined} onClick={()=>{if(id==='contato')trackClick({label:'Contato no rodapé',destination:'whatsapp'})}}>{label}{id==='contato'&&<span className="hv-sr-only"> (WhatsApp, nova aba)</span>}</a>)}</div></nav>
    <div className="end-contact"><span>Seu bairro, sua lavanderia.</span><p>Só atendemos uma lavanderia por bairro. Consulte a disponibilidade.</p><a className="end-contact-link" href={neighborhood} target="_blank" rel="noopener noreferrer" onClick={()=>trackClick({label:'Consultar meu bairro no rodapé',destination:'whatsapp'})}><MessageCircle size={16} aria-hidden="true"/><span>Consultar meu bairro</span><ArrowUpRight size={16} aria-hidden="true"/><span className="hv-sr-only"> (WhatsApp, nova aba)</span></a></div>
   </div>
   <div className="end-rule" aria-hidden="true"><span/></div>
   <div className="end-bottom"><div><span>© {new Date().getFullYear()} Impulse IA Digital</span><p>Serviço independente de presença digital. Sem vínculo de representação oficial com franqueadoras.</p></div><a className="end-back" href="#inicio"><span>Voltar ao início</span><ArrowUp size={17} aria-hidden="true"/></a></div>
  </div>
 </footer>
}
