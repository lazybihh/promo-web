// Separate build, so visitors never download admin code.
import { capturesDefine } from './vite.config.js'
export default {
  define: capturesDefine,
  base: '/',
  publicDir: false,
  build: { outDir: 'dist-admin', rollupOptions: { input: 'admin.html' } }
}
