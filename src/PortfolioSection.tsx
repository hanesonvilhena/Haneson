import RevealText from './RevealText'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Camera, Check, ChevronLeft, ChevronRight, Globe2, MapPin, Megaphone, Monitor, Search, Smartphone, X, ZoomIn } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { siteConfig } from './siteConfig'
import { trackClick } from './analytics'
import './PortfolioSection.css'

gsap.registerPlugin(ScrollTrigger)
const media=(file:string)=>import.meta.env.BASE_URL+'portfolio/'+encodeURIComponent(file).replaceAll('%2F','/')
const asset=(file:string)=>import.meta.env.BASE_URL+'assets/'+encodeURIComponent(file)
type Print={file:string;title:string;width:number;height:number;asset?:boolean}
const sitePrints:Print[]=[
 {file:'ecosystem-site-mobile.jpeg',title:'Site real da lavanderia no celular',width:668,height:1280,asset:true},
 {file:'portfolio-site-desktop-1600.webp',title:'Site real da lavanderia no computador',width:1600,height:765,asset:true},
]
const googlePrints:Print[]=[
 {file:'google-passo-2.jpg',height:2430,width:1284,title:'Perfil da Empresa no Google'},
 {file:'google-passo-1.jpg',height:2438,width:1284,title:'Resultado de busca por lavanderia na região'},
 {file:'google-trafego-5.jpg',height:2433,width:1284,title:'Anúncio da lavanderia no Google'},
 {file:'google-galeria.jpg',height:2341,width:1284,title:'Galeria do Perfil da Empresa no Google'},
]
const instagramPrints:Print[]=[
 {file:'instagram-atual-1.jpg',height:1600,width:848,title:'Perfil atualizado da unidade no Instagram'},
 {file:'instagram-atual-2.jpg',height:1600,width:862,title:'Publicações e apresentação da lavanderia'},
 {file:'instagram-atual-3.jpg',height:1600,width:900,title:'Ambiente, localização e conteúdos da unidade'},
]
const adPrints:Print[]=[
 {file:'anuncio-trafego-1.jpg',width:1284,height:2566,title:'Anúncios no Instagram e Facebook'},
 {file:'anuncio-trafego-2.jpg',width:1284,height:2600,title:'Anúncios no Instagram e Facebook'},
 {file:'anuncio-trafego-3.jpg',width:1283,height:2552,title:'Anúncios no Instagram e Facebook'},
 {file:'anuncio-trafego-4.jpg',width:1284,height:2414,title:'Anúncios no Google'},
 {file:'anuncio-trafego-6.jpg',width:1284,height:2426,title:'Anúncios no Google'},
 {file:'anuncio-trafego-7.jpg',width:1284,height:2608,title:'Anúncios no Google'},
]
const chapters=[
 {id:'site',label:'Site profissional',icon:Globe2},
 {id:'google',label:'Google',icon:Search},
 {id:'instagram',label:'Instagram',icon:Camera},
 {id:'anuncios',label:'Anúncios',icon:Megaphone},
] as const
const proofChapters=[
 {id:'google',index:'02',label:'Google',title:'Quem procura por perto precisa encontrar sua loja.',text:'Veja o perfil da unidade no Google, com fotos, horários e endereço para ajudar o cliente a conhecer a lavanderia e chegar até ela.',prints:googlePrints,href:siteConfig.googleProfileUrl,link:'Ver a loja no Google'},
 {id:'instagram',index:'03',label:'Instagram',title:'A primeira impressão começa antes da visita.',text:'Mostramos o ambiente e como a lavanderia funciona para que o cliente se sinta mais seguro para visitar.',prints:instagramPrints,href:siteConfig.instagramUrl,link:'Abrir o Instagram'},
 {id:'anuncios',index:'04',label:'Anúncios',title:'Sua lavanderia apresentada a mais pessoas.',text:'Veja exemplos dos anúncios criados para divulgar a unidade no Google, Instagram e Facebook.',prints:adPrints},
]
function ToolLabel({id,index,label}:{id:string;index:string;label:string}){
 const logos:Record<string,string>={google:'google meu negócio logo.webp',instagram:'instagram.webp',anuncios:'google ads.webp'}
 return <p className="pf-step-label"><span className={'pf-tool-icon'+(id==='anuncios'?' pf-tool-icon-pair':'')} aria-hidden="true">{logos[id]?<img src={asset(logos[id])} width={24} height={24} alt="" loading="lazy" decoding="async"/>:<Globe2 size={21}/>} {id==='anuncios'&&<img src={asset('meta ads.webp')} width={24} height={24} alt="" loading="lazy" decoding="async"/>}</span><span className="pf-tool-name">{label}</span><span className="pf-tool-number" aria-hidden="true">{index}</span></p>
}
const source=(image:Print)=>image.asset?asset(image.file):media(image.file)
const preview=(file:string,kind:'thumb'|'preview')=>media('previews/'+file.replace('.jpg','-'+kind+'.webp'))

