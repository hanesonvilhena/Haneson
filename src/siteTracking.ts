import contract from './tracking-contract.json'
import { siteConfig } from './siteConfig'
import { initMetaTracking, sendMetaContact } from './metaTracking'

type Properties=Record<string,string|number|null>
type EventName=typeof contract.events[number]
const storageKey='impulse_tracking_exposures_v1'
const fields=['cta_id','section_id','plan_id','interest_type','filter_id','previous_filter_id','faq_id','portfolio_action','portfolio_item','scroll_percent']
const ctas:Record<string,Properties>=contract.ctas

function remembered(){try{return new Set<string>(JSON.parse(sessionStorage.getItem(storageKey)??'[]'))}catch{return new Set<string>()}}
const seen=typeof window==='undefined'?new Set<string>():remembered()
function once(key:string,callback:()=>void){
 if(seen.has(key))return
 seen.add(key)
 try{sessionStorage.setItem(storageKey,JSON.stringify([...seen]))}catch{/* Storage can be disabled in an embedded browser. */}
 callback()
}
export function emitTracking(event:EventName,properties:Properties={}){
 const event_id=crypto.randomUUID()
 const entry={...Object.fromEntries(fields.map(field=>[field,null])),...properties,event,event_id,tracking_version:'1'}
 const target=window as Window&{dataLayer?:Record<string,unknown>[]}
 target.dataLayer??=[]
 target.dataLayer.push(entry)
 if(event==='whatsapp_click')sendMetaContact(event_id,properties.cta_id as string)
 return entry
}

function exposed(element:Element){
 if(document.hidden||element.closest('[hidden],[inert],[aria-hidden="true"]'))return false
 const r=element.getBoundingClientRect(),s=getComputedStyle(element)
 if(!r.width||!r.height||s.visibility==='hidden'||s.display==='none'||Number(s.opacity)===0)return false
 const header=document.querySelector<HTMLElement>('.site-header')
 const top=header&&!header.inert?Math.max(0,header.getBoundingClientRect().bottom):0
 const bar=document.querySelector('.neighborhood-bar[data-visible="true"]')
 const bottom=bar&&!bar.contains(element)?Math.min(innerHeight,bar.getBoundingClientRect().top):innerHeight
 const area=Math.max(0,Math.min(r.bottom,bottom)-Math.max(r.top,top))*Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0))
 return area/(r.width*r.height)>=.5
}
function whatsappId(link:HTMLAnchorElement){
 const url=new URL(link.href,location.href)
 if(url.hostname!=='wa.me'||url.pathname.replaceAll('/','')!==siteConfig.whatsapp)return null
 if(link.matches('.impulse-nav-contact'))return 'nav_contact'
 const plan=link.closest<HTMLElement>('.ip-plan')?.dataset.planId
 if(plan&&contract.plans.includes(plan))return 'plan_'+plan
 if(link.matches('.ip-month-action .ip-contact'))return 'monthly_contact'
 if(link.matches('.ip-installment-intro a'))return 'payment_contact'
 if(link.matches('.fq-help'))return 'faq_contact'
 if(link.matches('.end-nav a'))return 'footer_contact'
 if(link.matches('.end-contact-link'))return 'footer_neighborhood'
 if(link.matches('.neighborhood-cta'))return 'bar_neighborhood'
 return 'other_whatsapp'
}

