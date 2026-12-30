import {defineConfig} from 'vite'
import {viteSingleFile} from 'vite-plugin-singlefile'
export default defineConfig({base:'./',publicDir:false,plugins:[viteSingleFile()],build:{outDir:'themes-only',target:'es2022',rollupOptions:{input:'themes.html'}}})
