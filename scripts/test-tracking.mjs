import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import vm from 'node:vm'
import {handleTracking} from '../worker/index.mjs'
const origin='https://impulseiadigital.com.br'
const id='11111111-2222-4333-8444-555555555555'
const env={META_CAPI_TOKEN:'test-secret-only',META_TEST_EVENT_CODE:'TEST_ONLY'}
let sent
const fetcher=async(url,options)=>{sent={url,options,payload:JSON.parse(options.body)};return Response.json({events_received:1})}
const request=(body,headers={})=>new Request(origin+'/api/tracking/events',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'203.0.113.1','User-Agent':'Tracking test',...headers},body:JSON.stringify(body)})
const contact={event_name:'Contact',event_id:id,cta_id:'plan_site'}
assert.equal((await handleTracking(new Request(origin+'/api/tracking/config'),{})).status,200)
assert.equal((await (await handleTracking(new Request(origin+'/api/tracking/config'),{})).json()).capiEnabled,false)
assert.equal((await handleTracking(request(contact),{},fetcher)).status,503)
assert.equal((await handleTracking(request(contact),{...env,META_CAPI_ENABLED:'false'},fetcher)).status,503)
assert.equal((await handleTracking(request(contact),env,fetcher)).status,200)
assert.equal(sent.payload.data[0].event_id,id)
assert.equal(sent.payload.data[0].custom_data.plan_id,'site')
assert.equal(sent.payload.test_event_code,'TEST_ONLY')
assert.equal(sent.options.headers.Authorization,'Bearer test-secret-only')
assert(!sent.options.body.includes('test-secret-only'))
assert(!('value' in sent.payload.data[0].custom_data))
assert.equal(sent.payload.data[0].event_source_url,origin+'/')
for(const [body,headers,status] of [
 [contact,{Origin:'https://foreign.example'},403],
 [{...contact,email:'person@example.com'},{},400],
 [{...contact,event_name:'Purchase'},{},400],
 [{...contact,event_id:'bad-id'},{},400],
 [{...contact,cta_id:'unknown'},{},400],
 [{...contact,cta_id:'__proto__'},{},400],
 [{event_name:'PageView',event_id:id,cta_id:'plan_site'},{},400],
 [{...contact,fbp:'bad-cookie'},{},400],
 [{...contact,fbp:'x'.repeat(5000)},{},413],
 [contact,{'Content-Type':'text/plain'},415],
])assert.equal((await handleTracking(request(body,headers),env,fetcher)).status,status)
assert.equal((await handleTracking(request(contact),{...env,TRACKING_RATE_LIMIT:{limit:async()=>({success:false})}},fetcher)).status,429)
assert.equal((await handleTracking(request(contact),env,async()=>Response.json({error:'private detail'},{status:400}))).status,502)
assert.equal((await handleTracking(request({event_name:'PageView',event_id:id}),env,fetcher)).status,200)
assert.equal(sent.payload.data[0].event_name,'PageView')
const baseline=JSON.parse(await readFile('C:/Users/hanes/Downloads/GTM-PXMJX87L_workspace3.json','utf8'))
const generated=JSON.parse(await readFile('output/tracking/GTM-PXMJX87L-rastreamento.json','utf8')).containerVersion
assert.deepEqual(generated.tag[0],baseline.containerVersion.tag[0])
for(const tag of generated.tag)if(tag.tagFiringOption)assert(['UNLIMITED','ONCE_PER_EVENT','ONCE_PER_LOAD'].includes(tag.tagFiringOption),'Invalid GTM export firing option: '+tag.tagFiringOption)
assert.equal(generated.tag.find(t=>t.name==='Impulse - Meta - Base').tagFiringOption,'ONCE_PER_LOAD')
assert.equal(generated.tag.find(t=>t.name==='Impulse - Meta - PageView').tagFiringOption,'ONCE_PER_LOAD')
for(const [key,field] of [['tag','tagId'],['trigger','triggerId'],['variable','variableId']])assert.equal(new Set(generated[key].map(x=>x[field])).size,generated[key].length)
const triggerIds=new Set(generated.trigger.map(x=>x.triggerId))
for(const tag of generated.tag)for(const trigger of tag.firingTriggerId)assert(triggerIds.has(trigger)||trigger==='2147479573')
const calls=[]
const sandbox={window:{},location:{hostname:'impulseiadigital.com.br'},document:{createElement:()=>({}),getElementsByTagName:()=>[{parentNode:{insertBefore(){}}}]}}
sandbox.window=sandbox
vm.createContext(sandbox)
function runTag(name){
 const html=generated.tag.find(t=>t.name===name).parameter.find(p=>p.key==='html').value
 const values={event_id:id,cta_id:'plan_site',section_id:'planos',plan_id:'site',interest_type:'plan'}
 vm.runInContext(html.replace(/<\/?script>/g,'').replace(/\{\{Impulse - DLV - (\w+)\}\}/g,(_,key)=>values[key]??''),sandbox)
}
runTag('Impulse - Meta - Base');runTag('Impulse - Meta - Base')
assert.equal(sandbox.fbq.queue.length,1)
sandbox.fbq.callMethod=(...args)=>calls.push(args)
runTag('Impulse - Meta - PageView');runTag('Impulse - Meta - Contact - intenção WhatsApp')
assert.deepEqual(calls.map(c=>c[1]),['PageView','Contact'])
assert(calls.every(c=>c[3].eventID===id))
console.log('PASS: CAPI validation, origin/PII/body/rate guards, provider errors, shared IDs, preserved GA4, GTM references, Pixel base and events (mocked; no real sends).')