/** One delegated listener owns business clicks; legacy hv:conversion stays local. */
export function initSiteTracking(){
 initMetaTracking()
 const timers=new Set<ReturnType<typeof setTimeout>>()
 const later=(callback:()=>void,delay=0)=>{const id=setTimeout(()=>{timers.delete(id);callback()},delay);timers.add(id);return id}
 const sectionOf=(element:Element)=>element.closest<HTMLElement>('section[id],footer[id]')?.id??'inicio'
 const onClick=(event:MouseEvent)=>{
  if(!event.isTrusted||!(event.target instanceof Element))return
  const button=event.target.closest<HTMLElement>('a,button,summary')
  if(!button||button.closest('[inert],[hidden]'))return
  if(button instanceof HTMLAnchorElement){
   const id=whatsappId(button)
   if(id){emitTracking('whatsapp_click',{cta_id:id,...ctas[id]});return}
   if(button.matches('#portfolio .pf-project-link,#portfolio .pf-index a,.hero-actions a.primary-button')){
    const isCase=button.matches('.hero-actions a.primary-button')&&new URL(button.href,location.href).pathname==='/case-itaipu/'
    emitTracking('portfolio_interaction',{section_id:sectionOf(button),portfolio_action:isCase?'open_case':button.matches('.pf-index a')?'navigate_chapter':button.hash==='#portfolio'?'open_portfolio':'open_project',portfolio_item:isCase?'case_itaipu':button.closest('[data-pf-chapter]')?.getAttribute('data-pf-chapter')||(button.hash.replace('#portfolio-','')||'site')})
   }
  }
  if(button.matches('.ip-goals button')&&button.getAttribute('aria-pressed')!=='true'){
   const previous=document.querySelector<HTMLElement>('.ip-goals [aria-pressed="true"]')?.dataset.filterId??'all'
   later(()=>{if(button.getAttribute('aria-pressed')==='true')emitTracking('plan_filter',{section_id:'planos',filter_id:button.dataset.filterId??'unknown',previous_filter_id:previous})})
  }
  if(button.matches('[id^="faq-question-"]')&&button.getAttribute('aria-expanded')!=='true'){
   later(()=>{if(button.getAttribute('aria-expanded')==='true')emitTracking('faq_open',{section_id:'duvidas-frequentes',faq_id:button.id})})
  }
  if(button.matches('.neighborhood-close')&&button.closest('.neighborhood-bar')?.getAttribute('data-visible')==='true'){
   emitTracking('conversion_bar_dismiss',{section_id:'mobile_bar'})
  }
  if(button.matches('.pf-video-device,.pf-browser,.pf-mobile-desktop button,.pf-viewer-controls>button,.pf-mobile-desktop summary')){
   const video=button.querySelector('video')
   emitTracking('portfolio_interaction',{section_id:'portfolio',portfolio_action:video?(video.paused?'video_play':'video_pause'):button.tagName==='SUMMARY'?'desktop_preview':button.matches('.pf-viewer-controls>button')?'image_change':'image_open',portfolio_item:button.closest('[data-pf-chapter]')?.getAttribute('data-pf-chapter')??'site'})
  }
 }
 document.addEventListener('click',onClick,{capture:true,passive:true})

 // Observe the heading and the name/price pair, never half of a long section.
 const groups:{key:string;nodes:Element[];event:EventName;properties:Properties;timer?:ReturnType<typeof setTimeout>}[]=[]
 for(const id of contract.sections){
  const section=document.getElementById(id)
  const heading=section?.querySelector('.section-label,.eyebrow,h2,h1')??(id==='contato'?section?.querySelector('.end-brand'):null)
  if(heading)groups.push({key:'section:'+id,nodes:[heading],event:'section_view',properties:{section_id:id}})
 }
 document.querySelectorAll<HTMLElement>('.ip-plan[data-plan-id]').forEach(plan=>{
  const name=plan.querySelector('h3'),price=plan.querySelector('.ip-value')
  if(name&&price)groups.push({key:'plan:'+plan.dataset.planId,nodes:[name,price],event:'plan_view',properties:{section_id:'planos',plan_id:plan.dataset.planId!}})
 })
 const syncGroups=()=>groups.forEach(group=>{
  if(seen.has(group.key)||!group.nodes.every(exposed)){if(group.timer){clearTimeout(group.timer);timers.delete(group.timer);group.timer=undefined}return}
  if(!group.timer)group.timer=later(()=>{group.timer=undefined;if(group.nodes.every(exposed))once(group.key,()=>emitTracking(group.event,group.properties))},2000)
 })
 const observer=new IntersectionObserver(syncGroups,{threshold:[0,.5,1]})
 groups.forEach(group=>group.nodes.forEach(node=>observer.observe(node)))

 const bar=document.querySelector('.neighborhood-bar')
 let barTimer:ReturnType<typeof setTimeout>|undefined
 const syncBar=()=>{
  if(!bar||bar.getAttribute('data-visible')!=='true'||!exposed(bar)){if(barTimer){clearTimeout(barTimer);timers.delete(barTimer);barTimer=undefined}return}
  if(!barTimer&&!seen.has('bar:view'))barTimer=later(()=>{barTimer=undefined;if(bar.getAttribute('data-visible')==='true'&&exposed(bar))once('bar:view',()=>emitTracking('conversion_bar_view',{section_id:'mobile_bar'}))},400)
 }
 const mutations=new MutationObserver(()=>{syncBar();syncGroups()})
 if(bar)mutations.observe(bar,{attributes:true,attributeFilter:['data-visible','inert']})
 document.querySelectorAll('.ip-plan').forEach(node=>mutations.observe(node,{attributes:true,attributeFilter:['hidden']}))
 let scrollFrame=0
 const measureScroll=()=>{
  scrollFrame=0
  if(document.hidden)return
  syncGroups();syncBar()
  const percentage=Math.min(100,100*(scrollY+innerHeight)/Math.max(document.documentElement.scrollHeight,innerHeight))
  for(const mark of[25,50,75,90])if(percentage>=mark)once('scroll:'+mark,()=>emitTracking('scroll_depth',{scroll_percent:mark}))
 }
 const onScroll=()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(measureScroll)}
 const visibility=()=>{syncGroups();syncBar();onScroll()}
 window.addEventListener('scroll',onScroll,{passive:true})
 window.addEventListener('resize',onScroll)
 document.addEventListener('visibilitychange',visibility)
 onScroll()
 return()=>{
  document.removeEventListener('click',onClick,true);window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);document.removeEventListener('visibilitychange',visibility)
  observer.disconnect();mutations.disconnect();timers.forEach(clearTimeout);cancelAnimationFrame(scrollFrame)
 }
}
