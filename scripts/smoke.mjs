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
      if (url.hostname !== 'preview.test') return route.abort()
      const relative = decodeURIComponent(url.pathname.replace(/^\/projeto\//, ''))
      const path = resolve(root, relative || 'index.html')
      if (!path.startsWith(root + sep)) return route.abort()
      try { await route.fulfill({ path }) } catch { missing.push(relative); await route.abort() }
    })
    await page.goto('https://preview.test/projeto/')
    await page.locator('.hero-art img').evaluate(img => img.decode())
    const anchors = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.hash).filter(hash => !document.getElementById(hash.slice(1))))
    assert.deepEqual(anchors, [], name + ': âncoras inválidas')
    const desktopPortfolio = page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Portfólio' })
    if (await desktopPortfolio.isVisible()) await desktopPortfolio.click()
    else await page.getByRole('navigation', { name: 'Navegação do rodapé' }).getByRole('link', { name: 'Portfólio' }).click()
    assert.match(await page.locator('.impulse-nav-contact').getAttribute('href'), /^https:\/\/wa\.me\/5547991509369\?text=/)
    assert.equal(await page.locator('.nav-menu-toggle, .hero-motion-toggle').count(), 0)
    assert.equal(new URL(page.url()).hash, '#portfolio')
    for (const [chapter, total] of [['google', 4], ['instagram', 2], ['anuncios', 6]]) {
      const panel = page.locator('#portfolio-' + chapter)
      await panel.scrollIntoViewIfNeeded()
      for (const img of await panel.locator('.pf-gallery img').all()) {
        await img.scrollIntoViewIfNeeded()
        await img.evaluate(img => img.decode())
      }
      await panel.locator('.pf-main-image').click()
      const dialog = page.getByRole('dialog')
      await dialog.getByText(`1 / ${total}`, { exact: true }).waitFor()
      await dialog.getByRole('button', { name: 'Próxima foto' }).click()
      await dialog.getByText(`2 / ${total}`, { exact: true }).waitFor()
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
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
