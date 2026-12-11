import { readFile, mkdir, writeFile } from 'node:fs/promises'
const source=JSON.parse(await readFile('output/tracking/GTM-PXMJX87L-rastreamento-corrigido.json','utf8'))
const labels=JSON.parse(await readFile('src/case/case-event-labels.json','utf8'))
const existing=source.containerVersion, identity={accountId:existing.accountId,containerId:existing.containerId}
const events=Object.keys(labels)
const param=(key,value,type='TEMPLATE')=>({type,key,value})
const fields=['case_id','section_id','tracking_scope','event_id','tracking_version','event_label','video_title','video_percent']
const variables=fields.map((name,index)=>({...identity,variableId:String(91000+index),name:'Case Itaipu | '+name,type:'v',parameter:[param('dataLayerVersion','2','INTEGER'),param('name',name)]}))
const filters=[
 {type:'MATCH_REGEX',parameter:[param('arg0','{{Page Hostname}}'),param('arg1','^(www\\.)?impulseiadigital\\.com\\.br$')]},
 {type:'MATCH_REGEX',parameter:[param('arg0','{{Page Path}}'),param('arg1','^/case-itaipu/?$')]},
 {type:'EQUALS',parameter:[param('arg0','{{Case Itaipu | case_id}}'),param('arg1','itaipu')]},
 {type:'EQUALS',parameter:[param('arg0','{{Case Itaipu | tracking_scope}}'),param('arg1','case')]}
]
const trigger=(id,name,names)=>({...identity,triggerId:id,name,type:'CUSTOM_EVENT',customEventFilter:[{type:'MATCH_REGEX',parameter:[param('arg0','{{_event}}'),param('arg1','^('+names.join('|')+')$')]}],filter:filters})
const tag={...identity,tagId:'91000',name:'GA4 | Case Itaipu | Ações e visualizações',type:'gaawe',parameter:[param('sendEcommerceData','false','BOOLEAN'),param('eventName','{{Event}}'),param('measurementIdOverride','G-FG4JSKTY1N'),{type:'LIST',key:'eventSettingsTable',list:variables.map(v=>({type:'MAP',map:[param('parameter',v.name.split(' | ')[1]),param('parameterValue','{{'+v.name+'}}')]}))}],firingTriggerId:['91000'],tagFiringOption:'ONCE_PER_EVENT',monitoringMetadata:{type:'MAP'},consentSettings:{consentStatus:'NOT_SET'}}
const metaNames=events.filter(e=>e.startsWith('click_')||['view_case_itaipu','open_relatorios','view_sistema_impulseia'].includes(e))
const meta={...identity,tagId:'91001',name:'Meta | Case Itaipu | Navegação e interesse',type:'html',parameter:[param('html',`<script>if(typeof fbq==='function'){fbq('trackCustom','{{Event}}',{case_id:'itaipu',tracking_scope:'case',section_id:'{{Case Itaipu | section_id}}'},{eventID:'{{Case Itaipu | event_id}}'});}</script>`)],firingTriggerId:['91001'],tagFiringOption:'ONCE_PER_EVENT',monitoringMetadata:{type:'MAP'},consentSettings:{consentStatus:'NOT_SET'}}
const output={exportFormatVersion:2,exportTime:new Date().toISOString(),containerVersion:{...identity,container:existing.container,name:'Case Itaipu | Importação ADITIVA',description:'Eventos exclusivos de /case-itaipu/. Combinar, sem substituir tags existentes. Pixel e CAPI PageView/Contact existentes preservados. Contato é intenção de clique, não venda.',tag:[tag,meta],trigger:[trigger('91000','Case Itaipu | Eventos exclusivos da página',events),trigger('91001','Case Itaipu | Navegação e interesse no Meta',metaNames)],variable:variables,builtInVariable:[{...identity,name:'Event',type:'EVENT'},{...identity,name:'Page Hostname',type:'PAGE_HOSTNAME'},{...identity,name:'Page Path',type:'PAGE_PATH'}]}}
await mkdir('output/tracking/case-itaipu',{recursive:true})
await writeFile('output/tracking/case-itaipu/GTM-PXMJX87L-case-itaipu-aditivo.json',JSON.stringify(output,null,2))
console.log(`Preparado: 2 tags, 2 acionadores, ${fields.length} variáveis e ${events.length} eventos do case. Não importado nem publicado.`)
