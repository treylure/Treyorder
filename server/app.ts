import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Hono, type Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { getCookie, setCookie } from 'hono/cookie'
import { compress } from 'hono/compress'
import { secureHeaders } from 'hono/secure-headers'
import { serveStatic } from '@hono/node-server/serve-static'
import { all, DATA_DIR, get, run, type Row } from './db.ts'
import * as c from './core.ts'
import * as places from './places.ts'
import * as videos from './videos.ts'
import * as law from './legal.ts'
import * as agents from './agents.ts'
import * as studio from './studio.ts'
import { siteOf } from './site.ts'
import { announceOrder, endLive } from './live.ts'
import { Fail } from './core.ts'

type Env = { Variables: { sid: string; user: Row | null } }
const PROD = process.env.NODE_ENV === 'production'
const MONTH = 30 * 864e5
export const app = new Hono<Env>()

/* ---------- giới hạn tần suất, giữ trong bộ nhớ ---------- */
const hits = new Map<string, number[]>()
function limit(key: string, max: number, ms: number) {
  const now = Date.now(), l = (hits.get(key) ?? []).filter((t) => t > now - ms)
  if (l.length >= max) throw new Fail('Bạn thao tác hơi nhanh, chờ một chút rồi thử lại', 429)
  hits.set(key, [...l, now])
}
const sweep = setInterval(() => { for (const [k, l] of hits) if ((l.at(-1) ?? 0) < Date.now() - 36e5) hits.delete(k); agents.cleanActions() }, 36e5)
sweep.unref?.()

const findUser = (sid: string) =>
  get('SELECT u.id,u.name,u.phone,u.address FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.created_at>?', sid, Date.now() - MONTH) ?? null
// Mọi cửa hàng dưới tên miền gốc dùng chung phiên đăng nhập. Cookie chung mang tên khác để không lẫn với cookie của riêng một tên miền
const jar = (host?: string) => (studio.under(host) ? { name: 'tsid', domain: studio.ROOT } : { name: 'sid' })
export const userFromCookie = (cookie: string) => { const m = cookie.match(/(?:^|;\s*)tsid=([a-f0-9]{48})/) ?? cookie.match(/(?:^|;\s*)sid=([a-f0-9]{48})/); return m ? findUser(m[1]) : null }
function newSession(ctx: Context, userId: number | null, old?: string) {
  const sid = randomBytes(24).toString('hex')
  run('INSERT INTO sessions (id,user_id,created_at) VALUES (?,?,?)', sid, userId, Date.now())
  if (old) { run('UPDATE cart SET sid=? WHERE sid=?', sid, old); run('DELETE FROM sessions WHERE id=?', old) }
  ctx.header('Set-Cookie', undefined) // chỉ gửi đúng một cookie phiên
  const { name, ...where } = jar(ctx.req.header('host'))
  setCookie(ctx, name, sid, { ...where, httpOnly: true, sameSite: 'Lax', path: '/', maxAge: MONTH / 1000, secure: PROD && process.env.INSECURE_COOKIE !== '1' })
  return sid
}

app.use(secureHeaders({ xFrameOptions: 'DENY', referrerPolicy: 'same-origin' }))
app.onError((e, ctx) => {
  if (e instanceof Fail) return ctx.json({ error: e.message }, e.status)
  console.error(e)
  return ctx.json({ error: 'Máy chủ gặp lỗi, bạn thử lại sau nhé' }, 500)
})
const api = new Hono<Env>()
api.use(async (ctx, next) => {
  // Lệnh ghi phải là JSON hoặc ảnh, kiểu mà form từ trang khác không gửi được
  if (ctx.req.method !== 'GET' && !/^(application\/json|image\/)/.test(ctx.req.header('content-type') ?? '')) throw new Fail('Yêu cầu không hợp lệ')
  let sid = getCookie(ctx, jar(ctx.req.header('host')).name) ?? ''
  if (!get('SELECT 1 FROM sessions WHERE id=? AND created_at>?', sid, Date.now() - MONTH)) sid = newSession(ctx, null)
  ctx.set('sid', sid); ctx.set('user', findUser(sid))
  await next()
})
api.use(bodyLimit({ maxSize: 4 * 1024 * 1024, onError: () => { throw new Fail('Tệp quá lớn, tối đa 3MB') } }))

