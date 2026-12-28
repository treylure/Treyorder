import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer, type Server } from 'node:http'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parse, rank } from './news.ts'

process.env.NEWS_OFF = '1'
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
test('trợ lý chung (bộ luật): mua hàng, quán, tin, video, nơi đi chơi trong một chỗ', async () => {
  const c = await newbie(), kinds = (r: any) => [...new Set(r.links.map((l: any) => l.kind))]
  const p = await c.say('trey', 'Quán phở gần Chợ Bến Thành')
  assert.match(p.text, /gần Chợ Bến Thành/i); assert.deepEqual(kinds(p), ['place']); assert.ok(p.links.every((l: any) => /phở|pho/i.test(l.title + l.sub) && l.to.startsWith('/ban-do?khu=hcm&quan=')), JSON.stringify(p.links))
  assert.match((await c.say('trey', 'quán gần đây')).text, /không biết bạn đang ở đâu/)
  const s = await c.say('trey', 'Đà Nẵng đi đâu chơi?')
  assert.deepEqual(kinds(s), ['sight']); assert.ok(s.links.every((l: any) => l.sub === 'Đà Nẵng'))
  assert.deepEqual(kinds(await c.say('trey', 'video món ăn')), ['video'])
  // Tin chỉ có khi đã khai giấy phép
  assert.match((await c.say('trey', 'tin nóng hôm nay')).text, /đang tắt/)
  process.env.NEWS_LICENSE = 'thu'
  try { const n = await c.say('trey', 'tin nóng hôm nay'); assert.deepEqual(kinds(n), ['news']); assert.ok(n.links.every((l: any) => /Tuổi Trẻ|Thanh Niên/.test(l.sub))); const d = await c.say('trey', 'Hôm nay có gì hay?'); assert.ok(d.products.length); assert.deepEqual(kinds(d), ['news', 'video']) } finally { delete process.env.NEWS_LICENSE }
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

test('tin tức: đọc RSS, bỏ đường dẫn lạ, tin nhiều báo cùng đăng đứng trước', () => {
  const now = Date.parse('2026-12-28T12:00:00Z'), item = (t: string, u: string, d: string) => `<item><title><![CDATA[${t}]]></title><link>${u}</link><pubDate>${d}</pubDate></item>`
  const a = parse(item('Bão số 9 đổ bộ Quảng Trị &amp; Huế', 'https://tuoitre.vn/a.htm', '12/28/2026 5:00:00 PM') + item('Lạ', 'https://khac.example/a', '12/28/2026 5:00:00 PM') + item('Lạ', 'javascript:alert(1)', '12/28/2026 5:00:00 PM'), 'Tuổi Trẻ', 'https://tuoitre.vn/home.rss')
  assert.deepEqual(a.map((x) => [x.title, x.at]), [['Bão số 9 đổ bộ Quảng Trị & Huế', Date.parse('2026-12-28T10:00:00Z')]])
  const b = parse(item('Giá vàng tăng', 'https://thanhnien.vn/v.htm', 'Mon, 28 Dec 26 18:50:00 +0700') + item('Bão số 9 đổ bộ Quảng Trị, nhiều nhà tốc mái', 'https://thanhnien.vn/b.htm', 'Mon, 28 Dec 26 16:00:00 +0700') + item('Tin cũ', 'https://thanhnien.vn/c.htm', 'Mon, 21 Dec 26 16:00:00 +0700'), 'Thanh Niên', 'https://thanhnien.vn/rss/home.rss')
  const l = rank([...a, ...b], now)
  const at = now - 36e5, two = rank([{ title: 'BenThanh Tourist bổ nhiệm nữ tổng giám đốc mới', sum: 'Bà Như Quỳnh được bổ nhiệm từ ngày 1-1-2027, hiện là phó chủ tịch hội đồng quản trị doanh nghiệp này.', url: 'a', source: 'X', at }, { title: 'SACOMBANK có Tổng giám đốc mới', sum: 'Ngân hàng Nhà nước có công văn chấp thuận chức danh của Ngân hàng TMCP Sài Gòn Tài Lộc đối với bà Kiều Anh.', url: 'b', source: 'Y', at }], now)
  assert.equal(two.length, 2)
  assert.equal(l[0].more[0].url.startsWith('https://'), true)
  assert.equal(parse('<item><title>A</title><link>https://tuoitre.vn/b.htm</link><description><![CDATA[<a href="x"><img src="y"/></a>Tóm tắt <b>ngắn</b>]]></description><pubDate>12/28/2026 5:00:00 PM</pubDate></item>', 'Tuổi Trẻ', 'https://tuoitre.vn/home.rss')[0].sum, 'Tóm tắt ngắn')
  assert.deepEqual(l.map((x) => [x.source, x.also]), [['Tuổi Trẻ', ['Thanh Niên']], ['Thanh Niên', []]])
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
test('tin tức tắt khi chưa có giấy phép', async () => { assert.equal((await new Client().get('/news')).body.off, true) })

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
