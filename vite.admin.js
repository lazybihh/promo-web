// Separate build, so visitors never download admin code.
import shared from './vite.config.js'
export default {define:shared.define,base:'/',build:{outDir:'dist-admin',rollupOptions:{input:'admin.html'}}}
