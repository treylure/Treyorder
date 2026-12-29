// Phần quản trị: tài khoản, shop, sản phẩm, bộ sưu tập, đơn, khách, mã giảm giá, số liệu
import { all, get, insert, run, tx, type Row } from './db.ts'
import { FONTS, PRESETS, SECTIONS, newTheme, slugify, type Section, type SectionType, type Theme } from './theme.ts'
import { AREAS } from '../web/src/areas.ts'
import { bad, checkPass, day, email, Fail, handleFor, hashPass, image, int, list, own, phone, sha, str, token, vnd } from './util.ts'

export { AREAS }
const RESERVED = new Set(['www', 'admin', 'api', 'app', 'mail', 'email', 'smtp', 'ftp', 'cdn', 'static', 'uploads', 'blog', 'help', 'support', 'ho-tro', 'dang-ky', 'dang-nhap', 'quan-tri', 'thanh-toan', 'treyorder', 'shop', 'store', 'status', 'dev', 'test'])
export const ROOT = (process.env.ROOT_DOMAIN ?? (process.env.NODE_ENV === 'production' ? '' : 'localhost')).toLowerCase()
export function slugOfHost(host?: string | null) {
  const h = (host ?? '').split(':')[0].toLowerCase()
  if (!ROOT || !h.endsWith('.' + ROOT)) return null
  const s = h.slice(0, -ROOT.length - 1)
  return s && s !== 'www' && !s.includes('.') ? s : null
}
export const shopBySlug = (slug: string) => get('SELECT * FROM shops WHERE slug=?', slug) ?? get('SELECT s.* FROM shops s JOIN old_slugs o ON o.shop_id=s.id WHERE o.slug=?', slug)
export function slugCheck(name: unknown, me = 0) {
  const slug = slugify(typeof name === 'string' ? name : '').slice(0, 40).replace(/-+$/, '')
  if (slug.length < 3) return { slug, error: 'Tên miền cần ít nhất 3 chữ hoặc số' }
  if (RESERVED.has(slug)) return { slug, error: 'Tên này dành cho hệ thống, chọn tên khác' }
  if (get('SELECT 1 FROM shops WHERE slug=? AND id<>?', slug, me) || get('SELECT 1 FROM old_slugs WHERE slug=? AND shop_id<>?', slug, me)) return { slug, error: 'Đã có shop dùng tên này' }
  return { slug, error: '' }
}
const J = JSON.stringify
const parse = (s: Row, ...k: string[]) => { for (const x of k) s[x] = JSON.parse(s[x]); return s }
export const openShop = (s: Row) => parse({ ...s }, 'theme', 'menu', 'ship', 'pay')

/* ---------- tài khoản ---------- */
export async function register(b: Row) {
  const mail = email(b.email, true), name = str(b.shop, 'tên shop', 60, true), pw = typeof b.password === 'string' ? b.password : ''
  if (pw.length < 8 || pw.length > 200) bad('Mật khẩu cần ít nhất 8 ký tự')
  if (get('SELECT 1 FROM users WHERE email=?', mail)) throw new Fail(409, 'Email này đã có tài khoản. Bạn đăng nhập nhé')
  const c = slugCheck(b.slug || name); if (c.error) throw new Fail(409, c.error)
  const pass = await hashPass(pw), now = Date.now()
  return tx(() => {
    if (slugCheck(c.slug).error || get('SELECT 1 FROM users WHERE email=?', mail)) throw new Fail(409, 'Tên hoặc email vừa có người dùng, bạn thử lại')
    const u = insert('INSERT INTO users(email,name,pass,created_at) VALUES(?,?,?,?)', mail, str(b.name, 'tên của bạn', 60) || name, pass, now)
    insert('INSERT INTO shops(user_id,slug,name,email,theme,menu,ship,pay,created_at) VALUES(?,?,?,?,?,?,?,?,?)', u, c.slug, name, mail, J(newTheme(name)),
      J([{ label: 'Trang chủ', link: '/' }, { label: 'Tất cả sản phẩm', link: '/tat-ca' }]), J({ ok: false, rates: [{ name: 'Giao toàn quốc', price: 30000, free_from: 0, areas: [] }] }), J({ cod: true, bank: false, bank_name: '', bank_no: '', bank_owner: '' }), now)
    return u
  })
}
const DUMMY = hashPass('khong-ai-dung')
export async function login(b: Row) {
  const u = get('SELECT * FROM users WHERE email=?', String(b.email ?? '').trim().toLowerCase())
  if (!(await checkPass(String(b.password ?? ''), u?.pass ?? (await DUMMY))) || !u) throw new Fail(401, 'Email hoặc mật khẩu chưa đúng')
  return u.id as number
}
export async function newSession(user: number) { const t = token(32); run('INSERT INTO sessions(id,user_id,created_at) VALUES(?,?,?)', await sha(t), user, Date.now()); return t }
export const MONTH = 30 * 864e5
export const userOf = async (t: string) => (t ? get('SELECT u.id,u.email,u.name FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.created_at>?', await sha(t), Date.now() - MONTH) : undefined)
export async function changePass(user: number, b: Row, keep: string) {
  const u = get('SELECT pass FROM users WHERE id=?', user)!
  if (!(await checkPass(String(b.old ?? ''), u.pass))) throw new Fail(403, 'Mật khẩu đang dùng chưa đúng')
  if (String(b.password ?? '').length < 8) bad('Mật khẩu mới cần ít nhất 8 ký tự')
  run('UPDATE users SET pass=? WHERE id=?', await hashPass(String(b.password)), user); run('DELETE FROM sessions WHERE user_id=? AND id<>?', user, await sha(keep))
}
export async function removeUser(user: number, b: Row) {
  if (!(await checkPass(String(b.password ?? ''), get('SELECT pass FROM users WHERE id=?', user)!.pass))) throw new Fail(403, 'Mật khẩu chưa đúng')
  run('DELETE FROM users WHERE id=?', user)
}