type C = Context<Env>
const json = async (ctx: C): Promise<Row> => { const b = await ctx.req.json().catch(() => null); if (!b || typeof b !== 'object') throw new Fail('Yêu cầu không hợp lệ'); return b }
const need = (ctx: C) => { const u = ctx.get('user'); if (!u) throw new Fail('Bạn cần đăng nhập', 401); return u }
const myShop = (ctx: C) => { const s = c.shopOf(need(ctx).id); if (!s) throw new Fail('Bạn chưa mở shop', 403); return s }
const idOf = (ctx: C) => c.int(ctx.req.param('id'), 'Mã', 1, 1e12)
const ok = { ok: true }

/* ---------- chung ---------- */
const cartCount = (sid: string, shop?: number) => get('SELECT COALESCE(SUM(c.qty),0) AS n FROM cart c JOIN variants v ON v.id=c.variant_id JOIN products p ON p.id=v.product_id WHERE c.sid=? AND (? IS NULL OR p.shop_id=?)', sid, shop ?? null, shop ?? null)!.n
const ICE = (() => { try { return JSON.parse(process.env.ICE_SERVERS || '[]') } catch { console.error('ICE_SERVERS không phải JSON hợp lệ'); return [] } })()
api.get('/me', (ctx) => {
  const user = ctx.get('user'), shop = c.shopOf(user?.id ?? null) ?? null
  // Đang ở tên miền phụ thì trang chỉ là cửa hàng của shop đó
  const host = studio.slugOfHost(ctx.req.header('host')), slug = host ?? ctx.req.query('store'), store = slug ? c.shopBySlug(slug) : undefined
  return ctx.json({ user, shop, root: studio.ROOT, host, cart: cartCount(ctx.get('sid'), store?.id), agents: agents.listAgents(), llm: agents.llm.key ? agents.llm.model : null, ice: ICE, admin: places.isAdmin(user), demo: !!get("SELECT 1 FROM users WHERE phone='0900000001' AND name='Cô Sáu'") })
})
api.post('/register', async (ctx) => { limit('reg:' + ctx.get('sid'), 10, 36e5); newSession(ctx, c.register(await json(ctx)), ctx.get('sid')); return ctx.json(ok) })
api.post('/login', async (ctx) => { const b = await json(ctx); limit('login:' + String(b.phone).slice(0, 20), 8, 10 * 6e4); newSession(ctx, c.login(b), ctx.get('sid')); return ctx.json(ok) })
api.post('/logout', (ctx) => { run('DELETE FROM sessions WHERE id=?', ctx.get('sid')); newSession(ctx, null); return ctx.json(ok) })

