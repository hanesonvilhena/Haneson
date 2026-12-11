import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFile} from 'node:fs/promises'
import {handleTracking} from '../worker/index.mjs'
const {chromium}=await import(pathToFileURL(resolve('.review/browser-tools/node_modules/playwright-core/index.mjs')).href)
const origin='https://impulseiadigital.com.br',root=resolve('dist'),results=[]
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),hits=[],server=[],errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',async r=>{
  const u=new URL(r.request().url())
  if(u.hostname==='www.googletagmanager.com'&&u.pathname==='/gtm.js')return r.fulfill({path:resolve('.review/live-gtm-case.js'),contentType:'application/javascript'})
  if(u.hostname==='www.googletagmanager.com'&&u.pathname==='/gtag/js')return r.fulfill({path:resolve('.review/live-gtag.js'),contentType:'application/javascript'})
  if(u.hostname==='connect.facebook.net'&&u.pathname.endsWith('/fbevents.js'))return r.fulfill({path:resolve('.review/live-fbevents.js'),contentType:'application/javascript'})
  if(u.origin!==origin){hits.push({url:u.href,body:r.request().postData()});return r.fulfill({body:''})}
  if(u.pathname==='/api/tracking/config')return r.fulfill({json:{pixelId:'1198220019292323',capiEnabled:true}})
  if(u.pathname==='/api/tracking/events'){server.push(r.request().postDataJSON());return r.fulfill({json:{received:true}})}
  let f=decodeURIComponent(u.pathname);if(f.endsWith('/'))f+='index.html'
  try{return await r.fulfill({path:resolve(root,'.'+f)})}catch{return r.fulfill({status:404,body:''})}
 })
 await p.goto(origin+'/case-itaipu/?utm_source=whatsapp&utm_medium=prospeccao&utm_campaign=case_itaipu',{waitUntil:'domcontentloaded'})
 await p.locator('.ci-contact').waitFor();await p.waitForTimeout(1800)
 await p.evaluate(()=>{window.__pixel=[];const f=window.fbq;window.fbq=function(...args){window.__pixel.push(args);return f(...args)};document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()})})
 for(const a of await p.locator('.ci-shortcut,.ec-site-link,.ci-site-followup>a').all())await a.click()
 await p.locator('.ci-report summary').click()
 await p.locator('.ci-report video').waitFor()
 await p.locator('.ci-report video').evaluate(v=>{
  Object.defineProperty(v,'duration',{configurable:true,value:100})
  v.dispatchEvent(new Event('play'))
  for(const n of [25,50,75,90,99]){Object.defineProperty(v,'currentTime',{configurable:true,value:n});v.dispatchEvent(new Event('timeupdate'))}
  v.dispatchEvent(new Event('timeupdate'))
 })
 await p.locator('.ci-report summary').click();await p.locator('.ci-report summary').click()
 await p.locator('.ci-contact>a').click()
 await p.locator('.ci-hub-footer').scrollIntoViewIfNeeded();await p.waitForTimeout(2200)
 const data=await p.evaluate(()=>window.dataLayer.filter(x=>x?.tracking_version==='1'))
 for(const name of ['view_case_itaipu','click_site_lavanderia','click_instagram_lavanderia','click_perfil_google','click_planos_impulseia','open_relatorios','view_relatorios','case_video_start','case_video_complete','view_sistema_impulseia','scroll_25','scroll_50','scroll_75','scroll_90'])assert(data.some(x=>x.event===name),name)
 assert.equal(data.filter(x=>x.event==='view_case_itaipu').length,1)
 assert.equal(data.filter(x=>x.event==='case_video_start').length,1)
 assert.deepEqual(data.filter(x=>x.event==='case_video_progress').map(x=>x.video_percent),[25,50,75,90])
 const contacts=data.filter(x=>x.event==='whatsapp_click');assert.equal(contacts.length,1);assert.equal(contacts[0].cta_id,'case_contact')
 const capi=server.filter(x=>x.event_name==='Contact');assert.equal(capi.length,1);assert.equal(capi[0].event_id,contacts[0].event_id)
 const pixel=await p.evaluate(()=>window.__pixel)
 const metaContact=pixel.filter(x=>x[0]==='track'&&x[1]==='Contact');assert.equal(metaContact.length,1);assert.equal(metaContact[0][3].eventID,capi[0].event_id)
 const ga=hits.filter(x=>x.url.includes('/g/collect')).flatMap(x=>[x.url,...(x.body||'').split('\n')])
 for(const name of ['view_case_itaipu','click_site_lavanderia','click_instagram_lavanderia','click_perfil_google','click_planos_impulseia','open_relatorios','case_video_start','case_video_progress','case_video_complete','whatsapp_click'])assert(ga.some(x=>x.includes('en='+name)), 'GA4: '+name)
 assert(pixel.some(x=>x[0]==='trackCustom'&&x[1]==='click_site_lavanderia'))
 assert.equal(errors.length,0)
 const plan=await p.locator('.ci-site-followup>a').getAttribute('href');assert(plan.includes('utm_campaign=case_itaipu'))
 // Same case payload must not pass the path restrictions on the main website.
 hits.length=0;await p.goto(origin+'/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200)
 await p.evaluate(()=>window.dataLayer.push({event:'view_case_itaipu',case_id:'itaipu',tracking_scope:'case',event_id:crypto.randomUUID()}))
 await p.waitForTimeout(1200)
 assert(!hits.some(x=>(x.url+' '+x.body).includes('en=view_case_itaipu')),'Case tag isolated from main page')
 results.push({width,caseEvents:true,ga4:true,metaCustom:true,pixelCapiSharedId:true,videoMilestones:true,isolatedFromMain:true,allOutboundIntercepted:true});console.log(JSON.stringify(results.at(-1)));await p.close()
}}finally{await b.close()}
// Server test: canonical case URL, no query string or untrusted referrer leakage.
let payload
const send=async()=>Response.json({events_received:1})
const req=ref=>new Request(origin+'/api/tracking/events',{method:'POST',headers:{Origin:origin,Referer:ref,'CF-Connecting-IP':'203.0.113.10','User-Agent':'CaseTrackingTest','Content-Type':'application/json'},body:JSON.stringify({event_name:'Contact',event_id:crypto.randomUUID(),cta_id:'case_contact'})})
await handleTracking(req(origin+'/case-itaipu/?private=never-send'),{META_CAPI_TOKEN:'local-test'},async(u,o)=>{payload=JSON.parse(o.body);return send()})
assert.equal(payload.data[0].event_source_url,origin+'/case-itaipu/');assert.equal(payload.data[0].custom_data.case_id,'itaipu')
await handleTracking(req('https://untrusted.example/case-itaipu/'),{META_CAPI_TOKEN:'local-test'},async(u,o)=>{payload=JSON.parse(o.body);return send()})
assert.equal(payload.data[0].event_source_url,origin+'/')
await handleTracking(req(origin+'/case-itaipu/?meta_test_event_code=TEST12345'),{META_CAPI_TOKEN:'local-test'},async(u,o)=>{payload=JSON.parse(o.body);return send()})
assert.equal(payload.test_event_code,'TEST12345');assert.equal(payload.data[0].event_source_url,origin+'/case-itaipu/')
await writeFile('.review/case-tracking-verification.json',JSON.stringify({results,capiCanonicalCaseUrl:true},null,2))
console.log('CAPI: URL canônica do case, CTA exclusivo e sanitização OK')