/* ---------- shop ---------- */
export function saveShop(s: Row, b: Row) {
  run('UPDATE shops SET name=?,email=?,phone=?,address=?,logo=?,open=? WHERE id=?', str(b.name, 'tên shop', 60, true), email(b.email), phone(b.phone, false), str(b.address, 'địa chỉ', 200), image(b.logo), b.open ? 1 : 0, s.id)
}
export const setSlug = (s: Row, name: unknown) => tx(() => {
  const c = slugCheck(name, s.id); if (c.error) throw new Fail(409, c.error)
  if (c.slug === s.slug) return
  if (get('SELECT count(*) n FROM old_slugs WHERE shop_id=?', s.id)!.n >= 5) throw new Fail(409, 'Shop đã đổi tên miền 5 lần, không đổi thêm được')
  run('DELETE FROM old_slugs WHERE slug=?', c.slug); run('INSERT INTO old_slugs(slug,shop_id) VALUES(?,?)', s.slug, s.id); run('UPDATE shops SET slug=? WHERE id=?', c.slug, s.id)
})
/** Chỉ nhận đường dẫn trong web của shop, web khác, số điện thoại hoặc email */
const link = (v: unknown) => { const s = str(v, 'đường dẫn', 300); if (s && !/^(\/(?!\/)|https?:\/\/|tel:|mailto:)/i.test(s)) bad(`Đường dẫn "${s}" phải bắt đầu bằng / hoặc https://`); return s }
const color = (v: unknown) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : bad('Màu chưa đúng'))
export function cleanTheme(b: Row): Theme {
  if (!Object.hasOwn(PRESETS, b.preset) || !Object.hasOwn(FONTS, b.font)) bad('Mẫu giao diện hoặc phông chưa đúng')
  const ids = new Set<string>()
  const sections = list(b.sections, 20).map((x: Row): Section => {
    if (!Object.hasOwn(SECTIONS, x?.type)) bad('Có khối không hợp lệ')
    const def = SECTIONS[x.type as SectionType], set: Row = {}, v = x.set ?? {}
    for (const f of def.fields) {
      if (f.kind === 'image') set[f.k] = image(v[f.k])
      else if (f.kind === 'collection') set[f.k] = int(v[f.k], 'bộ sưu tập')
      else if (f.kind === 'pick') set[f.k] = f.opts!.some(([o]) => o === String(v[f.k])) ? (typeof def.set[f.k] === 'number' ? Number(v[f.k]) : v[f.k]) : def.set[f.k]
      else if (f.kind === 'faq') set[f.k] = list(v[f.k], 20).map((i: Row) => ({ q: str(i?.q, 'câu hỏi', 200), a: str(i?.a, 'câu trả lời', 1000) }))
      else set[f.k] = f.k === 'link' ? link(v[f.k]) : str(v[f.k], f.n.toLowerCase(), f.kind === 'line' ? 120 : 2000)
    }
    let id = /^\w{1,12}$/.test(x.id) ? x.id : token(4); while (ids.has(id)) id = token(4); ids.add(id)
    return { id, type: x.type, ...(x.hidden && { hidden: true }), set }
  })
  return { preset: b.preset, font: b.font, bg: color(b.bg), ink: color(b.ink), accent: color(b.accent), notice: str(b.notice, 'dòng thông báo', 160), sections } as Theme
}
export const saveTheme = (s: Row, b: Row) => { const t = cleanTheme(b); run('UPDATE shops SET theme=?, themed=1 WHERE id=?', J(t), s.id); return t }
export const saveMenu = (s: Row, b: Row) => run('UPDATE shops SET menu=? WHERE id=?', J(list(b.menu, 12).map((m: Row) => ({ label: str(m?.label, 'tên mục menu', 40, true), link: link(m?.link) || '/' }))), s.id)
export function saveShip(s: Row, b: Row) {
  const rates = list(b.rates, 20).map((r: Row) => ({ name: str(r?.name, 'tên cách giao', 60, true), price: int(r?.price, 'phí giao', 0, 5e6), free_from: int(r?.free_from, 'mức miễn phí'), areas: list(r?.areas, 34).filter((a) => AREAS.includes(a)) }))
  if (!rates.length) bad('Cần ít nhất một cách giao để khách đặt được hàng')
  run('UPDATE shops SET ship=? WHERE id=?', J({ ok: true, rates }), s.id)
}
export function savePay(s: Row, b: Row) {
  const p = { cod: !!b.cod, bank: !!b.bank, bank_name: str(b.bank_name, 'tên ngân hàng', 80, !!b.bank), bank_no: str(b.bank_no, 'số tài khoản', 30, !!b.bank), bank_owner: str(b.bank_owner, 'chủ tài khoản', 80, !!b.bank) }
  if (!p.cod && !p.bank) bad('Bật ít nhất một cách trả tiền')
  run('UPDATE shops SET pay=? WHERE id=?', J(p), s.id)
}