/* ---------- khách mua ---------- */
api.get('/home', (ctx) => {
  // Bệ đầu trang: mỗi ngành góp món bán chạy nhất đang mua được, lưới bên dưới không lặp lại các món đó
  const sold = c.search({ sort: 'sold' }), ready = sold.filter((p) => p.stock > 0 && p.shop_open)
  const by = ['food', 'fashion', 'grocery', 'craft'].map((k) => ready.filter((p) => p.shop_kind === k))
  const stage = [0, 1].flatMap((n) => by.map((l) => l[n])).filter(Boolean).slice(0, 6), up = new Set(stage.map((p) => p.id))
  return ctx.json({ shops: c.shops().map((s) => ({ ...s, goods: c.productsOfShop(s.id).slice(0, 3) })), stage, products: sold.filter((p) => !up.has(p.id)).slice(0, 12), vouchers: c.vouchers(), lives: c.lives() })
})
api.get('/search', (ctx) => ctx.json(c.search({ q: ctx.req.query('q')?.slice(0, 100), kind: ctx.req.query('kind'), max: Number(ctx.req.query('max')) || undefined, sort: ctx.req.query('sort') })))
api.get('/shops/:slug', (ctx) => {
  const s = c.shopBySlug(ctx.req.param('slug'))
  if (!s || s.closed) throw new Fail('Không tìm thấy shop này', 404)
  return ctx.json({ shop: s, products: c.productsOfShop(s.id), vouchers: c.vouchers(s.id).filter((v) => v.shop_id), lives: c.lives().filter((l) => l.shop_id === s.id), reviews: studio.publicReviews(s.id) })
})
api.get('/slug', (ctx) => { limit('ten:' + ctx.get('sid'), 120, 6e4); return ctx.json(studio.checkSlug((ctx.req.query('ten') ?? '').slice(0, 80), c.shopOf(ctx.get('user')?.id ?? null)?.id)) })
api.get('/products/:id', (ctx) => { const p = c.product(idOf(ctx)); return ctx.json({ product: p, shop: c.shopBySlug(p.shop_slug), reviews: c.reviewsOfProduct(p.id), vouchers: c.vouchers(p.shop_id) }) })
api.get('/vouchers', (ctx) => ctx.json(c.vouchers()))
api.post('/quote', async (ctx) => { const b = await json(ctx); return ctx.json(c.quote(ctx.get('sid'), ctx.get('user')?.id ?? null, b.vouchers ?? {}, Number(b.shop_id) || undefined)) })
api.post('/cart', async (ctx) => { c.addToCart(ctx.get('sid'), await json(ctx)); return ctx.json({ cart: cartCount(ctx.get('sid')) }) })
api.post('/cart/:id', async (ctx) => { c.setCartQty(ctx.get('sid'), idOf(ctx), c.int((await json(ctx)).qty, 'Số lượng', 0, 999)); return ctx.json({ cart: cartCount(ctx.get('sid')) }) })
api.post('/orders', async (ctx) => { const r = c.placeOrder(ctx.get('sid'), need(ctx).id, await json(ctx)); announceOrder(r.ids); return ctx.json(r) })
api.get('/orders', (ctx) => ctx.json(c.ordersOfUser(need(ctx).id)))
api.post('/orders/:id', async (ctx) => { c.moveOrder(idOf(ctx), String((await json(ctx)).status), { userId: need(ctx).id }); return ctx.json(ok) })
api.post('/reviews', async (ctx) => { c.review(need(ctx).id, await json(ctx)); return ctx.json(ok) })

api.get('/videos', async (ctx) => ctx.json(await videos.list(ctx.req.query('topic') ?? '', ctx.get('user'))))
api.post('/videos', async (ctx) => { const u = need(ctx); limit('video:' + u.id, 20, 36e5); return ctx.json(await videos.add(u, await json(ctx))) })
api.delete('/videos/:id', (ctx) => { videos.drop(need(ctx).id, idOf(ctx)); return ctx.json(ok) })
api.get('/admin/videos', (ctx) => { admin(ctx); return ctx.json(videos.pending()) })
api.post('/admin/videos/:id', async (ctx) => { admin(ctx); videos.decide(idOf(ctx), (await json(ctx)).ok === true); return ctx.json(ok) })

