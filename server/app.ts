import { Hono, type Context } from 'hono'
import { get, type Row } from './db.ts'
import { saveFile } from './files.ts'
import * as sell from './sell.ts'
import { ip, readSession, writeSession } from './session.ts'
import * as m from './shop.ts'
import { Fail, limit, sha, token, own } from './util.ts'
import { run } from './db.ts'

type Env = { Variables: { user: Row; shop: Row } }
export const app = new Hono<Env>()
const api = new Hono<Env>()
api.onError((e, c) => { if (e instanceof Fail) return c.json({ error: e.message }, e.status); console.error(e); return c.json({ error: 'Máy chủ gặp lỗi, bạn thử lại sau' }, 500) })
// Chỉ nhận JSON hoặc ảnh: biểu mẫu từ web lạ không gửi được hai loại này
api.use(async (c, next) => { if (!['GET', 'HEAD'].includes(c.req.method) && !/^(application\/json|image\/)/.test(c.req.header('content-type') ?? '')) throw new Fail(400, 'Dữ liệu gửi lên chưa đúng'); await next(); c.header('Cache-Control', 'no-store') })
const body = async (c: Context): Promise<Row> => { if (Number(c.req.header('content-length') ?? 0) > 5e5) throw new Fail(413, 'Nội dung quá dài'); const b = await c.req.json().catch(() => null); if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Fail(400, 'Dữ liệu gửi lên chưa đúng'); return b }
const ok = { ok: true }

/* ---------- tài khoản ---------- */
const start = async (c: Context, u: number) => writeSession(c, await m.newSession(u))
api.get('/me', async (c) => { const u = await m.userOf(readSession(c)), s = u && get('SELECT * FROM shops WHERE user_id=?', u.id); return c.json({ user: u ?? null, shop: s ? m.openShop(s) : null, root: m.ROOT, host: m.slugOfHost(c.req.header('host')) }) })
api.get('/slug', (c) => { limit('slug:' + ip(c), 120, 6e4); return c.json(m.slugCheck(c.req.query('name'))) })
api.post('/register', async (c) => { limit('reg:' + ip(c), 10, 36e5); const b = await body(c); await start(c, await m.register(b)); return c.json(ok) })
api.post('/login', async (c) => { const b = await body(c); limit('in:' + ip(c), 30, 6e5); limit('in:' + String(b.email).toLowerCase().slice(0, 120), 10, 6e5); await start(c, await m.login(b)); return c.json(ok) })
api.post('/logout', async (c) => { run('DELETE FROM sessions WHERE id=?', await sha(readSession(c))); writeSession(c, ''); return c.json(ok) })

/* ---------- web của shop, ai cũng vào được ---------- */
const pub = new Hono<Env>()
pub.use(async (c, next) => { const s = m.shopBySlug(c.req.param('slug') ?? ''); if (!s) throw new Fail(404, 'Chưa có cửa hàng ở địa chỉ này'); c.set('shop', s); await next() })
pub.get('/', (c) => c.json(sell.front(c.get('shop'))))
pub.get('/products', (c) => c.json(sell.shelf(c.get('shop'), c.req.query())))
pub.get('/products/:handle', async (c) => { const s = c.get('shop'); return c.json(sell.item(s, c.req.param('handle'), (await m.userOf(readSession(c)))?.id === s.user_id)) })
pub.get('/pages/:handle', (c) => { const p = get('SELECT title,body FROM pages WHERE shop_id=? AND handle=? AND visible=1', c.get('shop').id, c.req.param('handle')); if (!p) throw new Fail(404, 'Không có trang này'); return c.json(p) })
pub.post('/quote', async (c) => { limit('quote:' + ip(c), 240, 6e4); const { discount_id: _, ...q } = sell.quote(c.get('shop'), await body(c)); return c.json(q) })
pub.post('/orders', async (c) => { limit('order:' + ip(c), 20, 6e5); return c.json({ token: sell.placeOrder(c.get('shop'), await body(c)) }) })
pub.get('/orders/:token', (c) => c.json(sell.track(c.get('shop'), c.req.param('token'))))
pub.post('/visit', (c) => { limit('visit:' + ip(c), 30, 36e5); sell.visit(c.get('shop')); return c.json(ok) })
api.route('/s/:slug', pub)