// Keep a light preview visible until the requested original has decoded.
function ViewerImage({print}:{print:Print}){
 const original=source(print)
 const [imageSource,setImageSource]=useState(()=>print.asset?original:preview(print.file,
  [googlePrints[0],instagramPrints[0],adPrints[0]].some(first=>first.file===print.file)?'preview':'thumb'))
 const [loading,setLoading]=useState(!print.asset)
 useEffect(()=>{
  if(print.asset)return
  let cancelled=false
  const image=new Image()
  image.decoding='async'
  image.src=original
  image.decode().then(()=>{
   if(!cancelled){setImageSource(original);setLoading(false)}
  }).catch(()=>{if(!cancelled)setLoading(false)})
  return()=>{cancelled=true}
 },[original,print.asset])
 return <><img src={imageSource} width={print.width} height={print.height} alt={print.title} decoding="async"/>{loading&&<span className="pf-image-loading" role="status">Carregando imagem em alta qualidade…</span>}</>
}

function ProjectLink({href,children}:{href:string;children:string}){
 return <a className="pf-project-link" href={href} target="_blank" rel="noopener noreferrer" onClick={()=>trackClick({label:children,destination:href})}>{children}<ArrowUpRight size={17} aria-hidden="true"/><span className="hv-sr-only"> (abre em nova aba)</span></a>
}
function ProofGallery({prints,onOpen}:{prints:Print[];onOpen:(images:Print[],index:number)=>void}){
 const first=prints[0]
 return <div className="pf-gallery">
  <figure className="pf-gallery-main">
   <button type="button" className="pf-main-image" onClick={()=>onOpen(prints,0)} aria-label={`Ampliar: ${first.title}`} aria-haspopup="dialog">
    <img src={preview(first.file,'preview')} width={640} height={Math.round(first.height*640/first.width)} alt={first.title} loading="lazy" decoding="async"/>
    <span className="pf-zoom"><ZoomIn size={15} aria-hidden="true"/>Ampliar imagem</span>
   </button>
   <figcaption>{first.title}</figcaption>
  </figure>
  <div className="pf-thumbnails" role="group" aria-label="Outros registros do projeto">
   <span className="pf-proof-count">{prints.length} registros</span>
   {prints.slice(1).map((image,i)=><button type="button" key={image.file} onClick={()=>onOpen(prints,i+1)} aria-label={`Ampliar registro ${i+2} de ${prints.length}: ${image.title}`} aria-haspopup="dialog"><img src={preview(image.file,'thumb')} width={240} height={Math.round(image.height*240/image.width)} alt="" loading="lazy" decoding="async"/><span aria-hidden="true">0{i+2}<ZoomIn size={12}/></span></button>)}
  </div>
 </div>
}