/* ---------- sản phẩm ---------- */
export const products = (s: Row) => all(`SELECT p.id,p.title,p.handle,p.status,p.images,p.created_at, count(v.id) variants, min(v.price) price, max(v.price) price_max, sum(CASE WHEN v.track THEN v.stock ELSE 0 END) stock, max(v.track=0) untracked
  FROM products p LEFT JOIN variants v ON v.product_id=p.id WHERE p.shop_id=? GROUP BY p.id ORDER BY p.id DESC`, s.id).map((p) => ({ ...p, images: undefined, image: JSON.parse(p.images)[0] ?? '' }))
export function product(s: Row, id: unknown) {
  const p = parse(own('products', s, id), 'images', 'options')
  return { ...p, variants: all('SELECT * FROM variants WHERE product_id=? ORDER BY pos', p.id).map((v) => parse(v, 'opts')), collections: all('SELECT collection_id id FROM collection_products WHERE product_id=?', p.id).map((c) => c.id) }
}
export const saveProduct = (s: Row, id: unknown, b: Row) => tx(() => {
  const old = id ? own('products', s, id) : null, title = str(b.title, 'tên sản phẩm', 150, true), body = str(b.body, 'mô tả', 10000), status = b.status === 'active' ? 'active' : 'draft'
  const images = list(b.images, 12).map(image).filter(Boolean)
  const options = list(b.options, 3).map((o: Row) => ({ name: str(o?.name, 'tên thuộc tính', 30, true), values: [...new Set(list(o?.values, 50).map((v) => str(v, 'giá trị', 40, true)))] }))
  if (new Set(options.map((o) => o.name.toLowerCase())).size !== options.length) bad('Hai thuộc tính đang trùng tên')
  if (options.some((o) => !o.values.length)) bad('Mỗi thuộc tính cần ít nhất một giá trị')
  const seen = new Set<string>(), vs = list(b.variants, 100).map((v: Row) => {
    const opts = list(v?.opts, 3).map(String), key = J(opts)
    if (opts.length !== options.length || opts.some((o, i) => !options[i].values.includes(o)) || seen.has(key)) bad('Phân loại chưa khớp với thuộc tính')
    seen.add(key)
    const price = int(v.price, 'giá bán'), compare = int(v.compare, 'giá so sánh')
    return { key, price, compare: compare > price ? compare : 0, sku: str(v.sku, 'SKU', 60), track: v.track === false || v.track === 0 ? 0 : 1, stock: int(v.stock, 'tồn kho', 0, 1e6), was: v.stock0 === undefined ? null : int(v.stock0, 'tồn kho', 0, 1e6) }
  })
  if (!vs.length) bad('Cần ít nhất một phân loại có giá')
  const handle = old && old.title === title ? old.handle : handleFor('products', s.id, title, old?.id)
  const pid = old ? (run('UPDATE products SET title=?,handle=?,body=?,status=?,images=?,options=? WHERE id=?', title, handle, body, status, J(images), J(options), old.id), old.id as number)
    : insert('INSERT INTO products(shop_id,title,handle,body,status,images,options,created_at) VALUES(?,?,?,?,?,?,?,?)', s.id, title, handle, body, status, J(images), J(options), Date.now())
  const have = new Map(all('SELECT * FROM variants WHERE product_id=?', pid).map((v) => [v.opts, v]))
  vs.forEach((v, i) => {
    const h = have.get(v.key); have.delete(v.key)
    // Khách có thể vừa mua trong lúc shop đang sửa: chỉ cộng trừ phần shop đổi, không ghi đè số kho
    if (h) run('UPDATE variants SET price=?,compare=?,sku=?,track=?,stock=max(0,?),pos=? WHERE id=?', v.price, v.compare, v.sku, v.track, v.was === null ? v.stock : h.stock + v.stock - v.was, i, h.id)
    else run('INSERT INTO variants(product_id,opts,price,compare,sku,track,stock,pos) VALUES(?,?,?,?,?,?,?,?)', pid, v.key, v.price, v.compare, v.sku, v.track, v.stock, i)
  })
  for (const h of have.values()) run('DELETE FROM variants WHERE id=?', h.id)
  if (Array.isArray(b.collections)) {
    run('DELETE FROM collection_products WHERE product_id=?', pid)
    for (const c of new Set(b.collections)) run('INSERT INTO collection_products(collection_id,product_id,pos) VALUES(?,?,?)', own('collections', s, c).id, pid, Date.now() % 1e9)
  }
  return pid
})
export const bulk = (s: Row, b: Row) => tx(() => { for (const id of list(b.ids, 200)) { const p = own('products', s, id); if (b.do === 'delete') run('DELETE FROM products WHERE id=?', p.id); else run('UPDATE products SET status=? WHERE id=?', b.do === 'active' ? 'active' : 'draft', p.id) } })

