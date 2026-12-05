import contract from './tracking-contract.json'

const enteredAt=Date.now()
let initialized=false
let capiReady:Promise<boolean>=Promise.resolve(false)

function production(){return contract.productionOrigins.includes(location.origin)}
function cookie(name:string){
 try{return decodeURIComponent(document.cookie.split('; ').find(value=>value.startsWith(name+'='))?.slice(name.length+1)??'')}catch{return ''}
}
function identifiers(){
 const fbp=cookie('_fbp'),existingFbc=cookie('_fbc'),click=new URL(location.href).searchParams.get('fbclid')
 return {
  fbp:/^fb\.\d\.\d{10,13}\.[\w-]{1,200}$/.test(fbp)?fbp:undefined,
  fbc:/^fb\.\d\.\d{10,13}\.[\w-]{1,500}$/.test(existingFbc)?existingFbc:click&&/^[\w-]{1,500}$/.test(click)?`fb.1.${enteredAt}.${click}`:undefined,
 }
}
function serverEvent(event_name:'PageView'|'Contact',event_id:string,cta_id?:string){
 void capiReady.then(enabled=>{
  if(!enabled)return
  // Navigation never waits for the request. No message, phone or contact details travel here.
  return fetch('/api/tracking/events',{method:'POST',credentials:'same-origin',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({event_name,event_id,cta_id,...identifiers()})}).catch(()=>{})
 })
}
export function initMetaTracking(){
 if(initialized||!production())return
 initialized=true
 capiReady=fetch('/api/tracking/config',{credentials:'same-origin',cache:'no-store'})
  .then(async response=>response.ok?response.json():null)
  .then(settings=>settings?.pixelId===contract.metaPixelId&&settings?.capiEnabled===true)
  .catch(()=>false)
 const eventId=crypto.randomUUID()
 const target=window as Window&{dataLayer?:Record<string,unknown>[]}
 target.dataLayer??=[]
 // GTM owns the Pixel. This event carries the same ID as the server copy.
 target.dataLayer.push({event:'meta_page_view',event_id:eventId,tracking_version:'1'})
 serverEvent('PageView',eventId)
}
export function sendMetaContact(event_id:string,cta_id:string){
 if(!production()||!Object.hasOwn(contract.ctas,cta_id))return
 initMetaTracking()
 // The already-pushed whatsapp_click triggers Contact in GTM; never send a second browser event.
 serverEvent('Contact',event_id,cta_id)
}
