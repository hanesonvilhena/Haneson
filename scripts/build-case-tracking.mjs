import { readFile, mkdir, writeFile } from 'node:fs/promises'
const source = JSON.parse(await readFile('output/tracking/GTM-PXMJX87L-rastreamento-corrigido.json', 'utf8'))
const existing = source.containerVersion
const identity = { accountId: existing.accountId, containerId: existing.containerId }
const events = ['view_case_itaipu','click_site_lavanderia','click_instagram_lavanderia','click_perfil_google','view_relatorios','view_sistema_impulseia','scroll_25','scroll_50','scroll_75','scroll_90']
const param = (key, value, type='TEMPLATE') => ({ type, key, value })
const variables = ['case_id','section_id','tracking_scope','event_id','tracking_version'].map((name,index)=>({ ...identity, variableId: String(91000+index), name: 'Case Itaipu | '+name, type: 'v', parameter: [param('dataLayerVersion','2','INTEGER'),param('name',name)] }))
const trigger = { ...identity, triggerId: '91000', name: 'Case Itaipu | Eventos da página', type:'CUSTOM_EVENT', customEventFilter:[{ type:'MATCH_REGEX',parameter:[param('arg0','{{_event}}'),param('arg1','^('+events.join('|')+')$')] }], filter:[{ type:'MATCH_REGEX',parameter:[param('arg0','{{Page Hostname}}'),param('arg1','^(www\\.)?impulseiadigital\\.com\\.br$')] },{ type:'EQUALS',parameter:[param('arg0','{{Case Itaipu | case_id}}'),param('arg1','itaipu')] }] }
const tag = { ...identity, tagId:'91000', name:'GA4 | Case Itaipu | Ações e visualizações', type:'gaawe', parameter:[param('sendEcommerceData','false','BOOLEAN'),param('eventName','{{Event}}'),param('measurementIdOverride','G-FG4JSKTY1N'),{type:'LIST',key:'eventSettingsTable',list:variables.map(v=>({ type:'MAP',map:[param('parameter',v.name.split(' | ')[1]),param('parameterValue','{{'+v.name+'}}')] }))}], firingTriggerId:['91000'],tagFiringOption:'ONCE_PER_EVENT',monitoringMetadata:{type:'MAP'},consentSettings:{consentStatus:'NOT_SET'} }
const output={ exportFormatVersion:2, exportTime:new Date().toISOString(),containerVersion:{ ...identity,container:existing.container, name:'Case Itaipu | Importação ADITIVA',description:'Somente os eventos do case. Importar usando COMBINAR e renomear conflitos. Não substitui nem publica o container existente. Não adiciona outro Google tag, Pixel ou CAPI. Clique no WhatsApp é intenção, não mensagem recebida.',tag:[tag],trigger:[trigger],variable:variables,builtInVariable:[{...identity,name:'Event',type:'EVENT'},{...identity,name:'Page Hostname',type:'PAGE_HOSTNAME'}] } }
await mkdir('output/tracking/case-itaipu',{recursive:true})
await writeFile('output/tracking/case-itaipu/GTM-PXMJX87L-case-itaipu-aditivo.json',JSON.stringify(output,null,2))
console.log('Preparado: 1 tag de eventos GA4 + 1 acionador + 5 variáveis. Não importado nem publicado.')


