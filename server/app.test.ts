import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer, type Server } from 'node:http'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

process.env.OFFLINE = '1'
process.env.ROOT_DOMAIN = 'treyorder.test'
process.env.ADMIN_PHONES = '0900000009'
process.env.DB_PATH = ':memory:'
process.env.DATA_DIR = mkdtempSync(join(tmpdir(), 'trey-'))
// Mô hình giả, nói đúng giao thức OpenAI. `script` là các câu trả lời lần lượt.
let script: any[] = [], seen: any[] = []
const fake: Server = createServer((req, res) => {
  let b = ''
  req.on('data', (d) => (b += d)).on('end', () => {
    seen.push(JSON.parse(b))
    const m = script.shift()
    res.writeHead(m ? 200 : 500, { 'content-type': 'application/json' }).end(JSON.stringify(m ? { choices: [{ message: m }] } : { error: 'x' }))
  })
})
await new Promise<void>((r) => fake.listen(0, r))

const { app } = await import('./app.ts')
const { seed } = await import('./seed.ts')
const { llm } = await import('./agents.ts')
const db = await import('./db.ts')
before(() => { seed(); llm.base = `http://localhost:${(fake.address() as any).port}` })
after(() => fake.close())

class Client {
  cookie = ''
  async call(method: string, path: string, body?: unknown, type = 'application/json') {
    const r = await app.request('/api' + path, { method, headers: { cookie: this.cookie, ...(method === 'GET' ? {} : { 'content-type': type }) }, body: body === undefined ? undefined : body instanceof Uint8Array ? (body as any) : JSON.stringify(body) })
    const set = r.headers.get('set-cookie')
    if (set) this.cookie = set.split(';')[0]
    return { status: r.status, body: (await r.json()) as any }
  }
  get = (p: string) => this.call('GET', p)
  post = (p: string, b: unknown = {}) => this.call('POST', p, b)
  async login(phone: string) { const r = await this.post('/login', { phone, password: 'treyorder' }); assert.equal(r.status, 200); return this }
  say = async (agent: string, content: string) => (await this.post(`/agent/${agent}`, { messages: [{ role: 'user', content }] })).body
}
let n = 0
const newbie = async () => { const c = new Client(); const r = await c.post('/register', { phone: '09880000' + String(++n).padStart(2, '0'), name: 'Khách Thử', password: '12345678', agree: true }); assert.equal(r.status, 200); return c }
const ship = { name: 'Khách Thử', phone: '0988000001', address: '1 Lê Lợi, Quận 1', agree: true }
const variant = async (c: Client, q: string, i = 0) => (await c.get('/search?q=' + encodeURIComponent(q))).body[0].variants[i]
const buy = async (c: Client, q: string) => { const v = await variant(c, q); await c.post('/cart', { variant_id: v.id, qty: 1 }); return (await c.post('/orders', ship)).body.ids[0] }

