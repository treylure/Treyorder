// Phần khách mua thấy: hàng, tính tiền, đặt đơn. Mọi con số đều tính ở máy chủ
import { all, get, insert, run, tx, type Row } from './db.ts'
import { log, openShop } from './shop.ts'
import { bad, day, email, Fail, int, list, phone, str, token, vnd } from './util.ts'

export function front(s: Row) {
  const f = openShop(s)
  return { id: s.id, slug: s.slug, name: s.name, email: s.email, phone: s.phone, address: s.address, logo: s.logo, open: s.open, theme: f.theme, menu: f.menu, pay: { cod: f.pay.cod, bank: f.pay.bank },
    collections: all("SELECT c.id,c.title,c.handle,c.body,c.image,(SELECT p.images FROM collection_products x JOIN products p ON p.id=x.product_id WHERE x.collection_id=c.id AND p.status='active' AND p.images<>'[]' ORDER BY x.pos LIMIT 1) images FROM collections c WHERE shop_id=? ORDER BY id", s.id).map(({ images, ...c }): Row => ({ ...c, image: c.image || (images ? JSON.parse(images)[0] : '') })),
    pages: all('SELECT title,handle FROM pages WHERE shop_id=? AND visible=1 ORDER BY id', s.id) }
}
const CARD = `SELECT p.id,p.title,p.handle,p.images,min(v.price) price,max(v.price) price_max,max(v.compare) compare,count(v.id) variants,min(v.id) variant_id,max(v.track=0 OR v.stock>0) in_stock`
const bare = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase()
export function shelf(s: Row, q: { collection?: string; q?: string; sort?: string }) {
  const c = q.collection ? get('SELECT id FROM collections WHERE shop_id=? AND (handle=? OR id=?)', s.id, q.collection, Number(q.collection) || 0) : null
  if (q.collection && !c) return []
  let l = c ? all(`${CARD} FROM collection_products x JOIN products p ON p.id=x.product_id JOIN variants v ON v.product_id=p.id WHERE x.collection_id=? AND p.status='active' GROUP BY p.id ORDER BY x.pos`, c.id)
    : all(`${CARD} FROM products p JOIN variants v ON v.product_id=p.id WHERE p.shop_id=? AND p.status='active' GROUP BY p.id ORDER BY p.id DESC`, s.id)
  if (q.q) { const w = bare(q.q.slice(0, 100)).split(/\s+/).filter(Boolean); l = l.filter((p) => { const t = bare(p.title); return w.every((x) => t.includes(x)) }) }
  if (q.sort === 'gia-tang') l.sort((a, b) => a.price - b.price)
  if (q.sort === 'gia-giam') l.sort((a, b) => b.price - a.price)
  if (q.sort === 'ten') l.sort((a, b) => a.title.localeCompare(b.title, 'vi'))
  return l.map((p): Row => ({ ...p, images: JSON.parse(p.images).slice(0, 2) }))
}
export function item(s: Row, handle: string, owner = false) {
  const p = get('SELECT * FROM products WHERE shop_id=? AND handle=?', s.id, handle)
  if (!p || (p.status !== 'active' && !owner)) throw new Fail(404, 'Sản phẩm này không còn bán')
  return { id: p.id, title: p.title, handle: p.handle, body: p.body, status: p.status, images: JSON.parse(p.images), options: JSON.parse(p.options),
    variants: all('SELECT id,opts,price,compare,track,stock FROM variants WHERE product_id=? ORDER BY pos', p.id).map((v) => ({ id: v.id, opts: JSON.parse(v.opts), price: v.price, compare: v.compare, left: v.track ? v.stock : 999 })),
    more: shelf(s, {}).filter((x) => x.id !== p.id).slice(0, 4) }
}

export function quote(s: Row, b: Row) {
  const want = new Map<number, number>()
  for (const i of list(b.items, 50)) { const id = int(i?.id, 'món'), qty = int(i?.qty, 'số lượng', 1, 999); want.set(id, (want.get(id) ?? 0) + qty) }
  const issues: string[] = [], lines: Row[] = []
  for (const [id, qty] of want) {
    const v = get("SELECT v.*,p.title,p.images,p.handle,p.id pid FROM variants v JOIN products p ON p.id=v.product_id WHERE v.id=? AND p.shop_id=? AND p.status='active'", id, s.id)
    if (!v) { issues.push('Một món trong giỏ không còn bán'); lines.push({ id, gone: true, qty: 0, price: 0 }); continue }
    const variant = JSON.parse(v.opts).join(' / '), left = v.track ? v.stock : 999, name = v.title + (variant && ` (${variant})`)
    if (left < qty) issues.push(left ? `${name} chỉ còn ${left}` : `${name} vừa hết hàng`)
    lines.push({ id, product_id: v.pid, title: v.title, handle: v.handle, variant, image: JSON.parse(v.images)[0] ?? '', sku: v.sku, price: v.price, compare: v.compare, qty, left, track: v.track })
  }
  const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0), f = openShop(s), area = String(b.area ?? '')
  const fit = area ? f.ship.rates.map((r: Row, i: number) => ({ ...r, i })) : [], exact = fit.filter((r: Row) => r.areas.includes(area))
  const rates = (exact.length ? exact : fit.filter((r: Row) => !r.areas.length)).map((r: Row) => ({ id: r.i, name: r.name, price: r.free_from && subtotal >= r.free_from ? 0 : r.price, free_from: r.free_from }))
  const rate = rates.find((r: Row) => r.id === b.rate) ?? rates[0] ?? null
  let discount = 0, code = '', code_error = '', discount_id: number | null = null, free = false
  const typed = String(b.code ?? '').trim().toUpperCase().slice(0, 40)
  if (typed) {
    const d = get('SELECT * FROM discounts WHERE shop_id=? AND code=?', s.id, typed)
    code_error = !d || !d.active ? 'Mã này không dùng được' : d.ends_at && d.ends_at < Date.now() ? 'Mã này đã hết hạn' : d.max_uses && d.used >= d.max_uses ? 'Mã này đã hết lượt' : subtotal < d.min ? `Mã dùng cho đơn từ ${vnd(d.min)}` : ''
    if (d && !code_error) { code = d.code; discount_id = d.id; free = d.kind === 'ship'; discount = d.kind === 'percent' ? Math.round((subtotal * d.value) / 100) : d.kind === 'fixed' ? Math.min(d.value, subtotal) : 0 }
  }
  const ship = rate ? (free ? 0 : rate.price) : 0
  return { lines, issues, subtotal, rates, rate, ship, free, discount, code, code_error, discount_id, total: subtotal - discount + ship }
}