/* ---------- pháp lý ---------- */
api.get('/legal', (ctx) => ctx.json({ ...law.operator(), llm: agents.llm.key ? agents.llm.model : '' }))
api.put('/account', async (ctx) => { law.updateMe(need(ctx).id, await json(ctx)); return ctx.json(ok) })
api.get('/account/data', (ctx) => ctx.json(law.exportMe(need(ctx).id)))
api.post('/account/delete', async (ctx) => { const u = need(ctx); limit('xoa:' + u.id, 8, 10 * 6e4); law.deleteMe(u.id, (await json(ctx)).password); newSession(ctx, null); return ctx.json(ok) })
api.get('/reports', (ctx) => ctx.json(law.myReports(need(ctx).id)))
api.get('/reports/:code', (ctx) => { limit('tra-ma:' + ctx.get('sid'), 20, 10 * 6e4); return ctx.json(law.reportByCode(ctx.req.param('code'))) })
api.post('/reports', async (ctx) => { const u = ctx.get('user'); limit('phan-anh:' + (u?.id ?? ctx.get('sid')), 10, 36e5); if (!u) limit('phan-anh:khach', 200, 36e5); return ctx.json(law.report(u, await json(ctx))) })

/* ---------- bản đồ ---------- */
const areaIn = (ctx: C) => places.areaOf(ctx.req.param('area'))
api.get('/places/:area', (ctx) => ctx.json(places.overlay(areaIn(ctx))))
api.get('/places/:area/:id', async (ctx) => ctx.json(await places.place(areaIn(ctx), ctx.req.param('id'), ctx.get('user')?.id ?? null)))
api.post('/places/:area/:id/review', async (ctx) => { const u = need(ctx); limit('danh-gia:' + u.id, 20, 36e5); await places.reviewPlace(areaIn(ctx), ctx.req.param('id'), u.id, await json(ctx)); return ctx.json(ok) })
api.post('/places/:area/:id/claim', async (ctx) => { const s = myShop(ctx); limit('nhan-quan:' + s.id, 10, 864e5); return ctx.json(await places.claim(areaIn(ctx), ctx.req.param('id'), s)) })
api.get('/shop/place', (ctx) => ctx.json(places.claimOf(myShop(ctx).id)))
api.put('/shop/place', async (ctx) => { places.pin(myShop(ctx), await json(ctx)); return ctx.json(ok) })
const admin = (ctx: C) => { if (!places.isAdmin(need(ctx))) throw new Fail('Chỉ quản trị sàn mới vào được', 403) }
api.get('/admin/claims', (ctx) => { admin(ctx); return ctx.json(places.claims()) })
api.post('/admin/claims/:id', async (ctx) => { admin(ctx); places.decide(idOf(ctx), (await json(ctx)).ok === true); return ctx.json(ok) })

api.get('/admin/goods', (ctx) => { admin(ctx); return ctx.json(law.pendingGoods()) })
api.post('/admin/goods/:id', async (ctx) => { admin(ctx); law.decideGood(idOf(ctx), (await json(ctx)).ok === true); return ctx.json(ok) })
api.get('/admin/reports', (ctx) => { admin(ctx); return ctx.json(law.reports()) })
api.post('/admin/reports/:id', async (ctx) => { admin(ctx); law.settle(idOf(ctx), await json(ctx)); return ctx.json(ok) })

/* ---------- livestream ---------- */
api.get('/lives', (ctx) => ctx.json(c.lives()))
api.get('/lives/:id', (ctx) => { const { owner_id, ...l } = c.live(idOf(ctx)); return ctx.json({ live: l, mine: owner_id === ctx.get('user')?.id, products: c.productsOfShop(l.shop_id), vouchers: c.vouchers(l.shop_id).filter((v) => v.shop_id) }) })

