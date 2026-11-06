import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

const folder = resolve(process.argv[2] ?? 'site-producao')
const name = process.argv[3] ?? 'production'
const cli = process.env.LIGHTHOUSE_CLI ?? '.review/audit-tools/node_modules/lighthouse/cli/index.js'
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.txt': 'text/plain' }
const compressed = new Map()
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const file = resolve(folder, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname))
    if (!file.startsWith(folder + sep)) throw new Error('Invalid path')
    const bytes = await readFile(file)
    const type = extname(file)
    const gzip = ['.html', '.js', '.css', '.svg', '.txt'].includes(type) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')
    if (gzip && !compressed.has(file)) compressed.set(file, gzipSync(bytes))
    res.writeHead(200, {
      'Content-Type': types[type] ?? 'application/octet-stream',
      'Vary': 'Accept-Encoding',
      ...(gzip ? { 'Content-Encoding': 'gzip' } : {}),
    })
    res.end(gzip ? compressed.get(file) : bytes)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((done, fail) => server.once('error', fail).listen(0, '127.0.0.1', done))
try {
  await mkdir('.review', { recursive: true })
  for (const profile of ['mobile', 'desktop']) {
    const output = `.review/lighthouse-${name}-${profile}.json`
    const args = [cli, `http://127.0.0.1:${server.address().port}/`, '--quiet', '--output=json', `--output-path=${output}`, '--chrome-flags=--headless=new --no-first-run']
    if (profile === 'desktop') args.push('--preset=desktop')
    await new Promise((done, fail) => {
      const run = spawn(process.execPath, args, { stdio: 'inherit' })
      run.on('error', fail)
      run.on('exit', code => code === 0 ? done() : fail(new Error(`Lighthouse: ${code}`)))
    })
    const report = JSON.parse(await readFile(output, 'utf8'))
    console.log(profile, Object.fromEntries(Object.entries(report.categories).map(([key, value]) => [key, Math.round(value.score * 100)])))
  }
} finally {
  server.close()
}
