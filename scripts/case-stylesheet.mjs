import { readFile, writeFile } from 'node:fs/promises'
import { PurgeCSS } from 'purgecss'
import { createHash } from 'node:crypto'

// Retain the existing cascade and its animated states; exclude unrelated page rules.
export async function caseStylesheet({ out, template, markup, manifest, entry }) {
  const files = [...template.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^\"]+)"/g)].map(match => match[1].replace(/^\.\//, ''))
  const collect = chunk => {
    for (const key of chunk.imports ?? []) collect(manifest[key])
    for (const file of chunk.css ?? []) if (!files.includes(file)) files.push(file)
  }
  collect(entry)
  const css = (await Promise.all(files.map(file => readFile(`${out}/${file}`, 'utf8')))).join('\n')
  const result = await new PurgeCSS().purge({
    content: [{ raw: `<html><body>${markup}</body></html>`, extension: 'html' }, 'src/case/**/*.tsx', 'src/EcosystemSection.tsx', 'src/RevealText.tsx'],
    css: [{ raw: css }],
    safelist: { standard: [/^cta-beam/, /^reveal-/, /^section-label/], greedy: [/\bcase-page\b/, /\bci-/, /\bec-/] },
    dynamicAttributes: ['data-ec-visible', 'data-ec-entered', 'data-ambient-visible', 'data-word-spacing-wrap-bug', 'data-pretty-wrap-balances', 'aria-pressed', 'open'],
    fontFace: false, keyframes: false, variables: false,
  })
  const output = result[0].css
  const name = `case-styles-${createHash('sha256').update(output).digest('hex').slice(0,12)}.css`
  await writeFile(`${out}/assets/${name}`, output)
  console.log(`Case CSS: ${Math.round(css.length/1024)} → ${Math.round(output.length/1024)} KiB (before compression)`)
  return name
}