/* ---------- quản trị ---------- */
const ad = new Hono<Env>()
ad.use(async (c, next) => { const u = await m.userOf(readSession(c)); if (!u) throw new Fail(401, 'Bạn cần đăng nhập'); const s = get('SELECT * FROM shops WHERE user_id=?', u.id); if (!s) throw new Fail(403, 'Tài khoản này chưa có shop'); c.set('user', u); c.set('shop', s); await next() })
const S = (c: Context<Env>) => c.get('shop')
ad.get('/home', (c) => c.json(m.home(S(c))))
ad.get('/stats', (c) => c.json(m.stats(S(c), Number(c.req.query('days')))))
ad.put('/shop', async (c) => { m.saveShop(S(c), await body(c)); return c.json(ok) })
ad.put('/slug', async (c) => { m.setSlug(S(c), (await body(c)).slug); return c.json(ok) })
ad.put('/theme', async (c) => c.json(m.saveTheme(S(c), await body(c))))
ad.put('/menu', async (c) => { m.saveMenu(S(c), await body(c)); return c.json(ok) })
ad.put('/ship', async (c) => { m.saveShip(S(c), await body(c)); return c.json(ok) })
ad.put('/pay', async (c) => { m.savePay(S(c), await body(c)); return c.json(ok) })
ad.put('/password', async (c) => { limit('pw:' + c.get('user').id, 10, 6e5); await m.changePass(c.get('user').id, await body(c), readSession(c)); return c.json(ok) })
ad.delete('/account', async (c) => { limit('pw:' + c.get('user').id, 10, 6e5); await m.removeUser(c.get('user').id, await body(c)); writeSession(c, ''); return c.json(ok) })
const SIG: [string, (b: Uint8Array) => boolean][] = [['jpg', (b) => b[0] === 0xff && b[1] === 0xd8], ['png', (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e], ['gif', (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46], ['webp', (b) => b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45]]
ad.post('/upload', async (c) => {
  limit('up:' + S(c).id, 200, 36e5)
  if (Number(c.req.header('content-length') ?? 0) > 5e6) throw new Fail(413, 'Ảnh nặng quá 5MB')
  const b = new Uint8Array(await c.req.arrayBuffer()); if (b.length > 5e6) throw new Fail(413, 'Ảnh nặng quá 5MB')
  const kind = SIG.find(([, f]) => f(b))?.[0]; if (!kind) throw new Fail(400, 'Chỉ nhận ảnh JPG, PNG, WebP hoặc GIF')
  const name = `${token(12)}.${kind}`; await saveFile(name, b); return c.json({ url: '/uploads/' + name })
})
ad.get('/products', (c) => c.json(m.products(S(c))))
ad.post('/products/bulk', async (c) => { m.bulk(S(c), await body(c)); return c.json(ok) })
ad.get('/products/:id', (c) => c.json(m.product(S(c), c.req.param('id'))))
ad.get('/collections', (c) => c.json(m.collections(S(c))))
ad.get('/collections/:id', (c) => c.json(m.collection(S(c), c.req.param('id'))))
ad.get('/pages', (c) => c.json(m.pages(S(c))))
ad.get('/pages/:id', (c) => c.json(own('pages', S(c), c.req.param('id'))))
ad.get('/discounts', (c) => c.json(m.discounts(S(c))))
ad.get('/discounts/:id', (c) => c.json(own('discounts', S(c), c.req.param('id'))))
const SAVE = { products: m.saveProduct, collections: m.saveCollection, pages: m.savePage, discounts: m.saveDiscount }
for (const k of Object.keys(SAVE) as (keyof typeof SAVE)[]) {
  ad.post('/' + k, async (c) => c.json({ id: SAVE[k](S(c), null, await body(c)) }))
  ad.put(`/${k}/:id`, async (c) => c.json({ id: SAVE[k](S(c), c.req.param('id'), await body(c)) }))
  ad.delete(`/${k}/:id`, (c) => { m.remove(k, S(c), c.req.param('id')); return c.json(ok) })
}
ad.get('/customers', (c) => c.json(m.customers(S(c))))
ad.get('/customers/:id', (c) => c.json(m.customer(S(c), c.req.param('id'))))
ad.put('/customers/:id', async (c) => { m.saveNote(S(c), c.req.param('id'), await body(c)); return c.json(ok) })
ad.get('/orders', (c) => c.json(m.orders(S(c))))
ad.get('/orders/:id', (c) => c.json(m.orderFull(own('orders', S(c), c.req.param('id')))))
ad.post('/orders/:id', async (c) => c.json(m.actOrder(S(c), c.req.param('id'), await body(c))))
api.route('/admin', ad)
api.all('*', (c) => c.json({ error: 'Không có đường dẫn này' }, 404))
app.route('/api', api)
