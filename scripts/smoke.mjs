import assert from 'node:assert/strict'
import { access, readFile, writeFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const { chromium, devices } = await import(pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE ?? '.review/browser-tools/node_modules/playwright-core/index.mjs')).href)
const root = resolve(process.argv[2] ?? 'site-producao')
const html = await readFile(resolve(root, 'index.html'), 'utf8')
assert.match(html, /<h1[\s>]/)
assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1)
assert.match(html, /application\/ld\+json/)
const axe = resolve('.review/audit-tools/node_modules/axe-core/axe.min.js')
const hasAxe = await access(axe).then(() => true, () => false)
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const results = []
try {
  const profiles = [
    ['desktop', { viewport: { width: 1440, height: 900 } }],
    ['tablet', { viewport: { width: 768, height: 1024 }, hasTouch: true }],
    ['Android emulado', devices['Pixel 7']],
    ['iPhone emulado em Chromium', devices['iPhone 13']],
    ['compacto', { viewport: { width: 320, height: 568 }, hasTouch: true }],
  ]
  for (const [name, profile] of profiles) {
    const page = await browser.newPage({ ...profile, reducedMotion: 'reduce' })
    const errors = []
    const missing = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    await page.route('**/*', async route => {
      const url = new URL(route.request().url())
      if (url.hostname !== 'preview.test') return route.fulfill({ status: 200, body: '' })
      const relative = decodeURIComponent(url.pathname.replace(/^\/projeto\//, ''))
      const path = resolve(root, relative || 'index.html')
      if (!path.startsWith(root + sep)) return route.abort()
      try { await route.fulfill({ path }) } catch { missing.push(relative); await route.abort() }
    })
    await page.goto('https://preview.test/projeto/')
    await page.locator('.hero-art img').evaluate(img => img.decode())
    assert(await page.locator('.impulse-hero').evaluate(hero=>hero.getBoundingClientRect().height>=innerHeight-1),name+': próxima dobra aparece antes da rolagem')
    const anchors = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.hash).filter(hash => !document.getElementById(hash.slice(1))))
    assert.deepEqual(anchors, [], name + ': âncoras inválidas')
    const desktopPortfolio = page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Portfólio' })
    if (await desktopPortfolio.isVisible()) await desktopPortfolio.click()
    else await page.getByRole('navigation', { name: 'Navegação do rodapé' }).getByRole('link', { name: 'Portfólio' }).click()
    assert.match(await page.locator('.impulse-nav-contact').getAttribute('href'), /^https:\/\/wa\.me\/5547991509369\?text=/)
    assert.equal(await page.locator('.nav-menu-toggle, .hero-motion-toggle').count(), 0)
    assert.equal(new URL(page.url()).hash, '#portfolio')
    for (const chapter of ['site', 'google', 'instagram', 'anuncios', 'relatorio']) {
      const panel = page.locator('#portfolio-' + chapter)
      await panel.scrollIntoViewIfNeeded()
      const video=panel.locator('.pf-video-screen video')
      assert.equal(await video.count(),1)
      await video.evaluate(video=>video.load())
      await video.evaluate(video=>new Promise((resolve,reject)=>{
        if(video.readyState>=1)return resolve(true)
        video.addEventListener('loadedmetadata',()=>resolve(true),{once:true})
        video.addEventListener('error',()=>reject(new Error('Vídeo indisponível')),{once:true})
      }))
      assert(await video.evaluate(video=>video.paused&&video.muted&&video.playsInline),name+': movimento reduzido e reprodução inline')
      assert.equal(await panel.locator('.pf-gallery').count(),0)
    }
    const plans = page.locator('#planos .hv-price-card a')
    assert.equal(await plans.count(), 5)
    for (const plan of await plans.all()) assert.match(await plan.getAttribute('href'), /^https:\/\/wa\.me\/5547991509369\?text=/)
    const faq = page.locator('[id^="faq-question-"]').first()
    await faq.click()
    assert.equal(await faq.getAttribute('aria-expanded'), 'true')
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(missing, [], name + ': arquivos ausentes')
    assert.deepEqual(errors, [], name + ': erros de navegador')
    let accessibility = null
    if (hasAxe) {
      await page.addScriptTag({ path: axe })
      accessibility = await page.evaluate(async () => (await window.axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })).violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) })))
    }
    results.push({ profile: name, accessibility })
    console.log(name, 'OK', accessibility?.map(v => v.id).join(', ') ?? 'sem axe')
    await page.close()
  }
  await writeFile('.review/smoke-results.json', JSON.stringify(results, null, 2))
} finally {
  await browser.close()
}
