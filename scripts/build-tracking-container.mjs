import {readFile,writeFile,mkdir} from 'node:fs/promises'
import contract from '../src/tracking-contract.json' with {type:'json'}

const input=process.argv[2]
if(!input)throw new Error('Informe o JSON exportado do GTM como argumento.')
const original=JSON.parse(await readFile(input,'utf8'))
const output=structuredClone(original),container=output.containerVersion
if(container?.container?.publicId!=='GTM-PXMJX87L')throw new Error('O arquivo não pertence ao container aprovado.')
if((container.tag??[]).some(tag=>tag.type==='html'&&(tag.parameter??[]).some(p=>p.key==='html'&&/fbq\s*\(/.test(p.value??''))))throw new Error('Já existe um Pixel no container; revisar antes de adicionar outro.')
const identity={accountId:container.accountId,containerId:container.containerId}
const parameter=(key,value,type='TEMPLATE')=>({type,key,value})
const variableName=key=>'Impulse - DLV - '+key
const variable=key=>'{{'+variableName(key)+'}}'
const params={
 whatsapp_click:['cta_id','section_id','plan_id','interest_type','event_id'],
 section_view:['section_id'],plan_view:['section_id','plan_id'],
 plan_filter:['section_id','filter_id','previous_filter_id'],
 portfolio_interaction:['section_id','portfolio_action','portfolio_item'],
 faq_open:['section_id','faq_id'],conversion_bar_view:['section_id'],conversion_bar_dismiss:['section_id'],scroll_depth:['scroll_percent'],
}
container.tag??=[];container.trigger??=[];container.variable??=[]
let tagId=Math.max(100,...container.tag.map(tag=>Number(tag.tagId)))
let triggerId=Math.max(200,...container.trigger.map(trigger=>Number(trigger.triggerId)))
let variableId=Math.max(300,...container.variable.map(value=>Number(value.variableId)))
for(const key of new Set(Object.values(params).flat()))container.variable.push({...identity,variableId:String(++variableId),name:variableName(key),type:'v',parameter:[parameter('dataLayerVersion','2','INTEGER'),parameter('name',key)]})
function customTrigger(event){
 const id=String(++triggerId)
 container.trigger.push({...identity,triggerId:id,name:'Impulse - Evento - '+event,type:'CUSTOM_EVENT',customEventFilter:[{type:'EQUALS',parameter:[parameter('arg0','{{_event}}'),parameter('arg1',event)]}],filter:[{type:'MATCH_REGEX',parameter:[parameter('arg0','{{Page Hostname}}'),parameter('arg1','^(www\\.)?impulseiadigital\\.com\\.br$')]}]})
 return id
}
const triggers={}
for(const event of contract.events){
 const trigger=customTrigger(event);triggers[event]=trigger
 container.tag.push({...identity,tagId:String(++tagId),name:'Impulse - GA4 - '+event,type:'gaawe',parameter:[parameter('sendEcommerceData','false','BOOLEAN'),parameter('eventName',event),parameter('measurementIdOverride','G-FG4JSKTY1N'),{type:'LIST',key:'eventSettingsTable',list:[...params[event].map(key=>({type:'MAP',map:[parameter('parameter',key),parameter('parameterValue',variable(key))]})),{type:'MAP',map:[parameter('parameter','tracking_version'),parameter('parameterValue','1')]}]}],firingTriggerId:[trigger],tagFiringOption:'ONCE_PER_EVENT',monitoringMetadata:{type:'MAP'},consentSettings:{consentStatus:'NOT_SET'}})
}
// Adapted from the standard Meta base: PageView is intentionally a separate,
// ID-bearing event so the CAPI copy can be deduplicated.
const base=`<script>
(function(){
 if(!/^(www\\.)?impulseiadigital\\.com\\.br$/.test(location.hostname)||window.fbq)return;
 !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
 n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
 n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
 t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
 document,'script','https://connect.facebook.net/en_US/fbevents.js');
 fbq('init','${contract.metaPixelId}');
})();
</script>`
function metaTag(name,html,trigger,option='ONCE_PER_EVENT'){
 container.tag.push({...identity,tagId:String(++tagId),name,type:'html',parameter:[parameter('html',html),parameter('supportDocumentWrite','false','BOOLEAN')],firingTriggerId:[trigger],tagFiringOption:option,monitoringMetadata:{type:'MAP'},consentSettings:{consentStatus:'NOT_SET'}})
}
metaTag('Impulse - Meta - Base',base,'2147479573','ONCE_PER_LOAD')
metaTag('Impulse - Meta - PageView',`<script>if(typeof window.fbq==='function'){fbq('track','PageView',{}, {eventID:'${variable('event_id')}'});}</script>`,customTrigger('meta_page_view'),'ONCE_PER_LOAD')
metaTag('Impulse - Meta - Contact - intenção WhatsApp',`<script>if(typeof window.fbq==='function'){var impulseContact={cta_id:'${variable('cta_id')}',section_id:'${variable('section_id')}',interest_type:'${variable('interest_type')}',contact_channel:'whatsapp',contact_stage:'click_intent'};var impulsePlan='${variable('plan_id')}';if(/^(site|google|social|360|complete)$/.test(impulsePlan)){impulseContact.plan_id=impulsePlan;}fbq('track','Contact',impulseContact,{eventID:'${variable('event_id')}'});}</script>`,triggers.whatsapp_click)
output.exportTime=new Date().toISOString()
container.name='Impulse IA - rastreamento do site e Meta Pixel'
container.description='Mantém o GA4 existente. WhatsApp é intenção de contato; sem Purchase e sem receita fictícia. Pixel e CAPI compartilham event_id. CAPI requer token protegido no Cloudflare.'
await mkdir('output/tracking',{recursive:true})
const destination='output/tracking/GTM-PXMJX87L-rastreamento.json'
await writeFile(destination,JSON.stringify(output,null,2))
console.log(JSON.stringify({file:destination,tags:container.tag.length,triggers:container.trigger.length,variables:container.variable.length,preservedBaseTag:original.containerVersion.tag[0].name}))