test('giỏ hàng giữ nguyên sau khi đăng ký, đặt đơn trừ kho và áp voucher', async () => {
  const c = new Client(), v = await variant(c, 'phở bò')
  await c.post('/cart', { variant_id: v.id, qty: 2, note: 'Ít hành' })
  assert.equal((await c.post('/orders', ship)).status, 401)
  await c.post('/register', { phone: '0977000001', name: 'Mai Lan', password: '12345678', agree: true })
  const vouchers = { 1: 'phomoi' }, q = (await c.post('/quote', { vouchers })).body
  assert.equal(q.groups[0].subtotal, 90000)
  assert.equal(q.groups[0].discount, 13500)
  assert.equal(q.total, 90000 - 13500 + 15000)
  assert.equal((await c.post('/orders', { ...ship, vouchers, expected_total: 1 })).status, 409)
  assert.equal((await c.post('/orders', { ...ship, vouchers, expected_total: q.total })).status, 200)
  assert.equal((await variant(c, 'phở bò')).stock, v.stock - 2)
  // Mỗi voucher một lần
  await c.post('/cart', { variant_id: v.id, qty: 2 })
  assert.match((await c.post('/orders', { ...ship, vouchers })).body.error, /đã dùng/)
})
test('không mua quá tồn kho, huỷ đơn thì trả hàng và trả lượt voucher', async () => {
  const c = await newbie(), v = await variant(c, 'bình hoa')
  assert.equal((await c.post('/cart', { variant_id: v.id, qty: v.stock + 1 })).status, 409)
  await c.post('/cart', { variant_id: v.id, qty: v.stock })
  assert.equal((await c.post('/cart', { variant_id: v.id, qty: 1, note: 'khác ghi chú' })).status, 409)
  const id = (await c.post('/orders', { ...ship, vouchers: { 4: 'NHALU40' } })).body.ids[0]
  assert.equal((await variant(c, 'bình hoa')).stock, 0)
  assert.equal((await c.post(`/orders/${id}`, { status: 'cancelled' })).status, 200)
  assert.equal((await variant(c, 'bình hoa')).stock, v.stock)
  await c.post('/cart', { variant_id: v.id, qty: 2 })
  assert.equal((await c.post('/orders', { ...ship, vouchers: { 4: 'NHALU40' } })).status, 200)
})
test('voucher live chỉ dùng khi shop đang live', async () => {
  const c = await newbie(), v = await variant(c, 'váy hoa')
  await c.post('/cart', { variant_id: v.id, qty: 1 })
  const discount = async () => (await c.post('/quote', { vouchers: { 2: 'LIVE30K' } })).body.groups[0]
  assert.match((await discount()).voucherError, /đang live/)
  db.run("UPDATE lives SET status='live' WHERE shop_id=2")
  assert.equal((await discount()).discount, 30000)
  db.run("UPDATE lives SET status='scheduled' WHERE shop_id=2")
})
test('chỉ người đã nhận hàng mới đánh giá, mỗi món một lần, shop khác không đụng được đơn', async () => {
  const c = await newbie(), id = await buy(c, 'bánh mì')
  const item = (await c.get('/orders')).body[0].items[0].id
  assert.equal((await c.post('/reviews', { order_item_id: item, stars: 5 })).status, 409)
  const other = await new Client().login('0900000002'), owner = await new Client().login('0900000001')
  assert.equal((await other.post(`/shop/orders/${id}`, { status: 'confirmed' })).status, 404)
  assert.equal((await owner.post(`/shop/orders/${id}`, { status: 'done' })).status, 409)
  await owner.post(`/shop/orders/${id}`, { status: 'confirmed' }); await owner.post(`/shop/orders/${id}`, { status: 'shipping' })
  assert.equal((await c.post(`/orders/${id}`, { status: 'done' })).status, 200)
  assert.equal((await (await newbie()).post('/reviews', { order_item_id: item, stars: 1 })).status, 404)
  assert.equal((await c.post('/reviews', { order_item_id: item, stars: 6 })).status, 400)
  assert.equal((await c.post('/reviews', { order_item_id: item, stars: 5, body: 'Ngon' })).status, 200)
  assert.equal((await c.post('/reviews', { order_item_id: item, stars: 5 })).status, 409)
})
test('mở shop, đăng hàng, sửa hàng của shop khác bị chặn, chỉ nhận ảnh thật', async () => {
  const c = await newbie()
  assert.equal((await c.get('/shop/stats')).status, 403)
  const s = (await c.post('/shop', { name: 'Chè Bà Tám', kind: 'food', sign_bg: '#112233', sign_fg: '#ffffff', sign_font: 'bungee', legal_name: 'HKD Bà Tám', legal_address: '1 Lê Lợi', lead: '30 phút' })).body
  assert.equal(s.slug, 'che-ba-tam')
  const p = { name: 'Chè đậu xanh', category: 'Chè', variants: [{ name: 'Ly', price: 18000, stock: 10 }] }
  const id = (await c.post('/shop/products', p)).body.id
  assert.ok(id)
  assert.equal((await c.call('PUT', '/shop/products/1', p)).status, 404)
  assert.equal((await c.call('POST', '/upload', new TextEncoder().encode('<svg onload=alert(1)>'), 'image/png')).status, 400)
  assert.equal((await c.call('POST', '/upload', new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'image/png')).status, 200)
  assert.equal((await c.call('POST', '/cart', { variant_id: 1 }, 'text/plain')).status, 400)
})
test('trợ lý khách (bộ luật): bỏ giỏ, soạn đơn, chỉ đặt sau khi xác nhận', async () => {
  const c = await newbie()
  const a = await c.say('shopping', 'Cho 2 tô phở bò tái, ít hành')
  assert.ok(a.cart, a.text)
  const g = (await c.post('/quote')).body.groups[0]
  assert.equal(g.items[0].qty, 2); assert.equal(g.items[0].note, 'ít hành')
  assert.match((await c.say('shopping', 'Đặt đơn giúp mình')).text, /địa chỉ/)
  const o = await c.say('shopping', 'giao tới 12 Lê Lợi, Quận 1')
  assert.equal(o.actions.length, 1); assert.equal((await c.get('/orders')).body.length, 0)
  const thief = await newbie()
  assert.equal((await thief.post(`/agent/confirm/${o.actions[0].id}`)).status, 409)
  assert.equal((await c.post(`/agent/confirm/${o.actions[0].id}`)).status, 200)
  assert.equal((await c.get('/orders')).body.length, 1)
  assert.equal((await c.post(`/agent/confirm/${o.actions[0].id}`)).status, 409)
})
test('trợ lý khách (bộ luật): hỏi lại size, lọc giá, tư vấn size', async () => {
  const c = await newbie()
  const ask = await c.say('shopping', 'mua váy ca rô')
  assert.equal(ask.cart, false); assert.match(ask.text, /loại nào/)
  const m = await c.say('shopping', 'mua váy ca rô size M')
  assert.ok(m.cart, m.text); assert.match(m.text, /M, xanh trắng/)
  assert.ok((await c.say('shopping', 'áo sơ mi dưới 300k')).products.every((p: any) => p.price <= 300000))
  assert.match((await c.say('stylist', 'Mình cao 1m62, nặng 52kg')).text, /size M/)
  assert.match((await c.say('stylist', 'cao 170cm nặng 80kg')).text, /size XXL/)
})
test('trợ lý shop (bộ luật): số liệu, voucher, kho, trả lời đánh giá', async () => {
  const c = await new Client().login('0900000001')
  assert.match((await c.say('manager', 'Hôm nay bán được bao nhiêu?')).text, /Hôm nay \d+ đơn/)
  assert.match((await c.say('manager', 'Món nào sắp hết hàng?')).text, /Cà phê/)
  const v = await c.say('manager', 'Tạo voucher giảm 10% cho đơn từ 100k')
  assert.match(v.actions[0].summary, /Giảm 10%, đơn từ 100\.000đ/)
  assert.equal((await c.post(`/agent/confirm/${v.actions[0].id}`)).status, 200)
  assert.match((await c.say('host', 'Tạo voucher live giảm 20k cho đơn từ 150k')).actions[0].summary, /20\.000đ, đơn từ 150\.000đ.*chỉ dùng khi live/)
  assert.match((await c.say('manager', 'nhập thêm 20 bánh mì')).actions[0].summary, /thành \d+/)
  assert.ok((await c.say('care', 'trả lời đánh giá')).actions.length)
  assert.equal((await (await newbie()).post('/agent/manager', { messages: [{ role: 'user', content: 'hi' }] })).status, 403)
})
test('trợ lý qua mô hình: gọi công cụ, chặn công cụ ngoài quyền, mô hình lỗi thì về bộ luật', async () => {
  llm.key = 'test'
  const c = await newbie(), call = (name: string, a: unknown) => ({ role: 'assistant', content: null, tool_calls: [{ id: 't', type: 'function', function: { name, arguments: JSON.stringify(a) } }] })
  seen = []; script = [call('search_products', { query: 'phở' }), call('propose_price', { variant_id: 1, price: 1000 }), { role: 'assistant', content: 'Có phở bò tái.' }]
  const r = await c.say('shopping', 'có phở không')
  assert.equal(r.text, 'Có phở bò tái.'); assert.equal(r.products[0].name, 'Phở bò tái'); assert.equal(r.actions.length, 0)
  assert.match(seen[2].messages.at(-1).content, /không dùng được/)
  script = []
  assert.equal((await c.say('shopping', 'tìm phở')).engine, 'rules')
  assert.equal((await new Client().post('/llm/chat/completions', { messages: [] })).status, 401)
  script = [{ role: 'assistant', content: 'ok' }]; seen = []
  await c.post('/llm/chat/completions', { model: 'dat-tien', messages: [{ role: 'user', content: 'x' }] })
  assert.equal(seen[0].model, llm.model)
  llm.key = ''
})
test('trợ lý chung (bộ luật): mua hàng, quán, video trong một chỗ', async () => {
  const c = await newbie(), kinds = (r: any) => [...new Set(r.links.map((l: any) => l.kind))]
  const p = await c.say('trey', 'Quán phở gần Chợ Bến Thành')
  assert.match(p.text, /gần Chợ Bến Thành/i); assert.deepEqual(kinds(p), ['place']); assert.ok(p.links.every((l: any) => /phở|pho/i.test(l.title + l.sub) && l.to.startsWith('/ban-do?khu=hcm&quan=')), JSON.stringify(p.links))
  assert.match((await c.say('trey', 'quán gần đây')).text, /không biết bạn đang ở đâu/)
  assert.deepEqual(kinds(await c.say('trey', 'video món ăn')), ['video'])
  const d = await c.say('trey', 'Hôm nay có gì hay?'); assert.ok(d.products.length); assert.deepEqual(kinds(d), ['video'])
  // Chữ dễ lẫn: quần, quận, chơi, gần không được hiểu thành tìm quán
  assert.ok((await c.say('trey', 'quần jean')).products.length)
  assert.ok((await c.say('trey', 'váy đi chơi')).products.length)
  assert.equal((await c.say('trey', 'bún bò Huế')).products[0].name, 'Bún bò Huế')
  assert.deepEqual(kinds(await c.say('trey', 'hải sản Nha Trang')), ['place'])
  assert.deepEqual(kinds(await c.say('trey', 'bún chả Hà Nội')), ['place'])
  assert.ok((await c.say('trey', 'nhà hàng ở quận 1')).links.every((l: any) => l.sub.endsWith('Quận 1')))
  assert.doesNotMatch((await c.say('trey', 'cơm tấm gần chỗ không có thật')).text, /^Quán gần/)
  assert.ok((await c.say('trey', 'Cho 2 tô phở bò tái, ít hành')).cart)
  assert.equal((await c.say('trey', 'giao tới 12 Lê Lợi, gần chợ, Quận 1')).actions.length, 1)
})
test('bản đồ: chấm sao quán thật, nhận quán phải có mã và quản trị duyệt', async () => {
  const [id, name] = JSON.parse(readFileSync('web/public/map/hcm.json', 'utf8')).places[0], at = `/places/hcm/${id}`
  const c = await newbie()
  assert.equal((await new Client().post(at + '/review', { stars: 5 })).status, 401)
  assert.equal((await c.post('/places/hcm/khong-co/review', { stars: 5 })).status, 404)
  assert.equal((await c.post(at + '/review', { stars: 6 })).status, 400)
  for (const stars of [2, 4]) assert.equal((await c.post(at + '/review', { stars, body: 'Ngon' })).status, 200)
  assert.deepEqual((await c.get('/places/hcm')).body.ratings[id], { n: 1, avg: 4 })

  assert.equal((await c.post(at + '/claim', {})).status, 403)
  const shop = await new Client().login('0900000001'), code = (await shop.post(at + '/claim', {})).body.code
  assert.match(code, /^\d{4}$/)
  assert.equal((await shop.post(at + '/review', { stars: 5 })).status, 403)
  assert.equal((await c.get(at)).body.claim, null)
  assert.ok(!(await c.get('/places/hcm')).body.shops.some((s: any) => s.place_id === id))

  assert.equal((await shop.get('/admin/claims')).status, 403)
  const boss = await new Client().login('0900000009'), l = (await boss.get('/admin/claims')).body
  assert.equal(l[0].place_name, name); assert.equal(l[0].code, code)
  assert.equal((await boss.post('/admin/claims/' + l[0].id, { ok: true })).status, 200)
  assert.equal((await boss.post('/admin/claims/' + l[0].id, { ok: true })).status, 409)
  assert.ok((await c.get('/places/hcm')).body.shops.some((s: any) => s.place_id === id))
  assert.equal((await (await new Client().login('0900000002')).post(at + '/claim', {})).status, 409)
})

