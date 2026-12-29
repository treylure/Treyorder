import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
mkdirSync(`${process.env.DATA_DIR ?? './data'}/uploads`, { recursive: true })
const { app } = await import('./app.ts'), { UPLOADS } = await import('./files.ts'), { ROOT, shopBySlug, slugOfHost } = await import('./shop.ts'), { get } = await import('./db.ts')

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
app.use(async (c, next) => { await next(); c.header('X-Content-Type-Options', 'nosniff'); c.header('Referrer-Policy', 'strict-origin-when-cross-origin'); c.header('X-Frame-Options', 'SAMEORIGIN') })
app.use('/uploads/*', serveStatic({ root: UPLOADS, rewriteRequestPath: (p) => p.replace('/uploads', ''), onFound: (_, c) => c.header('Cache-Control', 'public, max-age=31536000, immutable') }))
app.get('/uploads/*', (c) => c.text('Không có ảnh này', 404))
app.use('/assets/*', serveStatic({ root: 'dist', onFound: (_, c) => c.header('Cache-Control', 'public, max-age=31536000, immutable') }))
app.use('/anh/*', serveStatic({ root: 'dist', onFound: (_, c) => c.header('Cache-Control', 'public, max-age=604800') }))
app.use('/icon.svg', serveStatic({ path: 'dist/icon.svg' }))
const page = existsSync('dist/index.html') ? readFileSync('dist/index.html', 'utf8') : '<!doctype html><p>Chạy npm run build trước.'
app.get('*', (c) => {
  const url = new URL(c.req.url), host = slugOfHost(c.req.header('host')), slug = host ?? url.pathname.match(/^\/s\/([^/]+)/)?.[1], path = host ? url.pathname : url.pathname.replace(/^\/s\/[^/]+/, '')
  if (!slug) return c.html(page)
  const s = shopBySlug(slug); if (!s) return c.html(page, 404)
  if (host && s.slug !== host) return c.redirect(((process.env.TRUST_PROXY && c.req.header('x-forwarded-proto')) || url.protocol.slice(0, -1)) + '://' + c.req.header('host')!.replace(host, s.slug) + url.pathname + url.search, 301)
  // Thẻ tiêu đề và ảnh để Google, Zalo, Facebook hiện đúng tên shop và món
  const h = path.match(/^\/sp\/([^/]+)/)?.[1], p = h ? get("SELECT title,body,images FROM products WHERE shop_id=? AND handle=? AND status='active'", s.id, decodeURIComponent(h)) : undefined
  const title = p ? `${p.title} | ${s.name}` : s.name, about = (p?.body || `Mua hàng trực tiếp tại ${s.name}`).replace(/\s+/g, ' ').slice(0, 160), pic = p ? JSON.parse(p.images)[0] : s.logo
  const base = ((process.env.TRUST_PROXY && c.req.header('x-forwarded-proto')) || url.protocol.slice(0, -1)) + '://' + c.req.header('host')
  return c.html(page.replace(/<meta name="claude:search"[^>]*>/, '').replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(about)}">${pic ? `<meta property="og:image" content="${esc(base + pic)}">` : ''}`).replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(about)}">`))
})
const port = Number(process.env.PORT ?? 8787)
serve({ fetch: app.fetch, port }, () => console.log(`Treyorder: http://localhost:${port}` + (ROOT ? `, web của shop: http://<tên shop>.${ROOT}:${port}` : ', web của shop: /s/<tên shop>')))
