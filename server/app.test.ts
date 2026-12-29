import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { test } from 'node:test'
process.env.DB_PATH = ':memory:'; process.env.DATA_DIR = mkdtempSync(tmpdir() + '/trey-'); process.env.ROOT_DOMAIN = 'shop.test'; process.env.TRUST_PROXY = '1'
const { app } = await import('./app.ts'), { PRESETS, contrast, newTheme, vars } = await import('./theme.ts')

let n = 0
class Client {
  cookie = ''; ip = `10.0.0.${++n}`; slug = ''
  async call(method: string, path: string, body?: unknown, type = 'application/json') {
    const r = await app.request('/api' + path, { method, headers: { cookie: this.cookie, 'x-forwarded-for': this.ip, ...(method !== 'GET' && { 'content-type': type }) }, body: body === undefined ? undefined : body instanceof Uint8Array ? (body as any) : JSON.stringify(body) })
    const s = r.headers.get('set-cookie'); if (s) this.cookie = s.split(';')[0]
    return { status: r.status, body: (await r.json()) as any }
  }
  get = (p: string) => this.call('GET', p); post = (p: string, b: unknown = {}) => this.call('POST', p, b); put = (p: string, b: unknown = {}) => this.call('PUT', p, b)
}
async function shop(name = 'Tiệm Thử ' + (n + 1)) { const c = new Client(), r = await c.post('/register', { shop: name, email: `chu${n}@vidu.vn`, password: 'matkhau-dai' }); assert.equal(r.status, 200, r.body.error); c.slug = (await c.get('/me')).body.shop.slug; return c }
const ao = (o = {}) => ({ title: 'Áo thun', status: 'active', options: [{ name: 'Size', values: ['M', 'L'] }], variants: [{ opts: ['M'], price: 150000, stock: 5 }, { opts: ['L'], price: 160000, stock: 1 }], ...o })
const goods = async (c: Client, b = ao()) => (await c.get('/admin/products/' + (await c.post('/admin/products', b)).body.id)).body
const ship = { name: 'Lan', phone: '0901 234 567', street: '1 Lê Lợi', area: 'Hà Nội', pay: 'cod' }
const buy = async (c: Client, items: any[], more: any = {}) => { const k = new Client(), q = (await k.post(`/s/${c.slug}/quote`, { items, area: ship.area, ...more })).body; return k.post(`/s/${c.slug}/orders`, { ...ship, items, req: 'r' + Math.random(), total: q.total, ...more }) }

