import { cp, mkdir, readFile, readdir, rename, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const inputs = (await readdir('src', { recursive: true }))
  .filter(file => /\.(tsx?|css)$/.test(file) && !['SolutionsSection.tsx', 'solutions.css'].includes(file))
const activeSource = (await Promise.all(inputs.map(file => readFile(join('src', file), 'utf8')))).join('\n')
const html = await readFile('dist/index.html', 'utf8')
const caseHtml = await readFile('dist/case-itaipu/index.html', 'utf8')
const runtimeText = activeSource + html + caseHtml
const omitted = []
const copied = []
const staging = `site-producao.tmp-${process.pid}`

async function copyOutput(dir = '') {
  for (const item of await readdir(join('dist', dir), { withFileTypes: true })) {
    const file = join(dir, item.name)
    if (item.isDirectory()) {
      await copyOutput(file)
      continue
    }
    const original = await stat(join('public', file)).then(() => true, error => {
      if (error.code === 'ENOENT') return false
      throw error
    })
    if (original && !['_headers', 'inter-latin.woff2', 'panchang-FFL.txt'].includes(item.name) && !runtimeText.includes(item.name) && !runtimeText.includes(encodeURIComponent(item.name))) {
      omitted.push(file)
      continue
    }
    await mkdir(join(staging, dir), { recursive: true })
    await cp(join('dist', file), join(staging, file))
    copied.push(file)
  }
}

if (!html.includes('application/ld+json')) throw new Error('Execute o build completo antes de montar a produção.')
await copyOutput()
await writeFile(join(staging, '.nojekyll'), '')
await mkdir('.review', { recursive: true })
await writeFile('.review/production-inventory.json', JSON.stringify({ copied: [...copied, '.nojekyll'], omitted }, null, 2))
try {
  await rename('site-producao', join('.review', `site-producao-anterior-${Date.now()}`))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}
await rename(staging, 'site-producao')
console.log(`site-producao: ${copied.length + 1} arquivos; ${omitted.length} recursos de public preservados no projeto e excluídos da entrega.`)
