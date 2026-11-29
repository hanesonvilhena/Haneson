import { readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

const out = process.argv[2] ?? 'dist'
if (!['dist', 'site-producao'].includes(out)) throw new Error('Diretório de saída inválido.')
const configured = process.env.SITE_URL
const publicUrl = configured ? new URL(configured) : null
if (publicUrl && (publicUrl.protocol !== 'https:' || publicUrl.search || publicUrl.hash || publicUrl.username || publicUrl.password)) {
  throw new Error('SITE_URL deve ser a URL HTTPS pública, sem credenciais, consulta ou fragmento.')
}
if (publicUrl && !publicUrl.pathname.endsWith('/')) publicUrl.pathname += '/'
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

const vite = await createServer({ appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null } })
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx')
  const { siteConfig } = await vite.ssrLoadModule('/src/siteConfig.ts')
  const markup = renderToString(createElement(App)).replace(/(\b(?:src|href|poster|srcSet|imageSrcSet)=")\/(?=(?:assets|portfolio)\/)/g, '$1./')
    .replace(/, \/(?=(?:assets|portfolio)\/)/g, ', ./')
  const template = await readFile(`${out}/index.html`, 'utf8')
  if (!template.includes('<div id="root"></div>')) throw new Error('Marcador HTML de renderização não encontrado.')

  const provider = { '@type': 'Organization', name: 'Impulse IA Digital' }
  if (publicUrl) provider.url = publicUrl.href
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Presença digital para lavanderias self-service',
    serviceType: ['Criação de sites', 'SEO local', 'Gestão de redes sociais', 'Gestão de tráfego pago'],
    provider,
    audience: { '@type': 'BusinessAudience', audienceType: 'Proprietários de lavanderias self-service' },
    availableChannel: { '@type': 'ServiceChannel', serviceUrl: `https://wa.me/${siteConfig.whatsapp}` },
  }
  const social = publicUrl ? `
    <link rel="canonical" href="${escape(publicUrl.href)}">
    <meta property="og:url" content="${escape(publicUrl.href)}">
    <meta property="og:image" content="${escape(new URL('assets/hero-desktop-1280.webp', publicUrl).href)}">` : ''
  const structured = `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`
  await writeFile(`${out}/index.html`, template
    .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
    .replace('</head>', () => `${social}\n${structured}\n</head>`))
  const sitemap = publicUrl ? `Sitemap: ${new URL('sitemap.xml', publicUrl).href}\n` : ''
  await writeFile(`${out}/robots.txt`, `User-agent: *\nAllow: /\n${sitemap}`)
  if (publicUrl) await writeFile(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escape(publicUrl.href)}</loc></url></urlset>\n`)
} finally {
  await vite.close()
}