/* ---------- bộ sưu tập, trang ---------- */
export const collections = (s: Row) => all('SELECT c.*, (SELECT count(*) FROM collection_products WHERE collection_id=c.id) products FROM collections c WHERE shop_id=? ORDER BY id DESC', s.id)
export const collection = (s: Row, id: unknown) => { const c = own('collections', s, id); return { ...c, products: all('SELECT product_id id FROM collection_products WHERE collection_id=? ORDER BY pos', c.id).map((p) => p.id) } }
export const saveCollection = (s: Row, id: unknown, b: Row) => tx(() => {
  const old = id ? own('collections', s, id) : null, title = str(b.title, 'tên bộ sưu tập', 80, true), body = str(b.body, 'mô tả', 2000), img = image(b.image)
  const handle = old && old.title === title ? old.handle : handleFor('collections', s.id, title, old?.id)
  const cid = old ? (run('UPDATE collections SET title=?,handle=?,body=?,image=? WHERE id=?', title, handle, body, img, old.id), old.id as number) : insert('INSERT INTO collections(shop_id,title,handle,body,image,created_at) VALUES(?,?,?,?,?,?)', s.id, title, handle, body, img, Date.now())
  run('DELETE FROM collection_products WHERE collection_id=?', cid)
  ;[...new Set(list(b.products, 500))].forEach((p, i) => run('INSERT INTO collection_products(collection_id,product_id,pos) VALUES(?,?,?)', cid, own('products', s, p).id, i))
  return cid
})
export const pages = (s: Row) => all('SELECT * FROM pages WHERE shop_id=? ORDER BY id', s.id)
export function savePage(s: Row, id: unknown, b: Row) {
  const old = id ? own('pages', s, id) : null, title = str(b.title, 'tên trang', 100, true), body = str(b.body, 'nội dung', 30000), vis = b.visible ? 1 : 0
  const handle = old && old.title === title ? old.handle : handleFor('pages', s.id, title, old?.id)
  if (old) { run('UPDATE pages SET title=?,handle=?,body=?,visible=? WHERE id=?', title, handle, body, vis, old.id); return old.id as number }
  return insert('INSERT INTO pages(shop_id,title,handle,body,visible,created_at) VALUES(?,?,?,?,?,?)', s.id, title, handle, body, vis, Date.now())
}
export const remove = (table: 'products' | 'collections' | 'pages' | 'discounts', s: Row, id: unknown) => { run(`DELETE FROM ${table} WHERE id=?`, own(table, s, id).id) }

