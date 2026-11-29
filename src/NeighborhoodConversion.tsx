import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { siteConfig, whatsappUrl } from './siteConfig'
import { trackClick } from './analytics'
import './NeighborhoodConversion.css'

export default function NeighborhoodConversion(){
 const bar=useRef<HTMLElement>(null)
 const [inRange,setInRange]=useState(false)
 const [dismissed,setDismissed]=useState(false)
 const [modalOpen,setModalOpen]=useState(false)
 const href=whatsappUrl(siteConfig.messages.neighborhood)
 const visible=Boolean(href)&&inRange&&!dismissed&&!modalOpen

 useEffect(()=>{
  const element=bar.current
  const marker=document.querySelector('.ec-laundry .ec-destination-label')
  const footer=document.querySelector('footer.hv-footer')
  if(!element||!marker||!footer||!('IntersectionObserver' in window))return
  const mobile=matchMedia('(max-width:800px)')
  let startObserver:IntersectionObserver|undefined
  let frame=0
  let scrollFrame=0
  let lastRange=false
  let reserve=0
  const update=()=>{
   const reached=marker.getBoundingClientRect().bottom<=innerHeight-reserve-16
   const beforeFooter=footer.getBoundingClientRect().top>innerHeight+20
   const next=mobile.matches&&reached&&beforeFooter
   if(next!==lastRange){lastRange=next;setInRange(next)}
  }
  const measure=()=>{
   frame=0
   reserve=element.getBoundingClientRect().height+Math.max(0,parseFloat(getComputedStyle(element).bottom)||0)
   document.documentElement.style.setProperty('--neighborhood-bar-space',`${Math.ceil(reserve+12)}px`)
   startObserver?.disconnect()
   startObserver=new IntersectionObserver(update,{rootMargin:`0px 0px -${Math.ceil(reserve+16)}px 0px`,threshold:[0,1]})
   startObserver.observe(marker)
   update()
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure)}
  // Anchors and fast jumps can skip both IntersectionObserver boundaries.
  const onScroll=()=>{if(mobile.matches&&!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;update()})}
  const footerObserver=new IntersectionObserver(update,{rootMargin:'0px 0px 20px 0px',threshold:0})
  footerObserver.observe(footer)
  const resize=new ResizeObserver(schedule)
  resize.observe(element)
  mobile.addEventListener('change',schedule)
  window.addEventListener('resize',schedule,{passive:true})
  window.addEventListener('scroll',onScroll,{passive:true})
  measure()
  return()=>{
   cancelAnimationFrame(frame);cancelAnimationFrame(scrollFrame);startObserver?.disconnect();footerObserver.disconnect();resize.disconnect()
   mobile.removeEventListener('change',schedule);window.removeEventListener('resize',schedule)
   window.removeEventListener('scroll',onScroll)
   document.documentElement.style.removeProperty('--neighborhood-bar-space')
  }
 },[])

 useEffect(()=>{
  const resetVisit=()=>setDismissed(false)
  window.addEventListener('pageshow',resetVisit)
  return()=>window.removeEventListener('pageshow',resetVisit)
 },[])

 useEffect(()=>{
  const dialogs=[...document.querySelectorAll('dialog')]
  const update=()=>setModalOpen(dialogs.some(dialog=>dialog.open))
  const observer=new MutationObserver(update)
  dialogs.forEach(dialog=>observer.observe(dialog,{attributes:true,attributeFilter:['open']}))
  update()
  return()=>observer.disconnect()
 },[])

 useEffect(()=>{
  const html=document.documentElement
  const header=document.querySelector<HTMLElement>('.site-header')
  html.toggleAttribute('data-mobile-conversion-active',visible)
  html.toggleAttribute('data-mobile-conversion-space',inRange&&!dismissed)
  if(header){
   if(visible&&header.contains(document.activeElement))(document.activeElement as HTMLElement)?.blur()
   header.inert=visible
  }
  return()=>{html.removeAttribute('data-mobile-conversion-active');html.removeAttribute('data-mobile-conversion-space');if(header)header.inert=false}
 },[visible,inRange,dismissed])

 const dismiss=()=>{
  setDismissed(true)
 }
 return <aside ref={bar} className="neighborhood-bar" data-visible={visible?'true':'false'} inert={!visible} aria-label="Exclusividade por bairro">
  <div className="neighborhood-copy"><strong>Só atendemos uma lavanderia por bairro.</strong><p>Consulte se o seu está disponível.</p></div>
  <a className="neighborhood-cta" href={href??'#duvidas-frequentes'} target="_blank" rel="noopener noreferrer" onClick={()=>trackClick({label:'Quero garantir meu bairro',destination:'whatsapp'})}><span>Quero garantir meu bairro</span><ArrowUpRight size={17} aria-hidden="true"/><span className="hv-sr-only"> (WhatsApp, nova aba)</span></a>
  <button type="button" className="neighborhood-close" aria-label="Fechar oferta de exclusividade" onClick={event=>{event.currentTarget.blur();dismiss()}}><X size={16} aria-hidden="true"/></button>
 </aside>
}
