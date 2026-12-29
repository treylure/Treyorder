import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const api = { target: 'http://localhost:8787', changeOrigin: false }
const at = (f: string) => fileURLToPath(new URL('./web/src/demo/' + f, import.meta.url))
// `vite build --mode demo`: bản xem thử không cần máy chủ. Mã trong server/ chạy ngay trong trình duyệt, ba tệp dưới đây thay phần của Node
const SWAP: Record<string, string> = { 'node:sqlite': at('sqlite.ts'), './files.ts': at('files.ts'), './session.ts': at('session.ts') }

export default defineConfig(({ mode }) => {
  const demo = mode === 'demo'
  return {
    root: 'web', base: demo ? './' : '/',
    plugins: [react(), {
      name: 'demo', enforce: 'pre' as const,
      resolveId(id: string, from?: string) { if (demo && from?.includes('/server/') && SWAP[id]) return SWAP[id]; if (!demo && id === './demo/server.ts') return '\0no-demo' },
      load: (id: string) => (id === '\0no-demo' ? 'export {}' : undefined),
    }],
    define: { __DEMO__: JSON.stringify(demo), ...(demo && { 'process.env': '({ROOT_DOMAIN:"treyorder.vn"})' }) },
    build: { outDir: demo ? '../dist-demo' : '../dist', emptyOutDir: true, chunkSizeWarningLimit: 1600, target: 'es2022' },
    server: { port: 5173, proxy: { '/api': api, '/uploads': api } },
  }
})