/* ---------- mã giảm giá ---------- */
export const discounts = (s: Row) => all('SELECT * FROM discounts WHERE shop_id=? ORDER BY id DESC', s.id)
export function saveDiscount(s: Row, id: unknown, b: Row) {
  const old = id ? own('discounts', s, id) : null, code = str(b.code, 'mã', 20, true).toUpperCase(), kind = String(b.kind)
  if (!/^[A-Z0-9]{3,20}$/.test(code)) bad('Mã gồm 3 đến 20 chữ không dấu hoặc số')
  if (!['percent', 'fixed', 'ship'].includes(kind)) bad('Chọn kiểu giảm')
  if (get('SELECT 1 FROM discounts WHERE shop_id=? AND code=? AND id<>?', s.id, code, old?.id ?? 0)) throw new Fail(409, 'Mã này đã có')
  const v = [code, kind, kind === 'ship' ? 0 : int(b.value, 'mức giảm', 1, kind === 'percent' ? 100 : 1e8), int(b.min, 'đơn tối thiểu'), int(b.max_uses, 'số lượt', 0, 1e6), int(b.ends_at, 'ngày hết hạn', 0, 4e12), b.active ? 1 : 0] as const
  if (old) { run('UPDATE discounts SET code=?,kind=?,value=?,min=?,max_uses=?,ends_at=?,active=? WHERE id=?', ...v, old.id); return old.id as number }
  return insert('INSERT INTO discounts(code,kind,value,min,max_uses,ends_at,active,shop_id,created_at) VALUES(?,?,?,?,?,?,?,?,?)', ...v, s.id, Date.now())
}

/* ---------- khách ---------- */
const SPENT = "(SELECT count(*) FROM orders WHERE customer_id=c.id AND status<>'cancelled') orders, (SELECT coalesce(sum(total),0) FROM orders WHERE customer_id=c.id AND status<>'cancelled') spent"
export const customers = (s: Row) => all(`SELECT c.*, ${SPENT} FROM customers c WHERE shop_id=? ORDER BY id DESC LIMIT 1000`, s.id)
export const customer = (s: Row, id: unknown) => { const c = own('customers', s, id); return { ...get(`SELECT c.*, ${SPENT} FROM customers c WHERE id=?`, c.id), list: all('SELECT id,no,total,status,step,paid,created_at FROM orders WHERE customer_id=? ORDER BY id DESC', c.id) } }
export const saveNote = (s: Row, id: unknown, b: Row) => run('UPDATE customers SET note=? WHERE id=?', str(b.note, 'ghi chú', 2000), own('customers', s, id).id)

