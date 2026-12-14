import { useEffect, useRef, useState } from 'react'

// Explicit filenames also keep all media in the filtered production package.
const media={
 site:{file:'site-scroll-2026-12-14.mp4',poster:'site-scroll-poster-20261214-960.webp',height:2778,label:'site no celular'},
 instagram:{file:'instagram-scroll.mp4',poster:'instagram-scroll-poster.jpg',height:956,label:'Instagram da lavanderia'},
 google:{file:'google-scroll-2026-12-14.mp4',poster:'google-scroll-2026-12-14-poster.png',height:1520,label:'Google até a rota para a lavanderia'},
 ads:{file:'ads-scroll.mp4',poster:'ads-scroll-poster.jpg',height:1014,label:'anúncios no Meta Ads e Google Ads'},
 report:{file:'report-scroll.mp4',poster:'report-scroll-poster.jpg',height:1060,label:'relatório mensal da lavanderia'},
}

export default function PortfolioPhoneVideo({kind='site'}:{kind?:keyof typeof media}){
 const {file,poster,height,label}=media[kind]
 const frame=useRef<HTMLButtonElement>(null),video=useRef<HTMLVideoElement>(null),center=useRef<HTMLSpanElement>(null)
 const [paused,setPaused]=useState(true)
 const toggle=useRef<()=>void>(()=>{})
 useEffect(()=>{
  const element=video.current,marker=center.current,mockup=frame.current
  if(!element||!marker||!mockup)return
  const preference=matchMedia('(prefers-reduced-motion: reduce)')
  const source=element.querySelector('source')!
  const prime=()=>{
   if(!element.getAttribute('poster'))element.poster=element.dataset.poster!
   if(source.getAttribute('src'))return
   source.src=source.dataset.src!
   element.preload='auto'
   element.load()
  }
  let started=kind==='site',visible=false,manualPause=false,manualPlay=false,disposed=false
  const sync=()=>{
   if(started&&visible&&!document.hidden&&!manualPause&&(!preference.matches||manualPlay)){
    prime()
    speed()
    element.play().catch(()=>{if(!disposed)setPaused(true)})
   }else{element.pause()}
  }
  const minimumVisible=kind==='site'?.05:.15
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting&&entry.intersectionRatio>=minimumVisible;sync()},{threshold:[0,minimumVisible]})
  visibility.observe(mockup)
  // Fetch ahead of the section, without competing with the initial Hero load.
  const warmup=new IntersectionObserver(([entry],observer)=>{
   if(entry.isIntersecting){prime();observer.disconnect()}
  },{rootMargin:'700px 0px'})
  warmup.observe(mockup)
  let centered:IntersectionObserver
  const watchCenter=()=>{
   centered?.disconnect()
   const inset=Math.round(innerHeight*.4)
   centered=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){started=true;sync()}},{rootMargin:`-${inset}px 0px -${inset}px 0px`})
   centered.observe(marker)
  }
  watchCenter()
  // Start promptly, then slow the tour so visitors can read each section.
  const speed=()=>{element.playbackRate=kind==='site'?1.25-.45*Math.min(1,Math.max(0,(element.currentTime-3)/1.5)):kind==='ads'?1.75:1}
  const playing=()=>setPaused(false),stopped=()=>setPaused(true)
  toggle.current=()=>{if(element.paused){manualPause=false;manualPlay=true;started=true;sync()}else{manualPause=true;sync()}}
  element.addEventListener('timeupdate',speed)
  element.addEventListener('play',playing)
  element.addEventListener('pause',stopped)
  document.addEventListener('visibilitychange',sync)
  preference.addEventListener('change',sync)
  window.addEventListener('resize',watchCenter,{passive:true})
  return()=>{
   disposed=true;element.pause();visibility.disconnect();warmup?.disconnect();centered.disconnect()
   element.removeEventListener('timeupdate',speed);element.removeEventListener('play',playing);element.removeEventListener('pause',stopped)
   document.removeEventListener('visibilitychange',sync);preference.removeEventListener('change',sync);window.removeEventListener('resize',watchCenter)
  }
 },[kind])
 return <button ref={frame} className={'pf-device pf-video-device'+(kind!=='site'?` pf-standalone-device pf-${kind}-device`:'')} type="button" onClick={()=>toggle.current()} aria-label={(paused?'Reproduzir navegação do ':'Pausar navegação do ')+label}>
  <span className="pf-device-speaker" aria-hidden="true"/>
  <span className="pf-video-screen"><video ref={video} width={kind==='site'?1284:kind==='google'?720:480} height={height} muted playsInline loop preload="none" data-poster={import.meta.env.BASE_URL+'portfolio/'+poster} aria-label={'Demonstração: '+label}><source data-src={import.meta.env.BASE_URL+'portfolio/'+file} type="video/mp4"/></video></span>
  <span ref={center} className="pf-video-center" aria-hidden="true"/>
  <span className="pf-device-home" aria-hidden="true"/>
 </button>
}
