// Separate build, so visitors never download admin code.
// It goes into the same dist folder as admin.html so one static host serves both.
import { capturesDefine } from './vite.config.js'
export default {
  define: capturesDefine,
  base: '/',
  publicDir: false,
  build: { outDir: 'dist', emptyOutDir: false, rollupOptions: { input: 'admin.html' } }
}