/* ---------- đơn ---------- */
export const orders = (s: Row) => all('SELECT o.id,o.no,o.name,o.phone,o.total,o.pay,o.paid,o.status,o.step,o.created_at,(SELECT sum(qty) FROM order_items WHERE order_id=o.id) items FROM orders o WHERE shop_id=? ORDER BY o.id DESC LIMIT 1000', s.id)
export const orderFull = (o: Row) => ({ ...o, req: undefined, items: all('SELECT * FROM order_items WHERE order_id=?', o.id), events: all('SELECT text,created_at FROM events WHERE order_id=? ORDER BY id DESC', o.id) })
export const log = (id: number, text: string) => run('INSERT INTO events(order_id,text,created_at) VALUES(?,?,?)', id, text, Date.now())
export const actOrder = (s: Row, id: unknown, b: Row) => tx(() => {
  const o = own('orders', s, id), stop = (m: string) => { throw new Fail(409, m) }
  if (b.do !== 'note' && o.status === 'cancelled') stop('Đơn này đã huỷ')
  if (b.do === 'paid') { if (o.paid) stop('Đơn này đã ghi thu tiền'); run('UPDATE orders SET paid=1 WHERE id=?', o.id); log(o.id, `Đã nhận ${vnd(o.total)}`) }
  else if (b.do === 'ship') { if (o.step !== 'new') stop('Đơn này đã gửi hàng'); const t = str(b.tracking, 'mã vận đơn', 80); run("UPDATE orders SET step='sent',tracking=? WHERE id=?", t, o.id); log(o.id, 'Đã gửi hàng' + (t && `, mã vận đơn ${t}`)) }
  else if (b.do === 'done') { if (o.step !== 'sent') stop('Gửi hàng trước rồi mới ghi khách đã nhận'); run("UPDATE orders SET step='done' WHERE id=?", o.id); log(o.id, 'Khách đã nhận hàng') }
  else if (b.do === 'note') log(o.id, 'Ghi chú: ' + str(b.text, 'ghi chú', 1000, true))
  else if (b.do === 'cancel') {
    if (o.step !== 'new') stop('Hàng đã gửi, không huỷ được')
    run("UPDATE orders SET status='cancelled' WHERE id=?", o.id)
    for (const i of all('SELECT variant_id,qty FROM order_items WHERE order_id=? AND tracked=1', o.id)) run('UPDATE variants SET stock=stock+? WHERE id=?', i.qty, i.variant_id)
    if (o.discount_id) run('UPDATE discounts SET used=max(0,used-1) WHERE id=?', o.discount_id)
    log(o.id, 'Đã huỷ đơn, hàng trả lại kho' + (o.paid ? `. Nhớ hoàn ${vnd(o.total)} cho khách` : ''))
  } else bad('Không rõ thao tác')
  return orderFull(own('orders', s, id))
})

/* ---------- số liệu ---------- */
export function stats(s: Row, days: number) {
  const n = [7, 30, 90].includes(days) ? days : 7, today = Date.parse(day() + 'T00:00:00+07:00'), from = today - (n - 1) * 864e5
  const sum = (a: number, b: number) => get("SELECT count(*) orders, coalesce(sum(total),0) revenue FROM orders WHERE shop_id=? AND status<>'cancelled' AND created_at>=? AND created_at<?", s.id, a, b)!
  const by = new Map<string, Row>(); for (let i = 0; i < n; i++) { const d = day(from + i * 864e5); by.set(d, { day: d, revenue: 0, orders: 0, visits: 0 }) }
  for (const o of all("SELECT total,created_at FROM orders WHERE shop_id=? AND status<>'cancelled' AND created_at>=?", s.id, from)) { const d = by.get(day(o.created_at)); if (d) { d.revenue += o.total; d.orders++ } }
  for (const v of all('SELECT day,n FROM visits WHERE shop_id=? AND day>=?', s.id, day(from))) { const d = by.get(v.day); if (d) d.visits = v.n }
  const list = [...by.values()], now = sum(from, today + 864e5)
  return { days: n, ...now, visits: list.reduce((a, d) => a + d.visits, 0), before: sum(from - n * 864e5, from), daily: list,
    top: all("SELECT i.title, sum(i.qty) qty, sum(i.price*i.qty) revenue FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.shop_id=? AND o.status<>'cancelled' AND o.created_at>=? GROUP BY i.product_id,i.title ORDER BY revenue DESC LIMIT 8", s.id, from) }
}
export function home(s: Row) {
  const n = (q: string) => get(q, s.id)!.n as number, f = openShop(s)
  return { stats: stats(s, 7), today: stats(s, 7).daily.at(-1),
    todo: { new: n("SELECT count(*) n FROM orders WHERE shop_id=? AND status='open' AND step='new'"), unpaid: n("SELECT count(*) n FROM orders WHERE shop_id=? AND status='open' AND paid=0 AND step<>'new'"), out: n("SELECT count(*) n FROM variants v JOIN products p ON p.id=v.product_id WHERE p.shop_id=? AND p.status='active' AND v.track=1 AND v.stock=0") },
    setup: { product: n("SELECT count(*) n FROM products WHERE shop_id=? AND status='active'") > 0, theme: !!s.themed, ship: !!f.ship.ok, info: !!(s.phone && s.address), order: n('SELECT count(*) n FROM orders WHERE shop_id=?') > 0 } }
}
