import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const api = 'http://localhost:8787'
const node = fileURLToPath(new URL('./web/src/demo/node.ts', import.meta.url))

const NODE = /^(node:(crypto|fs|fs\/promises|path|sqlite)|ws|hono\/cookie|@hono\/node-server\/serve-static|page-agent|@page-agent\/page-controller)$/

// `vite build --mode demo` tạo bản xem trên web: không cần máy chủ, mã trong server/ chạy ngay trong trình duyệt
export default defineConfig(({ mode }) => {
  const demo = mode === 'demo'
  return {
    root: 'web',
    base: demo ? './' : '/',
    plugins: [react(), {
      name: 'treyorder-demo', enforce: 'pre' as const,
      resolveId(id: string, from?: string) {
        if (demo && NODE.test(id) && from && !from.includes('node_modules')) return node
        if (!demo && id === './demo/server.ts') return '\0no-demo'
      },
      load: (id: string) => (id === '\0no-demo' ? 'export {}' : undefined),
    }],
    define: { __DEMO__: JSON.stringify(demo), ...(demo && { 'process.env': '({ADMIN_PHONES:"0900000009",OFFLINE:"1",ROOT_DOMAIN:"treyorder.vn"})' }) },
    build: { outDir: demo ? '../dist-demo' : '../dist', emptyOutDir: true, chunkSizeWarningLimit: 1600 },
    server: { port: 5173, proxy: { '/api': { target: api, changeOrigin: false }, '/uploads': { target: api, changeOrigin: false }, '/ws': { target: api, ws: true } } },
  }
})
