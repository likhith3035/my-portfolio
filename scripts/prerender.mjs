import assert from 'node:assert/strict'
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const outDir = 'node_modules/.cache/portfolio-ssr'
await build({
  configFile: false,
  plugins: [react()],
  publicDir: false,
  build: { ssr: 'src/prerender.jsx', outDir, emptyOutDir: false, minify: false },
})
const { render, previews, galleryImages } = await import('../' + outDir + '/prerender.js')
const { markup, schema } = await render()
if (!markup.includes('id="home"') || markup.includes('<!--$!')) throw Error('Incomplete portfolio render')
const template = await readFile('dist/index.html', 'utf8')
const json = JSON.stringify(schema).replaceAll('<', '\\u003c')
const html = template
  .replace('</head>', () => '<script type="application/ld+json">' + json + '</script></head>')
  .replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>')
// Fail the build if a future redesign drops content or breaks link previews.
const [site, page, person, projects] = schema['@graph']
assert.equal((markup.match(/<h1\b/g) || []).length, 1)
assert.ok(html.includes('rel="canonical" href="' + site.url + '"'))
assert.ok(html.includes('<title>' + page.name.replaceAll('&', '&amp;') + '</title>'))
assert.ok(html.includes('id="projects"'))
for (const { item } of projects.itemListElement) assert.ok(markup.includes(item.name), item.name)
for (const role of person.worksFor) assert.ok(markup.includes(role.worksFor.name), role.roleName)
const imageUrl = new URL(html.match(/property="og:image" content="([^"]+)"/)[1])
const preview = await sharp('dist' + imageUrl.pathname).metadata()
assert.deepEqual([preview.width, preview.height], [1200, 630])
await writeFile('dist/index.html', html)

// Small responsive previews only. The gallery continues to use the original assets.
await mkdir('dist/previews', { recursive: true })
for (const src of previews) {
  for (const width of [400, 800]) {
    await sharp('public' + src).resize({ width }).webp({ quality: 85 })
      .toFile('dist/previews/' + src.split('/').pop() + '-' + width + '.webp')
  }
}
for (const src of galleryImages) {
  await sharp('public' + src).resize({ width: 192, height: 168, fit: 'inside' }).webp({ quality: 79 })
    .toFile('dist/previews/' + src.split('/').pop() + '-thumb.webp')
}
console.log('Prerendered portfolio and optimized', previews.length, 'project images.')