export const placeOrder = (s: Row, b: Row) => tx(() => {
  if (!s.open) throw new Fail(409, 'Shop đang tạm nghỉ, chưa nhận đơn')
  const req = str(b.req, 'mã yêu cầu', 60, true), same = get('SELECT token FROM orders WHERE shop_id=? AND req=?', s.id, req)
  if (same) return same.token as string // bấm hai lần hoặc mạng chập chờn vẫn chỉ ra một đơn
  const name = str(b.name, 'tên người nhận', 80, true), tel = phone(b.phone), mail = email(b.email), street = str(b.street, 'địa chỉ', 200, true), area = str(b.area, 'tỉnh, thành phố', 40, true), note = str(b.note, 'ghi chú', 500)
  const q = quote(s, b), f = openShop(s), pay = String(b.pay)
  if (!q.lines.length) bad('Giỏ hàng đang trống')
  if (q.issues.length) throw new Fail(409, q.issues.join('. '))
  if (!q.rate) throw new Fail(409, 'Shop chưa giao tới khu vực này')
  if (b.code && q.code_error) throw new Fail(409, q.code_error)
  if (!['cod', 'bank'].includes(pay) || !f.pay[pay]) bad('Chọn cách trả tiền')
  if (Number(b.total) !== q.total) throw new Fail(409, `Tổng tiền vừa đổi thành ${vnd(q.total)}. Xem lại rồi đặt nhé`)
  const now = Date.now(), address = `${street}, ${area}`, t = token(16)
  for (const l of q.lines) if (l.track && !run('UPDATE variants SET stock=stock-? WHERE id=? AND stock>=?', l.qty, l.id, l.qty).changes) throw new Fail(409, `${l.title} vừa hết hàng`)
  if (q.discount_id) run('UPDATE discounts SET used=used+1 WHERE id=?', q.discount_id)
  run('INSERT INTO customers(shop_id,name,phone,email,address,created_at) VALUES(?,?,?,?,?,?) ON CONFLICT(shop_id,phone) DO UPDATE SET name=excluded.name,address=excluded.address,email=CASE WHEN excluded.email<>\'\' THEN excluded.email ELSE email END', s.id, name, tel, mail, address, now)
  const cid = get('SELECT id FROM customers WHERE shop_id=? AND phone=?', s.id, tel)!.id
  run('UPDATE shops SET order_no=order_no+1 WHERE id=?', s.id); const no = get('SELECT order_no FROM shops WHERE id=?', s.id)!.order_no
  const id = insert('INSERT INTO orders(shop_id,no,token,req,customer_id,name,phone,email,address,note,subtotal,discount,code,discount_id,ship,ship_name,total,pay,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
    s.id, no, t, req, cid, name, tel, mail, address, note, q.subtotal, q.discount, q.code, q.discount_id, q.ship, q.rate.name, q.total, pay, now)
  for (const l of q.lines) insert('INSERT INTO order_items(order_id,product_id,variant_id,title,variant,image,sku,price,qty,tracked) VALUES(?,?,?,?,?,?,?,?,?,?)', id, l.product_id, l.id, l.title, l.variant, l.image, l.sku, l.price, l.qty, l.track)
  log(id, 'Khách đặt đơn trên web')
  return t
})
export function track(s: Row, t: string) {
  const o = get('SELECT * FROM orders WHERE shop_id=? AND token=?', s.id, t); if (!o) throw new Fail(404, 'Không tìm thấy đơn này')
  const p = openShop(s).pay
  return { no: o.no, name: o.name, phone: o.phone, address: o.address, subtotal: o.subtotal, discount: o.discount, code: o.code, ship: o.ship, ship_name: o.ship_name, total: o.total, pay: o.pay, paid: o.paid, status: o.status, step: o.step, tracking: o.tracking, created_at: o.created_at,
    items: all('SELECT title,variant,image,price,qty FROM order_items WHERE order_id=?', o.id), bank: o.pay === 'bank' && !o.paid ? { name: p.bank_name, no: p.bank_no, owner: p.bank_owner } : null }
}
export const visit = (s: Row) => run('INSERT INTO visits(shop_id,day,n) VALUES(?,?,1) ON CONFLICT(shop_id,day) DO UPDATE SET n=n+1', s.id, day())
