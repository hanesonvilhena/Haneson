import { useEffect, useRef, useState } from 'react'

// Explicit filenames also keep all media in the filtered production package.
const media={
 site:{file:'site-scroll.mp4',poster:'site-scroll-poster.jpg',height:944,label:'site no celular'},
 instagram:{file:'instagram-scroll.mp4',poster:'instagram-scroll-poster.jpg',height:956,label:'Instagram da lavanderia'},
 google:{file:'google-scroll.mp4',poster:'google-scroll-poster.jpg',height:1014,label:'Google até a rota para a lavanderia'},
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
  let started=false,visible=false,manualPause=false,manualPlay=false,disposed=false
  let openingReady=kind!=='site'
  let openingTimer:ReturnType<typeof setTimeout>|undefined
  const cancelOpening=()=>{clearTimeout(openingTimer);openingTimer=undefined}
  const sync=()=>{
   if(started&&visible&&!document.hidden&&!manualPause&&(!preference.matches||manualPlay)){
    if(!openingReady){
     if(openingTimer===undefined)openingTimer=setTimeout(()=>{openingTimer=undefined;openingReady=true;sync()},1000)
     return
    }
    speed()
    element.play().catch(()=>{if(!disposed)setPaused(true)})
   }else{cancelOpening();element.pause()}
  }
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting&&entry.intersectionRatio>=.15;sync()},{threshold:[0,.15]})
  visibility.observe(mockup)
  let centered:IntersectionObserver
  const watchCenter=()=>{
   centered?.disconnect()
   const inset=Math.round(innerHeight*.4)
   centered=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){started=true;sync()}},{rootMargin:`-${inset}px 0px -${inset}px 0px`})
   centered.observe(marker)
  }
  watchCenter()
  // Keep the opening section readable, then ease into a quicker tour.
  const speed=()=>{element.playbackRate=kind==='site'?1+.8*Math.min(1,Math.max(0,(element.currentTime-4)/2)):kind==='ads'?1.75:1}
  const playing=()=>setPaused(false),stopped=()=>setPaused(true)
  toggle.current=()=>{if(element.paused){cancelOpening();openingReady=true;manualPause=false;manualPlay=true;started=true;sync()}else{manualPause=true;sync()}}
  element.addEventListener('timeupdate',speed)
  element.addEventListener('play',playing)
  element.addEventListener('pause',stopped)
  document.addEventListener('visibilitychange',sync)
  preference.addEventListener('change',sync)
  window.addEventListener('resize',watchCenter,{passive:true})
  return()=>{
   disposed=true;cancelOpening();element.pause();visibility.disconnect();centered.disconnect()
   element.removeEventListener('timeupdate',speed);element.removeEventListener('play',playing);element.removeEventListener('pause',stopped)
   document.removeEventListener('visibilitychange',sync);preference.removeEventListener('change',sync);window.removeEventListener('resize',watchCenter)
  }
 },[kind])
 return <button ref={frame} className={'pf-device pf-video-device'+(kind!=='site'?` pf-standalone-device pf-${kind}-device`:'')} type="button" onClick={()=>toggle.current()} aria-label={(paused?'Reproduzir navegação do ':'Pausar navegação do ')+label}>
  <span className="pf-device-speaker" aria-hidden="true"/>
  <span className="pf-video-screen"><video ref={video} width={480} height={height} muted playsInline loop preload="metadata" poster={import.meta.env.BASE_URL+'portfolio/'+poster} aria-label={'Demonstração: '+label}><source src={import.meta.env.BASE_URL+'portfolio/'+file} type="video/mp4"/></video></span>
  <span ref={center} className="pf-video-center" aria-hidden="true"/>
  <span className="pf-device-home" aria-hidden="true"/>
 </button>
}