test('mở shop: bắt đầu trống, tên miền không trùng, không dùng tên dành riêng', async () => {
  const c = await shop('Bánh Mì Cô Ba'); assert.equal(c.slug, 'banh-mi-co-ba')
  for (const k of ['products', 'orders', 'customers', 'discounts', 'collections', 'pages']) assert.deepEqual((await c.get('/admin/' + k)).body, [])
  const k = new Client()
  assert.match((await k.post('/register', { shop: 'Bánh mì cô ba', email: 'khac@vidu.vn', password: 'matkhau-dai' })).body.error, /Đã có shop/)
  assert.match((await k.get('/slug?name=admin')).body.error, /hệ thống/)
  assert.equal((await k.post('/register', { shop: 'Khác', email: 'a@b.vn', password: 'ngan' })).status, 400)
  assert.equal((await k.get('/admin/home')).status, 401)
})
test('đăng nhập, đăng xuất, đổi mật khẩu, xoá tài khoản', async () => {
  const c = await shop(), mail = (await c.get('/me')).body.user.email, k = new Client()
  assert.equal((await k.post('/login', { email: mail, password: 'sai-mat-khau' })).status, 401); assert.equal((await k.post('/login', { email: mail.toUpperCase(), password: 'matkhau-dai' })).status, 200)
  assert.equal((await c.put('/admin/password', { old: 'sai', password: 'moi-hoan-toan' })).status, 403); assert.equal((await c.put('/admin/password', { old: 'matkhau-dai', password: 'moi-hoan-toan' })).status, 200)
  assert.equal((await k.get('/admin/home')).status, 401, 'máy khác phải bị đăng xuất'); assert.equal((await c.get('/admin/home')).status, 200)
  assert.equal((await c.call('DELETE', '/admin/account', { password: 'moi-hoan-toan' })).status, 200); assert.equal((await k.get('/s/' + c.slug)).status, 404)
})
test('shop này không đụng được dữ liệu shop kia', async () => {
  const a = await shop(), b = await shop(), p = await goods(a); await buy(a, [{ id: p.variants[0].id, qty: 1 }])
  const o = (await a.get('/admin/orders')).body[0], cu = (await a.get('/admin/customers')).body[0]
  for (const path of [`/admin/products/${p.id}`, `/admin/orders/${o.id}`, `/admin/customers/${cu.id}`]) assert.equal((await b.get(path)).status, 404)
  assert.equal((await b.put(`/admin/products/${p.id}`, ao())).status, 404); assert.equal((await b.post(`/admin/orders/${o.id}`, { do: 'cancel' })).status, 404); assert.equal((await b.post('/admin/products/bulk', { do: 'delete', ids: [p.id] })).status, 404)
  assert.equal((await b.post('/admin/collections', { title: 'X', products: [p.id] })).status, 404)
  assert.ok((await b.post(`/s/${b.slug}/quote`, { items: [{ id: p.variants[0].id, qty: 1 }] })).body.lines[0].gone)
})
test('sản phẩm: phân loại khớp thuộc tính, bản nháp không bán, sửa hàng không ghi đè kho vừa bán', async () => {
  const c = await shop(), p = await goods(c)
  assert.equal((await c.post('/admin/products', ao({ variants: [{ opts: ['XL'], price: 1 }] }))).status, 400); assert.equal((await c.post('/admin/products', ao({ variants: [{ opts: ['M'], price: -1 }] }))).status, 400)
  assert.equal((await goods(c)).handle, 'ao-thun-2')
  await buy(c, [{ id: p.variants[0].id, qty: 2 }])
  await c.put('/admin/products/' + p.id, { ...p, variants: p.variants.map((v: any, i: number) => ({ ...v, stock0: v.stock, stock: i ? v.stock : v.stock + 10 })) })
  const after = (await c.get('/admin/products/' + p.id)).body; assert.equal(after.variants[0].stock, 13); assert.equal(after.variants[0].id, p.variants[0].id)
  await c.post('/admin/products/bulk', { do: 'draft', ids: [p.id] })
  const k = new Client(); assert.equal((await k.get(`/s/${c.slug}/products/ao-thun`)).status, 404); assert.equal((await c.get(`/s/${c.slug}/products/ao-thun`)).status, 200); assert.equal((await buy(c, [{ id: p.variants[0].id, qty: 1 }])).status, 409)
})
test('đặt đơn: giá do máy chủ tính, trừ kho, không đặt trùng, không bán quá tồn', async () => {
  const c = await shop(), p = await goods(c), [M, L] = p.variants, k = new Client(), url = `/s/${c.slug}/orders`, items = [{ id: M.id, qty: 2 }, { id: L.id, qty: 1 }]
  assert.equal((await k.post(url, { ...ship, items, req: 'x', total: 1000 })).status, 409)
  const b = { ...ship, items, req: 'x', total: 490000 }, r1 = await k.post(url, b), r2 = await k.post(url, b)
  assert.equal(r1.status, 200, r1.body.error); assert.equal(r1.body.token, r2.body.token); assert.equal((await c.get('/admin/orders')).body.length, 1)
  assert.deepEqual((await c.get('/admin/products/' + p.id)).body.variants.map((v: any) => v.stock), [3, 0])
  assert.match((await buy(c, [{ id: L.id, qty: 1 }])).body.error, /hết hàng/); assert.match((await buy(c, [{ id: M.id, qty: 2 }, { id: M.id, qty: 2 }])).body.error, /chỉ còn 3/)
  const t = (await k.get(`${url}/${r1.body.token}`)).body; assert.equal(t.total, 490000); assert.equal(t.no, 1001); assert.equal((await k.get(`${url}/sai`)).status, 404)
  for (const x of [{ phone: '123' }, { name: '' }, { street: '' }, { pay: 'bank' }]) assert.equal((await k.post(url, { ...b, items: [{ id: M.id, qty: 1 }], total: 180000, req: 'y', ...x })).status, 400)
})
test('mã giảm giá: phần trăm, số tiền, miễn phí giao, điều kiện và số lượt', async () => {
  const c = await shop(), v = (await goods(c)).variants[0], q = async (code: string, qty = 1) => (await new Client().post(`/s/${c.slug}/quote`, { items: [{ id: v.id, qty }], area: 'Hà Nội', code })).body
  for (const d of [{ code: 'giam10', kind: 'percent', value: 10, max_uses: 1 }, { code: 'LON', kind: 'fixed', value: 900000 }, { code: 'SHIP0', kind: 'ship', min: 200000 }, { code: 'CU123', kind: 'fixed', value: 5, ends_at: 1 }]) assert.equal((await c.post('/admin/discounts', { active: true, ...d })).status, 200)
  assert.equal((await c.post('/admin/discounts', { code: 'GIAM10', kind: 'ship' })).status, 409); assert.equal((await c.post('/admin/discounts', { code: 'QUA', kind: 'percent', value: 101 })).status, 400)
  assert.equal((await q('GIAM10')).total, 150000 - 15000 + 30000); assert.equal((await q('LON')).total, 30000); assert.match((await q('SHIP0')).code_error, /200\.000/); assert.equal((await q('ship0', 2)).ship, 0); assert.match((await q('CU123')).code_error, /hết hạn/)
  assert.equal((await buy(c, [{ id: v.id, qty: 1 }], { code: 'GIAM10' })).status, 200); assert.match((await q('GIAM10')).code_error, /hết lượt/); assert.equal((await buy(c, [{ id: v.id, qty: 1 }], { code: 'GIAM10' })).status, 409)
  await c.post(`/admin/orders/${(await c.get('/admin/orders')).body[0].id}`, { do: 'cancel' }); assert.equal((await q('GIAM10')).code_error, '')
})
test('phí giao theo tỉnh thành và mức miễn phí', async () => {
  const c = await shop(), v = (await goods(c)).variants[0]
  await c.put('/admin/ship', { rates: [{ name: 'Nội thành', price: 15000, free_from: 300000, areas: ['Hà Nội'] }, { name: 'Hoả tốc', price: 50000, areas: ['Hà Nội'] }, { name: 'Các tỉnh', price: 40000, areas: [] }] })
  const q = async (area: string, qty = 1, rate?: number) => (await new Client().post(`/s/${c.slug}/quote`, { items: [{ id: v.id, qty }], area, rate })).body
  assert.equal((await q('Hà Nội')).ship, 15000); assert.equal((await q('Hà Nội', 2)).ship, 0); assert.equal((await q('Hà Nội', 1, 1)).ship, 50000); assert.equal((await q('Huế')).ship, 40000); assert.equal((await q('Huế', 1, 0)).ship, 40000, 'không chọn được giá của tỉnh khác')
  assert.equal((await c.put('/admin/ship', { rates: [] })).status, 400)
})
test('xử lý đơn: thu tiền, gửi, nhận, huỷ trả kho đúng thứ tự; doanh thu bỏ đơn huỷ', async () => {
  const c = await shop(), p = await goods(c), it = [{ id: p.variants[0].id, qty: 1 }]; await buy(c, it); await buy(c, it)
  const [o2, o1] = (await c.get('/admin/orders')).body, act = (o: any, b: any) => c.post('/admin/orders/' + o.id, b)
  assert.equal((await act(o1, { do: 'done' })).status, 409); assert.equal((await act(o1, { do: 'ship', tracking: 'VN1' })).body.step, 'sent'); assert.equal((await act(o1, { do: 'cancel' })).status, 409); assert.equal((await act(o1, { do: 'paid' })).body.paid, 1); assert.equal((await act(o1, { do: 'done' })).body.events.length, 4)
  assert.equal((await act(o2, { do: 'cancel' })).body.status, 'cancelled'); assert.equal((await act(o2, { do: 'paid' })).status, 409); assert.equal((await c.get('/admin/products/' + p.id)).body.variants[0].stock, 4)
  const s = (await c.get('/admin/stats?days=30')).body; assert.equal(s.orders, 1); assert.equal(s.revenue, 180000); assert.equal(s.daily.length, 30); assert.equal((await c.get('/admin/customers')).body.length, 1)
})
test('giao diện: chỉ lưu giá trị hợp lệ; màu nào cũng đọc được', async () => {
  const c = await shop(), t = newTheme('X')
  assert.equal((await c.put('/admin/theme', t)).status, 200); assert.equal((await c.get('/admin/home')).body.setup.theme, true)
  for (const b of [{ accent: 'red;x' }, { preset: 'constructor' }, { sections: [{ type: 'toString' }] }, { sections: [{ type: 'banner', set: { link: 'javascript:alert(1)' } }] }, { sections: [{ type: 'banner', set: { link: '//web-la.vn' } }] }]) assert.equal((await c.put('/admin/theme', { ...t, ...b })).status, 400, JSON.stringify(b))
  assert.equal((await c.put('/admin/menu', { menu: [{ label: 'x', link: 'data:text/html,x' }] })).status, 400)
  for (const bg of ['#ffffff', '#15171c', '#808080', '#ffd021']) for (const accent of ['#ffffff', '#ffd021', '#111111', '#808080', '#1746d1']) { const v = vars({ ...t, bg, accent, ink: bg }); assert.ok(contrast(v['--ink'], bg) >= 4.5 && contrast(v['--ink2'], v['--bg2']) >= 4.5 && contrast(v['--on'], v['--acc']) >= 4.5 && contrast(v['--acct'], v['--bg2']) >= 4.5, bg + accent + JSON.stringify(v)) }
  assert.equal(Object.keys(PRESETS).length, 4)
})
test('tên miền phụ: đổi tên thì tên cũ vẫn dẫn về shop, shop khác không lấy được; shop nghỉ thì không nhận đơn', async () => {
  const a = await shop('Quán Cũ Kỹ'), b = await shop(), p = await goods(a)
  assert.equal((await a.put('/admin/slug', { slug: 'Quán Mới Mẻ' })).status, 200); assert.equal((await b.get('/s/quan-cu-ky')).body.slug, 'quan-moi-me'); assert.equal((await b.put('/admin/slug', { slug: 'quan-cu-ky' })).status, 409)
  const host = async (h: string) => ((await (await app.request('/api/me', { headers: { host: h } })).json()) as any).host
  assert.equal(await host('quan-moi-me.shop.test:80'), 'quan-moi-me'); assert.equal(await host('shop.test'), null); assert.equal(await host('quan.giashop.test'), null)
  const s = (await a.get('/me')).body.shop; await a.put('/admin/shop', { ...s, open: false }); a.slug = 'quan-moi-me'; assert.match((await buy(a, [{ id: p.variants[0].id, qty: 1 }])).body.error, /tạm nghỉ/)
})
test('ảnh tải lên phải là ảnh thật; biểu mẫu từ web lạ bị chặn', async () => {
  const c = await shop(); assert.equal((await c.call('POST', '/admin/upload', new TextEncoder().encode('<svg onload=x>'), 'image/png')).status, 400)
  const r = await c.call('POST', '/admin/upload', new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]), 'image/png'); assert.match(r.body.url, /^\/uploads\/\w+\.png$/); assert.equal((await c.call('POST', '/admin/products', {}, 'text/plain')).status, 400)
})
