import { readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

// Screenshots stay as separate files in normal builds so the page HTML stays small.
// Use `npm run build:standalone` for a single self-contained HTML file.
const captures = Object.fromEntries(
  readdirSync('public/previews')
    .filter(f => f.endsWith('.jpg'))
    .map(f => [f, 'previews/' + f])
)
// Keep the key format used by the components: "previews/<name>.jpg".
const captureMap = Object.fromEntries(Object.entries(captures).map(([f, v]) => ['previews/' + f, v]))

export const capturesDefine = { __CAPTURES__: JSON.stringify(captureMap) }

// Serve /admin as admin.html in dev and preview, matching the public URL.
const adminRoute = {
  name: 'arc-admin-route',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/admin' || req.url?.startsWith('/admin?')) req.url = '/admin.html' + (req.url.slice(6) || '')
      next()
    })
  },
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/admin' || req.url?.startsWith('/admin?')) req.url = '/admin.html' + (req.url.slice(6) || '')
      next()
    })
  }
}

export default defineConfig(({ mode }) => ({
  define: {
    ...capturesDefine,
    // Lab tools are only included in development and their own build modes.
    __LAB__: JSON.stringify(['development', 'gallery', 'devices'].includes(mode)),
    __STANDALONE__: JSON.stringify(false)
  },
  base: './',
  plugins: [adminRoute],
  server: { host: 'localhost', port: 5173, strictPort: true },
  build: { target: 'es2022' }
}))