export default function PortfolioSection(){
 const section=useRef<HTMLElement>(null)
 const dialog=useRef<HTMLDialogElement>(null)
 const viewerScroll=useRef<HTMLDivElement>(null)
 const [active,setActive]=useState('site')
 const [gallery,setGallery]=useState<Print[]>(sitePrints)
 const [index,setIndex]=useState(0)
 const current=gallery[index]
 useEffect(()=>{if(viewerScroll.current)viewerScroll.current.scrollTop=0},[current.file])
 const open=(images:Print[],position:number)=>{
  setGallery(images);setIndex(position)
  if(dialog.current){dialog.current.dataset.entry=document.activeElement?.matches(':focus-visible')?'keyboard':'pointer';dialog.current.showModal()}
 }
 const move=(delta:number)=>setIndex(i=>(i+delta+gallery.length)%gallery.length)
 useEffect(()=>{
  const root=section.current
  if(!root)return
  const chapterElements=[...root.querySelectorAll('[data-pf-chapter]')]
  let scrollFrame=0
  let portfolioVisible=false
  let activeChapter='site'
  const updateActive=()=>{
   scrollFrame=0
   const currentChapter=chapterElements.filter(e=>e.getBoundingClientRect().top<=220).at(-1)??chapterElements[0]
   const next=currentChapter?.getAttribute('data-pf-chapter')??'site'
   if(next!==activeChapter){activeChapter=next;setActive(next)}
  }
  const onScroll=()=>{if(portfolioVisible&&!scrollFrame)scrollFrame=requestAnimationFrame(updateActive)}
  window.addEventListener('scroll',onScroll,{passive:true})
  const visibility=new IntersectionObserver(([entry])=>{
   portfolioVisible=entry.isIntersecting
   if(portfolioVisible)onScroll()
  },{rootMargin:'150px 0px'})
  visibility.observe(root)
  const observer=new IntersectionObserver(entries=>{
   entries.forEach(e=>{
    if(e.isIntersecting)e.target.setAttribute('data-pf-revealed','')
   })
  },{rootMargin:'-120px 0px -30%',threshold:[0,.1,.25,.5]})
  root.querySelectorAll('[data-pf-chapter]').forEach(e=>observer.observe(e))
  const motion=gsap.matchMedia()
  motion.add({motion:'(prefers-reduced-motion: no-preference)',mobile:'(max-width:800px)'},({conditions})=>{
   if(!conditions?.motion)return
   const mobile=conditions.mobile
   const ctx=gsap.context(()=>{
    gsap.from('.pf-client',{y:12,opacity:0,duration:.6,ease:'power3.out',scrollTrigger:{trigger:'.pf-intro',start:'top 82%',once:true}})
    const presentation=gsap.timeline({defaults:{ease:'power3.out'},scrollTrigger:{trigger:'.pf-site-stage',start:'top 82%',once:true}})
    if(!mobile)presentation.from('.pf-browser',{y:32,rotationX:6,transformPerspective:1000,opacity:0,duration:1})
    presentation.from('.pf-device',{y:mobile?28:45,rotation:mobile?2:4,opacity:0,duration:mobile?.8:1},mobile?0:.22)
     .from('.pf-site-stamp',{opacity:0,duration:.4},.8)
    root.querySelectorAll('.pf-gallery').forEach(target=>{
     const reveal=gsap.timeline({defaults:{ease:'power3.out'},scrollTrigger:{trigger:target,start:'top 85%',once:true}})
     reveal.from(target.querySelector('.pf-main-image'),{y:30,rotation:-2,opacity:0,duration:.85})
      .from(target.querySelectorAll('.pf-thumbnails button'),{x:mobile?12:18,opacity:0,duration:.5,stagger:.07},.28)
      .from(target.querySelector('figcaption'),{opacity:0,duration:.4},.65)
    })
   },root)
   return()=>ctx.revert()
  })
  return()=>{observer.disconnect();visibility.disconnect();motion.revert();window.removeEventListener('scroll',onScroll);cancelAnimationFrame(scrollFrame)}
 },[])
 return <section ref={section} id="portfolio" className="hv-section pf-section" aria-labelledby="portfolio-title">
  <div className="pf-inner">
   <header className="pf-intro">
    <div><p className="pf-eyebrow">Portfólio real</p><RevealText as="h2" id="portfolio-title"><span>Veja o projeto</span>{' '}<span>por dentro.</span></RevealText><RevealText as="p" variant="body" className="pf-intro-text">O site, o Google, as redes e os anúncios de uma lavanderia de verdade. Explore cada parte do projeto.</RevealText></div>
    <div className="pf-client"><span className="pf-client-mark" aria-hidden="true">#1</span><div><strong>Lavanderia Express Itaipu</strong><span><MapPin size={13} aria-hidden="true"/>Itaipu, Niterói · RJ</span></div></div>
   </header>
   <div className="pf-layout">
    <nav className="pf-index" aria-label="Explorar o projeto real"><span>Por dentro do projeto</span>{chapters.map((item,i)=><a key={item.id} href={'#portfolio-'+item.id} aria-current={active===item.id?'location':undefined}><span className="pf-nav-number">0{i+1}</span><item.icon size={16} aria-hidden="true"/>{item.label}<span className="pf-nav-indicator" aria-hidden="true"/></a>)}</nav>
    <div className="pf-chapters">
     <article className="pf-chapter pf-site-chapter" id="portfolio-site" data-pf-chapter="site" aria-labelledby="pf-site-title">
      <div className="pf-chapter-heading"><ToolLabel id="site" index="01" label="Site profissional"/><h3 id="pf-site-title">Sua lavanderia pronta para receber visitas.</h3><p>Um site que apresenta a loja, esclarece dúvidas e facilita o contato e a escolha da rota.</p></div>
      <div className="pf-site-stage">
       <div className="pf-stage-light" aria-hidden="true"/>
       <button className="pf-browser" type="button" onClick={()=>open(sitePrints,1)} aria-label="Ampliar site real na versão computador" aria-haspopup="dialog"><span className="pf-browser-bar" aria-hidden="true"><i/><i/><i/><span>1lavanderiaitaipu.com.br/niteroi</span><ZoomIn size={13}/></span><img src={asset('portfolio-site-desktop-1600.webp')} srcSet={`${asset('portfolio-site-desktop-960.webp')} 960w, ${asset('portfolio-site-desktop-1600.webp')} 1600w`} sizes="(max-width:800px) 80vw, (max-width:1200px) 65vw, 760px" width={1600} height={765} alt="Captura real do site da Lavanderia Express Itaipu no computador" loading="lazy" decoding="async"/></button>
       <button className="pf-device" type="button" onClick={()=>open(sitePrints,0)} aria-label="Ampliar site real na versão celular" aria-haspopup="dialog"><span className="pf-device-speaker" aria-hidden="true"/><img src={asset('ecosystem-site-mobile.jpeg')} width={668} height={1280} alt="Captura real do site da Lavanderia Express Itaipu no celular" loading="lazy" decoding="async"/><span className="pf-device-home" aria-hidden="true"/></button>
       <span className="pf-site-stamp"><Check size={14} aria-hidden="true"/>Um site para cada tela.</span>
      </div>
      <div className="pf-site-footer"><span className="pf-device-labels"><Monitor size={15} aria-hidden="true"/>Computador<Smartphone size={14} aria-hidden="true"/>Celular</span><ProjectLink href={siteConfig.projectUrl}>Abrir site real</ProjectLink></div>
      <details className="pf-mobile-desktop" onToggle={()=>ScrollTrigger.refresh()}><summary>Ver no computador<Monitor size={15} aria-hidden="true"/></summary><button type="button" onClick={()=>open(sitePrints,1)} aria-label="Ampliar captura da versão computador"><img src={asset('portfolio-site-desktop-960.webp')} width={960} height={459} alt="Site real da lavanderia em tela de computador" loading="lazy" decoding="async"/></button></details>
     </article>
     {proofChapters.map(chapter=><article key={chapter.id} className={'pf-chapter pf-proof-chapter'+(chapter.href?' pf-proof-linked':'')} id={'portfolio-'+chapter.id} data-pf-chapter={chapter.id} aria-labelledby={'pf-title-'+chapter.id}>
      <div className="pf-proof-copy"><ToolLabel id={chapter.id} index={chapter.index} label={chapter.label}/><h3 id={'pf-title-'+chapter.id}>{chapter.title}</h3><p>{chapter.text}</p></div>
      <ProofGallery prints={chapter.prints} onOpen={open}/>
      {chapter.href&&<div className="pf-proof-action"><ProjectLink href={chapter.href}>{chapter.link!}</ProjectLink></div>}
     </article>)}
    </div>
   </div>
   <footer className="pf-footer"><div><span className="pf-eyebrow">O próximo projeto</span><h3>Presença digital<br/>para sua loja.</h3></div><a className="pf-cta cta-beam" href="#planos" onClick={()=>trackClick({label:'CONHECER OS PLANOS',destination:'#planos'})}><span className="cta-beam-decoration" aria-hidden="true"><span className="cta-beam-rim"/><span className="cta-beam-sweep"/></span><span>Conhecer os planos</span><ArrowUpRight size={18} aria-hidden="true"/></a></footer>
  </div>
  <dialog ref={dialog} className="pf-viewer" aria-label="Visualizador do projeto real" data-lenis-prevent="" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}}>
   <div className="pf-viewer-body"><header><p>{current.title}</p><button className="pf-viewer-close" type="button" aria-label="Fechar visualizador" onClick={()=>dialog.current?.close()}><X size={22} aria-hidden="true"/></button></header><div ref={viewerScroll} className="pf-viewer-image" tabIndex={0} role="region" aria-label="Imagem completa"><ViewerImage key={current.file} print={current}/></div><div className="pf-viewer-controls"><button type="button" aria-label="Foto anterior" onClick={()=>move(-1)}><ChevronLeft size={20} aria-hidden="true"/><span>Anterior</span></button><p aria-live="polite"><span>{index+1} / {gallery.length}</span><a href={source(current)} target="_blank" rel="noopener noreferrer">Abrir imagem original<ArrowUpRight size={13} aria-hidden="true"/><span className="hv-sr-only"> (nova aba)</span></a></p><button type="button" aria-label="Próxima foto" onClick={()=>move(1)}><span>Próxima</span><ChevronRight size={20} aria-hidden="true"/></button></div></div>
  </dialog>
 </section>
}