test('bản đồ: ảnh khách gửi kèm đánh giá hiện ở quán, chỉ nhận ảnh đã tải lên', async () => {
  const c = await new Client().login('0900000001'), id = JSON.parse(readFileSync('web/public/map/hcm.json', 'utf8')).places[5][0], at = '/places/hcm/' + id
  assert.equal((await c.post(at + '/review', { stars: 4, image: 'https://example.com/a.png' })).status, 400)
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  const url = (await c.post('/upload', png)).body.url
  assert.match(url, /^\/uploads\//)
  assert.equal((await c.post(at + '/review', { stars: 4, image: url })).status, 200)
  assert.equal((await c.get('/places/hcm')).body.photos[id], url)
  assert.equal((await new Client().post('/upload', png)).status, 401)
})

test('pháp lý: phải đồng ý quy chế, trần khuyến mại 50%, hàng cấm bị chặn, hàng mới chờ duyệt', async () => {
  const a = new Client()
  assert.equal((await a.post('/register', { phone: '0977000091', name: 'A', password: '12345678' })).status, 400)
  const shop = await new Client().login('0900000001'), good = { name: 'Bún riêu', category: 'Món nước', variants: [{ name: 'Tô', price: 40000, stock: 5 }] }
  assert.equal((await shop.post('/shop/vouchers', { code: 'GIAM60', kind: 'percent', value: 60 })).status, 400)
  assert.match((await shop.post('/shop/products', { ...good, name: 'Thuốc lá điện tử' })).body.error, /không đăng được/)
  assert.equal((await shop.post('/shop/products', { ...good, name: 'Cóc non lắc muối' })).status, 200)
  const id = (await shop.post('/shop/products', good)).body.id
  assert.equal((await shop.get('/products/' + id)).status, 404)
  const v = (await shop.get('/shop/products')).body.find((p: any) => p.id === id).variants[0]
  assert.equal((await a.post('/cart', { variant_id: v.id })).status, 404)
  assert.equal((await shop.post('/admin/goods/' + id, { ok: true })).status, 403)
  const boss = await new Client().login('0900000009')
  assert.equal((await boss.post('/admin/goods/' + id, { ok: true })).status, 200)
  assert.equal((await shop.get('/products/' + id)).status, 200)
  await shop.call('PUT', '/shop/products/' + id, { ...good, variants: [{ id: v.id, name: 'Tô', price: 45000, stock: 9 }] })
  assert.equal((await shop.get('/products/' + id)).status, 200) // đổi giá thì không phải duyệt lại
  await shop.call('PUT', '/shop/products/' + id, { ...good, name: 'Bún riêu cua', variants: [{ id: v.id, name: 'Tô', price: 45000, stock: 9 }] })
  assert.equal((await shop.get('/products/' + id)).status, 404)
})
test('pháp lý: đặt đơn phải đồng ý, phản ánh có mã theo dõi, quản trị gỡ được', async () => {
  const c = await newbie(), v = await variant(c, 'gừng')
  await c.post('/cart', { variant_id: v.id })
  assert.equal((await c.post('/orders', { ...ship, agree: undefined })).status, 400)
  const oid = (await c.post('/orders', ship)).body.ids[0]
  assert.equal((await c.get('/orders')).body[0].lead, 'Trong ngày')
  assert.equal((await (await newbie()).post('/reports', { kind: 'order', target: String(oid), reason: 'doi-tra', body: 'x' })).status, 404)
  assert.equal((await new Client().post('/reports', { kind: 'product', target: '1', reason: 'hang-cam', body: 'x' })).status, 400)
  const pid = (await c.get('/search?q=gừng')).body[0].id, code = (await c.post('/reports', { kind: 'product', target: String(pid), label: 'Gừng', reason: 'sai-su-that', body: 'Không đúng cân nặng' })).body.code
  assert.equal((await new Client().get('/reports/' + code)).body.status, 'new')
  assert.equal((await new Client().get('/reports/' + code)).body.contact, undefined)
  assert.equal((await c.get('/admin/reports')).status, 403)
  const boss = await new Client().login('0900000009'), r = (await boss.get('/admin/reports')).body.find((x: any) => x.code === code)
  assert.equal((await boss.post('/admin/reports/' + r.id, { reply: 'Đã gỡ', remove: true })).status, 200)
  assert.equal((await c.get('/products/' + pid)).status, 404)
  assert.deepEqual((({ status, reply }) => ({ status, reply }))((await c.get('/reports')).body[0]), { status: 'done', reply: 'Đã gỡ' })
})
test('pháp lý: xem, tải và xoá dữ liệu cá nhân', async () => {
  const c = await newbie(), id = await buy(c, 'mật ong'), phone = (await c.get('/me')).body.user.phone
  assert.equal((await c.get('/account/data')).body.don_hang[0].id, id)
  assert.equal((await c.post('/account/delete', { password: 'sai-mat-khau' })).status, 403)
  assert.equal((await c.post('/account/delete', { password: '12345678' })).status, 409)
  await c.post('/orders/' + id, { status: 'cancelled' })
  assert.equal((await c.post('/account/delete', { password: '12345678' })).status, 200)
  assert.equal((await c.get('/me')).body.user, null)
  assert.equal((await new Client().post('/login', { phone, password: '12345678' })).status, 401)
  assert.deepEqual({ ...db.get('SELECT name,phone,address FROM orders WHERE id=?', id) }, { name: 'Người dùng đã xoá', phone: '', address: '' })
})

test('video ngắn: chỉ nhận đường dẫn của nền tảng, chờ duyệt, gắn hàng của mình', async () => {
  const { parse } = await import('./videos.ts')
  assert.deepEqual(parse('https://www.tiktok.com/@quan.an/video/7505721301793934638?lang=vi'), { source: 'tiktok', ref: '7505721301793934638', url: 'https://www.tiktok.com/@quan.an/video/7505721301793934638' })
  assert.equal(parse('https://youtu.be/7ErObuJWOtQ').ref, '7ErObuJWOtQ')
  assert.equal(parse('https://www.facebook.com/reel/123456789').source, 'facebook')
  assert.equal(parse('https://www.instagram.com/reel/Cabc_123/').ref, 'Cabc_123')
  for (const x of ['https://tiktok.com.evil.vn/@a/video/7505721301793934638', 'javascript:alert(1)', 'https://www.youtube.com/watch?v=<script>', 'https://vt.tiktok.com/abc']) assert.throws(() => parse(x))
  const c = await new Client().login('0900000001'), shown = (await c.get('/videos')).body
  assert.ok(shown.length > 10 && shown.every((v: any) => v.status === 'ok'))
  const good = (await c.get('/shop/products')).body[0].id, other = (await new Client().login('0900000002').then((x) => x.get('/shop/products'))).body[0].id
  const b = { url: 'https://www.tiktok.com/@bep/video/7000000000000000001', title: 'Nấu phở sáng nay', topic: 'food' }
  assert.equal((await new Client().post('/videos', b)).status, 401)
  assert.equal((await c.post('/videos', { ...b, product_id: other })).status, 403)
  const r = await c.post('/videos', { ...b, product_id: good })
  assert.equal(r.body.status, 'wait')
  assert.equal((await c.post('/videos', b)).status, 409)
  const has = async (x: Client) => (await x.get('/videos?topic=food')).body.some((v: any) => v.id === r.body.id)
  assert.ok(await has(c) && !(await has(new Client())))
  const admin = await new Client().login('0900000009')
  assert.equal((await c.post('/admin/videos/' + r.body.id, { ok: true })).status, 403)
  await admin.post('/admin/videos/' + r.body.id, { ok: true })
  assert.ok(await has(new Client()))
})

/* ---------- cửa hàng riêng ---------- */
const at = (host: string, path: string, cookie = '') => app.request(path, { headers: { host, cookie } })
const store = { name: 'Chè Bà Tám', kind: 'food', slogan: 'Chè nấu mỗi sáng', address: '3 Lê Lợi', hours: '7:00 đến 21:00', sign_bg: '#ffffff', sign_fg: '#0b7a5b', sign_font: 'bungee', ship_fee: 10000, free_ship_min: 0, legal_name: 'Trần Thị Tám', legal_address: '3 Lê Lợi', lead: '30 phút' }

test('tên miền phụ: nhận đúng shop, chặn tên giữ chỗ, phiên dùng chung dưới tên miền gốc', async () => {
  const me = async (h: string) => (await (await at(h, '/api/me')).json()) as any
  assert.equal((await me('bep-co-sau.treyorder.test')).host, 'bep-co-sau'); assert.equal((await me('treyorder.test')).host, null); assert.equal((await me('www.treyorder.test')).host, null)
  // Tên miền lạ chỉ có đuôi giống thì không được coi là của sàn
  assert.equal((await me('bep-co-sau.eviltreyorder.test')).host, null)
  assert.match((await at('bep-co-sau.treyorder.test', '/api/me')).headers.get('set-cookie')!, /^tsid=\w+;.*Domain=treyorder\.test/)
  assert.match((await at('localhost', '/api/me')).headers.get('set-cookie')!, /^sid=(?!.*Domain)/)
  const c = await newbie()
  for (const slug of ['admin', 'WWW', 'ab', 'bep-co-sau']) assert.equal((await c.post('/shop', { ...store, slug })).status, 409, slug)
  const s = (await c.post('/shop', { ...store, slug: 'Chè Út Mận!' })).body
  assert.equal(s.slug, 'che-ut-man')
  assert.ok((await c.get('/slug?ten=B%E1%BA%BFp%20C%C3%B4%20S%C3%A1u')).body.others.length)
})
test('đổi tên miền phụ: tên cũ vẫn dẫn về shop, shop khác không lấy được', async () => {
  const c = await newbie(), other = await newbie()
  await c.post('/shop', { ...store, slug: 'quan-cu' }); await other.post('/shop', { ...store, slug: 'quan-khac' })
  assert.equal((await c.call('PUT', '/shop/address', { slug: 'quan-moi' })).body.web, 'quan-moi.treyorder.test')
  assert.equal((await c.get('/shops/quan-cu')).body.shop.slug, 'quan-moi')
  assert.equal((await other.call('PUT', '/shop/address', { slug: 'quan-cu' })).status, 409)
  assert.equal((await c.call('PUT', '/shop/address', { slug: 'quan-cu' })).status, 200)
  assert.equal((await other.call('PUT', '/shop/address', { slug: 'quan-moi' })).status, 409)
})
test('giỏ trong cửa hàng riêng chỉ tính và chỉ đặt hàng của shop đó', async () => {
  const c = await newbie(), a = await variant(c, 'phở bò'), b = await variant(c, 'nước mắm')
  await c.post('/cart', { variant_id: a.id, qty: 1 }); await c.post('/cart', { variant_id: b.id, qty: 1 })
  assert.equal((await c.get('/me')).body.cart, 2); assert.equal((await c.get('/me?store=bep-co-sau')).body.cart, 1)
  const q = (await c.post('/quote', { shop_id: 1 })).body; assert.equal(q.groups.length, 1)
  assert.equal((await c.post('/orders', { ...ship, shop_id: 1, expected_total: q.total })).body.ids.length, 1)
  assert.equal((await c.get('/me')).body.cart, 1)
  const r = (await c.post('/agent/trey', { shop_id: 1, messages: [{ role: 'user', content: 'nước mắm' }] })).body
  assert.ok(r.products.every((p: any) => p.shop_id === 1)); assert.equal(r.links.length, 0)
})
test('trợ lý dựng cửa hàng (bộ luật): chỉ đề xuất, xác nhận mới đổi', async () => {
  const c = await new Client().login('0900000001'), site = async () => JSON.parse((await c.get('/me')).body.shop.site || '{}')
  const r = await c.say('builder', 'Đổi sang màu xanh lá, nền tối, kiểu tạp chí')
  assert.deepEqual(r.actions[0].site, { tone: 'toi', layout: 'tapchi', accent: '#15803d' }); assert.deepEqual(await site(), {})
  assert.equal((await c.post('/agent/confirm/' + r.actions[0].id)).status, 200); assert.equal((await site()).layout, 'tapchi')
  assert.equal((await c.say('builder', 'câu chào: Phở nóng tới nhà')).actions[0].site.headline, 'Phở nóng tới nhà')
  assert.equal((await c.say('builder', 'thông báo nghỉ Tết tới hết mùng 5')).actions[0].site.notice, 'nghỉ Tết tới hết mùng 5')
  assert.ok(!(await c.say('builder', 'ẩn mục voucher')).actions[0].site.blocks.includes('voucher'))
  // Đang sửa dở thì câu lệnh tính trên bản sửa dở
  const d = (await c.post('/agent/builder', { draft: { ...(await site()), blocks: ['hang', 'live'] }, messages: [{ role: 'user', content: 'hiện mục voucher' }] })).body
  assert.deepEqual(d.actions[0].site.blocks, ['hang', 'live', 'voucher'])
  const all = await c.say('builder', 'Dựng giúp mình cả cửa hàng'); assert.match(all.actions[0].summary, /số liên hệ công khai 0900000001/); assert.match(all.actions[0].site.about, /^Bếp Cô Sáu bán/)
  assert.ok((await c.say('builder', 'còn thiếu gì?')).links.every((l: any) => l.kind === 'todo' && l.to.startsWith('/ban-hang')))
  assert.match((await c.say('builder', 'đổi tên miền thành pho-co-sau')).actions[0].summary, /pho-co-sau\.treyorder\.test/)
  assert.equal((await new Client().post('/agent/builder', { messages: [{ role: 'user', content: 'x' }] })).status, 403)
})
test('giao diện cửa hàng: từ chối giá trị lạ, luôn giữ mục hàng', async () => {
  const c = await new Client().login('0900000002'), put = (b: any) => c.call('PUT', '/shop/site', b)
  for (const b of [{ accent: 'red;x' }, { layout: 'la' }, { phone: '123' }, { about: 'x'.repeat(801) }]) assert.equal((await put(b)).status, 400, JSON.stringify(b))
  assert.deepEqual((await put({ blocks: ['live', 'xyz'] })).body.blocks, ['hang', 'live'])
})
test('màu cửa hàng luôn đủ tương phản để đọc', async () => {
  const { contrast, palette, siteOf } = await import('./site.ts')
  for (const accent of ['#ffffff', '#ffd021', '#14151c', '#2637f5', '#808080', '#00ff00']) for (const tone of ['sang', 'nhat', 'toi']) {
    const p = palette({ ...siteOf({ kind: 'food', site: '' }), accent, tone })
    assert.ok(contrast(p['--c-chu'], p['--bg']) >= 4.5 && contrast(p['--chu-2'], p['--bg-2']) >= 4.5 && contrast(p['--c'], p['--c-on']) >= 4.5, `${accent} ${tone} ${JSON.stringify(p)}`)
  }
})
