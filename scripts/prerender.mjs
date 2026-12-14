import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'
import { caseStylesheet } from './case-stylesheet.mjs'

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
  const { heroImageSizes, heroImageSources } = await vite.ssrLoadModule('/src/heroMedia.ts')
  const heroPreload = `<link rel="preload" as="image" type="image/avif" imagesrcset="${escape(heroImageSources.avif.replace(/(^|, )\/(?=assets\/)/g, '$1./'))}" imagesizes="${escape(heroImageSizes)}" fetchpriority="high">`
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
    <meta property="og:image" content="${escape(new URL('assets/og-home-impulseia-hero-desktop-1200x630.png', publicUrl).href)}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="Impulse IA Digital: sua lavanderia merece ser encontrada. Site, Google, redes sociais e anúncios conectados.">
    <meta name="twitter:image" content="${escape(new URL('assets/og-home-impulseia-hero-desktop-1200x630.png', publicUrl).href)}">` : ''
  const structured = `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`
  await writeFile(`${out}/index.html`, template
    .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
    .replace('</head>', () => `${heroPreload}\n${social}\n${structured}\n</head>`))

  // Independent case document: its own metadata and prerendered content, one GTM installation.
  const { default: CaseItaipu } = await vite.ssrLoadModule('/src/case/CaseItaipu.tsx')
  const { caseInfo } = await vite.ssrLoadModule('/src/case/caseContent.ts')
  const caseMarkup = renderToString(createElement(CaseItaipu))
  const manifest = JSON.parse(await readFile(`${out}/.vite/manifest.json`, 'utf8'))
  const caseEntry = manifest['src/case/main.tsx']
  if (!caseEntry?.isEntry) throw new Error('Entrada independente do case não encontrada no build.')
  const caseImports = new Set()
  const preloadCase = chunk => {
    for (const key of chunk.imports ?? []) if (!caseImports.has(key)) {
      caseImports.add(key)
      preloadCase(manifest[key])
    }
  }
  preloadCase(caseEntry)
  const caseModulePreloads = [...caseImports].map(key => `<link rel="modulepreload" crossorigin href="../${manifest[key].file}">`).join('\n')
  const caseCss = await caseStylesheet({ out, template, markup: caseMarkup, manifest, entry: caseEntry })
  const caseSchema = { '@context': 'https://schema.org', '@type': 'CreativeWork', name: caseInfo.title, description: caseInfo.description, url: caseInfo.url, creator: { '@type': 'Organization', name: 'Impulse IA Digital', url: 'https://impulseiadigital.com.br/' }, about: { '@type': 'LocalBusiness', name: caseInfo.client, address: { '@type': 'PostalAddress', addressLocality: 'Niterói', addressRegion: 'RJ', addressCountry: 'BR' } } }
  const caseHead = `
    ${caseModulePreloads}
    <link rel="stylesheet" href="../assets/${caseCss}">
    <link rel="preload" href="/assets/Satoshi-Variable.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/assets/clash-display.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="canonical" href="${caseInfo.url}">
    <meta property="og:url" content="${caseInfo.url}">
    <meta property="og:image" content="${caseInfo.url}og-case-itaipu-ecossistema-estudio-1200x630.png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="Ecossistema digital para lavanderias self-service: ferramentas conectadas ao site e à lavanderia. Case Itaipu, RJ, da Impulse IA Digital.">
    <meta name="twitter:title" content="${escape(caseInfo.title)}">
    <meta name="twitter:description" content="${escape(caseInfo.description)}">
    <meta name="twitter:image" content="${caseInfo.url}og-case-itaipu-ecossistema-estudio-1200x630.png">
    <script type="application/ld+json">${JSON.stringify(caseSchema).replaceAll('<', '\\u003c')}</script>`
  await mkdir(`${out}/case-itaipu`, { recursive: true })
  await writeFile(`${out}/case-itaipu/index.html`, template
    .replace(/<link\b[^>]*rel="(?:stylesheet|modulepreload)"[^>]*>/g, '')
    .replace(/<link\b[^>]*as="font"[^>]*>/g, '')
    .replace(/(<script\b[^>]*type="module"[^>]*src=")[^"]+("[^>]*><\/script>)/, `$1../${caseEntry.file}$2`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(caseInfo.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, prefix) => prefix + escape(caseInfo.description))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix) => prefix + escape(caseInfo.title))
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, prefix) => prefix + escape(caseInfo.description))
    .replace(/(src|href)="\.\/assets\//g, '$1="../assets/')
    .replace('<div id="root"></div>', () => `<div id="root">${caseMarkup}</div>`)
    .replace('</head>', () => `${caseHead}\n</head>`))
  const sitemap = publicUrl ? `Sitemap: ${new URL('sitemap.xml', publicUrl).href}\n` : ''
  await writeFile(`${out}/robots.txt`, `User-agent: *\nAllow: /\n${sitemap}`)
  if (publicUrl) await writeFile(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escape(publicUrl.href)}</loc></url><url><loc>${escape(new URL('case-itaipu/', publicUrl).href)}</loc></url></urlset>\n`)
} finally {
  await vite.close()
}
