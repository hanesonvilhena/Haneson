import assert from 'node:assert/strict'
import {resolve,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
const {chromium,devices}=await import(pathToFileURL(resolve('.review/browser-tools/node_modules/playwright-core/index.mjs')).href)
const root=resolve('dist'),origin='https://impulseiadigital.com.br'
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const events=page=>page.evaluate(()=>window.dataLayer.filter(x=>x&&typeof x==='object'&&x.tracking_version==='1'))
try{
 for(const [profile,options] of [['desktop',{viewport:{width:1440,height:1000}}],['Android',devices['Pixel 7']],['iPhone emulado em Chromium',devices['iPhone 13']]]){
  const context=await browser.newContext({...options,reducedMotion:'reduce'})
  const page=await context.newPage(),server=[],errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url())
   if(url.origin!==origin)return route.fulfill({status:200,body:''})
   if(url.pathname==='/api/tracking/config')return route.fulfill({json:{pixelId:'1198220019292323',capiEnabled:true}})
   if(url.pathname==='/api/tracking/events'){server.push(route.request().postDataJSON());return route.fulfill({json:{received:true}})}
   const path=resolve(root,decodeURIComponent(url.pathname.slice(1)||'index.html'))
   if(!path.startsWith(root+sep))return route.abort()
   try{await route.fulfill({path})}catch{await route.abort()}
  })
  await page.goto(origin);await page.waitForTimeout(600)
  await page.evaluate(()=>document.addEventListener('click',e=>{if(e.target.closest('a[target="_blank"],.hero-actions a.primary-button'))e.preventDefault()}))
  assert.equal((await events(page)).filter(x=>x.event==='meta_page_view').length,1,profile+' single PageView')
  const click=async selector=>{
   const link=page.locator(selector).first()
   await link.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
   await page.waitForTimeout(100)
   await link.click({timeout:6000})
  }
  await click('.hero-actions a.primary-button')
  const heroEvents=(await events(page)).filter(e=>e.event==='portfolio_interaction')
  assert.equal(heroEvents.length,1,profile+' hero CTA generates exactly one event')
  assert.equal(heroEvents[0].section_id,'inicio')
  assert.equal(heroEvents[0].portfolio_action,'open_case')
  assert.equal(heroEvents[0].portfolio_item,'case_itaipu')
  await click('.impulse-nav-contact')
  await page.locator('#inicio h1').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
  await page.waitForTimeout(2300)
  assert.equal((await events(page)).filter(e=>e.event==='section_view'&&e.section_id==='inicio').length,1,profile+' hero viewed for two seconds')
  await click('.ip-goals [data-filter-id="google"]');await page.waitForTimeout(100)
  await click('.ip-goals [data-filter-id="all"]');await page.waitForTimeout(100)
  await click('.ip-goals [data-filter-id="all"]');await page.waitForTimeout(100)
  assert.equal((await events(page)).filter(e=>e.event==='plan_filter').length,2,profile+' changed filters only')
  await page.locator('.ip-plan[data-plan-id="site"] .ip-value').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
  await page.waitForTimeout(2300)
  assert.equal((await events(page)).filter(e=>e.event==='plan_view'&&e.plan_id==='site').length,1,profile+' plan name and price viewed')
  for(const plan of ['site','google','social','360','complete']){
   await click('.ip-plan[data-plan-id="'+plan+'"] a')
  }
  for(const selector of ['.ip-month-action .ip-contact','.ip-installment-intro a','.fq-help','.end-nav a[href^="https://wa.me/"]','.end-contact-link'])await click(selector)
  await click('[id^="faq-question-"]');await page.waitForTimeout(100)
  assert.equal((await events(page)).filter(e=>e.event==='faq_open').length,1)
  await page.locator('#portfolio-instagram').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
  await page.waitForTimeout(2500)
  const before=(await events(page)).filter(e=>e.event==='portfolio_interaction').length
  await page.waitForTimeout(1500)
  assert.equal((await events(page)).filter(e=>e.event==='portfolio_interaction').length,before,'automatic media not interaction')
  await click('#portfolio-instagram .pf-video-device')
  assert.equal((await events(page)).filter(e=>e.event==='portfolio_interaction').length,before+1)
  if(profile!=='desktop'){
   await page.locator('#servicos').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}))
   await page.waitForTimeout(900)
   const bar=page.locator('.neighborhood-bar')
   assert.equal(await bar.getAttribute('data-visible'),'true',profile+' bar shown')
   await page.locator('.neighborhood-cta').click()
   await page.locator('.neighborhood-close').click()
   assert.equal((await events(page)).filter(e=>e.event==='conversion_bar_view').length,1)
   assert.equal((await events(page)).filter(e=>e.event==='conversion_bar_dismiss').length,1)
  }
  const all=await events(page),whatsapp=all.filter(e=>e.event==='whatsapp_click')
  assert.equal(whatsapp.length,profile==='desktop'?11:12,profile+' all CTA clicks')
  assert(!whatsapp.some(e=>e.cta_id==='other_whatsapp'))
  assert.equal(new Set(whatsapp.map(e=>e.cta_id)).size,whatsapp.length)
  assert.equal(new Set(whatsapp.map(e=>e.event_id)).size,whatsapp.length)
  const contacts=server.filter(e=>e.event_name==='Contact')
  assert.equal(contacts.length,whatsapp.length)
  assert(contacts.every(s=>whatsapp.some(e=>e.event_id===s.event_id&&e.cta_id===s.cta_id)))
  assert.equal(new Set(all.filter(e=>e.event==='scroll_depth').map(e=>e.scroll_percent)).size,all.filter(e=>e.event==='scroll_depth').length)
  assert(!JSON.stringify(all).includes('5547991509369'))
  assert(!JSON.stringify(all).includes('?text='))
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({profile,whatsapp:whatsapp.length,serverContacts:contacts.length,events:[...new Set(all.map(e=>e.event))],errors}))
  await context.close()
 }
}finally{await browser.close()}
