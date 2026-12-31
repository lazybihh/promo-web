import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Standalone single-file build: all screenshots are embedded for offline preview.
const captures = Object.fromEntries(
  readdirSync('public/previews')
    .filter(f => f.endsWith('.jpg'))
    .map(f => ['previews/' + f, 'data:image/jpeg;base64,' + readFileSync('public/previews/' + f, 'base64')])
)

// Stream the small intro before the embedded module and screenshot data.
const introFirst = {
  name: 'arc-intro-first',
  enforce: 'post',
  generateBundle(_, bundle) {
    const entry = bundle['index.html']
    if (!entry) return
    const html = String(entry.source)
    const start = html.indexOf('<script type="module"')
    const end = html.indexOf('</script>', start) + 9
    if (start < 0 || end < 9 || start > html.indexOf('<body')) return
    const script = html.slice(start, end)
    entry.source = (html.slice(0, start) + html.slice(end)).replace('</body>', () => script + '</body>')
  }
}

export default defineConfig({
  define: { __CAPTURES__: JSON.stringify(captures), __LAB__: 'false', __STANDALONE__: 'true' },
  base: './',
  plugins: [viteSingleFile(), introFirst],
  build: { target: 'es2022', outDir: 'dist-standalone' }
})