/* ---------- chủ shop ---------- */
api.post('/shop', async (ctx) => ctx.json(c.openShop(need(ctx).id, await json(ctx))))
api.put('/shop', async (ctx) => { c.updateShop(myShop(ctx).id, await json(ctx)); return ctx.json(ok) })
api.put('/shop/site', async (ctx) => ctx.json(studio.saveSite(myShop(ctx), await json(ctx))))
api.put('/shop/address', async (ctx) => { const s = myShop(ctx); limit('doi-ten:' + s.id, 10, 36e5); return ctx.json(studio.moveTo(s.id, (await json(ctx)).slug)) })
api.get('/shop/checks', (ctx) => ctx.json(studio.checks(myShop(ctx))))
api.get('/shop/stats', (ctx) => ctx.json(c.stats(myShop(ctx).id, 7)))
api.get('/shop/data', (ctx) => ctx.json(law.exportShop(myShop(ctx).id)))
api.get('/shop/orders', (ctx) => ctx.json(c.ordersOfShop(myShop(ctx).id)))
api.post('/shop/orders/:id', async (ctx) => { c.moveOrder(idOf(ctx), String((await json(ctx)).status), { shopId: myShop(ctx).id }); return ctx.json(ok) })
api.get('/shop/products', (ctx) => ctx.json(c.productsOfShop(myShop(ctx).id, true)))
api.post('/shop/products', async (ctx) => ctx.json({ id: c.saveProduct(myShop(ctx).id, await json(ctx)) }))
api.put('/shop/products/:id', async (ctx) => ctx.json({ id: c.saveProduct(myShop(ctx).id, await json(ctx), idOf(ctx)) }))
api.get('/shop/vouchers', (ctx) => ctx.json(c.shopVouchers(myShop(ctx).id)))
api.post('/shop/vouchers', async (ctx) => ctx.json({ id: c.createVoucher(myShop(ctx).id, await json(ctx)) }))
api.post('/shop/vouchers/:id/stop', (ctx) => { if (!run('UPDATE vouchers SET active=0 WHERE id=? AND shop_id=?', idOf(ctx), myShop(ctx).id).changes) throw new Fail('Không tìm thấy voucher', 404); return ctx.json(ok) })
api.get('/shop/reviews', (ctx) => ctx.json(c.reviewsOfShop(myShop(ctx).id)))
api.post('/shop/reviews/:id', async (ctx) => { c.replyReview(myShop(ctx).id, idOf(ctx), (await json(ctx)).reply); return ctx.json(ok) })
api.get('/shop/lives', (ctx) => ctx.json(all('SELECT l.*, (SELECT COUNT(*) FROM orders o WHERE o.live_id=l.id) AS orders FROM lives l WHERE shop_id=? ORDER BY id DESC LIMIT 50', myShop(ctx).id)))
api.post('/shop/lives', async (ctx) => ctx.json({ id: c.createLive(myShop(ctx).id, await json(ctx)) }))
api.post('/shop/lives/:id/end', (ctx) => { if (c.live(idOf(ctx)).shop_id !== myShop(ctx).id) throw new Fail('Không tìm thấy phiên live', 404); endLive(idOf(ctx)); return ctx.json(ok) })
api.post('/upload', async (ctx) => {
  limit('up:' + need(ctx).id, 60, 36e5)
  const b = Buffer.from(await ctx.req.arrayBuffer())
  if (b.length > 3 * 1024 * 1024) throw new Fail('Ảnh quá lớn, tối đa 3MB')
  const ext = b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? 'png' : b.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'jpg' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'webp' : ''
  if (!ext) throw new Fail('Chỉ nhận ảnh JPG, PNG hoặc WebP')
  const file = `${randomBytes(16).toString('hex')}.${ext}`
  await writeFile(join(DATA_DIR, 'uploads', file), b)
  return ctx.json({ url: '/uploads/' + file })
})

/* ---------- agent ---------- */
api.post('/agent/confirm/:id', (ctx) => { const u = need(ctx), r = agents.confirm(ctx.req.param('id'), u, c.shopOf(u.id)); if (r.orders) announceOrder(r.orders); return ctx.json(r) })
api.post('/agent/:id', async (ctx) => {
  const u = ctx.get('user')
  limit('agent:' + (u?.id ?? ctx.get('sid')), 30, 5 * 6e4)
  // Khách vãng lai đổi cookie là né được giới hạn trên, nên có thêm trần chung cho họ
  if (!u) limit('agent:anon', 300, 5 * 6e4)
  const b = await json(ctx)
  return ctx.json(await agents.chat(ctx.req.param('id'), b.messages, { sid: ctx.get('sid'), user: u, shop: c.shopOf(u?.id ?? null), only: Number(b.shop_id) || undefined, draft: b.draft && typeof b.draft === 'object' ? b.draft : undefined }))
})
// Page Agent chạy trong trình duyệt và gọi mô hình qua đây, nên khoá API không rời máy chủ
api.post('/llm/chat/completions', async (ctx) => {
  const u = need(ctx)
  if (!agents.llm.key) throw new Fail('Máy chủ chưa cài LLM_API_KEY', 409)
  limit('llm:' + u.id, 120, 10 * 6e4)
  const b = await json(ctx)
  if (!Array.isArray(b.messages) || JSON.stringify(b).length > 400_000) throw new Fail('Yêu cầu không hợp lệ')
  const { messages, tools, tool_choice, parallel_tool_calls } = b
  const r = await fetch(`${agents.llm.base}/chat/completions`, {
    method: 'POST', signal: AbortSignal.timeout(60_000), headers: { 'content-type': 'application/json', authorization: `Bearer ${agents.llm.key}` },
    body: JSON.stringify({ model: agents.llm.model, messages, tools, tool_choice, parallel_tool_calls, max_tokens: 4096 }),
  }).catch(() => { throw new Fail('Không kết nối được tới mô hình AI', 409) })
  return new Response(await r.text(), { status: r.status, headers: { 'content-type': 'application/json' } })
})
api.all('*', () => { throw new Fail('Không có đường dẫn này', 404) })

app.route('/api', api)
app.use('/map/*', compress())
app.use('/uploads/*', serveStatic({ root: DATA_DIR }))
app.use('/assets/*', async (ctx, next) => { await next(); if (ctx.res.ok) ctx.header('Cache-Control', 'public, max-age=31536000, immutable') })
// Trang của cửa hàng trên tên miền phụ: ghi sẵn tên, câu chào, ảnh bìa vào HTML để Zalo, Facebook, Google đọc được khi khách chia sẻ
const esc = (s: string) => s.replace(/[&<>"]/g, (x) => `&#${x.charCodeAt(0)};`)
app.get('*', async (ctx, next) => {
  const host = ctx.req.header('host') ?? '', slug = studio.slugOfHost(host), { pathname, search } = new URL(ctx.req.url)
  if (!slug || /\.\w+$/.test(pathname) || !existsSync('dist/index.html')) return next()
  const s = c.shopBySlug(slug)
  if (s && s.slug !== slug) return ctx.redirect(`//${s.slug}.${host.slice(slug.length + 1)}${pathname}${search}`, 301)
  const html = readFileSync('dist/index.html', 'utf8')
  if (!s || s.closed) return ctx.html(html, 404)
  const site = siteOf(s), at = `${PROD ? 'https' : 'http'}://${host}`, text = site.headline || s.slogan || `Cửa hàng online của ${s.name}`
  const meta: [string, string][] = [['og:type', 'website'], ['og:site_name', s.name], ['og:title', s.name], ['og:description', text], ['og:url', at + pathname], ['og:image', at + (s.cover || `/photos/shop-${s.kind}.webp`)]]
  return ctx.html(html.replace(/<title>.*?<\/title>/s, () => `<title>${esc(s.name)}</title>`).replace(/<meta name="description"[^>]*>/, '').replace('</head>', () => `<meta name="description" content="${esc(text)}">${meta.map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`).join('')}</head>`))
})
app.use('*', serveStatic({ root: './dist' }))
app.get('*', (ctx) => existsSync('dist/index.html') ? ctx.html(readFileSync('dist/index.html', 'utf8')) : ctx.text('Chưa có giao diện. Chạy: npm run build', 503))
