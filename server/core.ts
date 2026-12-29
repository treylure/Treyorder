// Nghiệp vụ bán hàng. Cả API lẫn AI agent đều gọi vào đây, nên luật chỉ viết một lần.
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { all, get, run, tx, type Row } from './db.ts'

export class Fail extends Error {
  status: 400 | 401 | 403 | 404 | 409 | 429
  constructor(message: string, status: Fail['status'] = 400) {
    super(message)
    this.status = status
  }
}

export const vnd = (n: number) => n.toLocaleString('vi-VN') + 'đ'
export const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim()

/* ---------- kiểm tra dữ liệu vào ---------- */
export function str(v: unknown, label: string, max: number, min = 1): string {
  const s = typeof v === 'string' ? v.trim() : ''
  if (s.length < min) throw new Fail(`Bạn chưa nhập ${label}`)
  if (s.length > max) throw new Fail(`${label} dài quá ${max} ký tự`)
  return s
}
export function int(v: unknown, label: string, min: number, max: number): number {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v
  if (typeof n !== 'number' || !Number.isInteger(n) || n < min || n > max)
    throw new Fail(`${label} phải là số từ ${min.toLocaleString('vi-VN')} đến ${max.toLocaleString('vi-VN')}`)
  return n
}
export function oneOf<T extends string>(v: unknown, label: string, list: readonly T[]): T {
  if (!list.includes(v as T)) throw new Fail(`${label} không hợp lệ`)
  return v as T
}
const phoneOf = (v: unknown) => {
  const p = String(v ?? '').replace(/[\s.-]/g, '')
  if (!/^0\d{9}$/.test(p)) throw new Fail('Số điện thoại gồm 10 số và bắt đầu bằng 0')
  return p
}

/* ---------- tài khoản ---------- */
export const hash = (pw: string, salt = randomBytes(16).toString('hex')) => `${salt}:${scryptSync(pw, salt, 32).toString('hex')}`
const check = (pw: string, stored: string) => {
  const [salt, h] = stored.split(':')
  return timingSafeEqual(scryptSync(pw, salt, 32), Buffer.from(h, 'hex'))
}
export function register(b: Row): number {
  const phone = phoneOf(b.phone)
  const name = str(b.name, 'tên', 60)
  const pass = str(b.password, 'mật khẩu', 100)
  if (pass.length < 8) throw new Fail('Mật khẩu cần ít nhất 8 ký tự')
  if (b.agree !== true) throw new Fail('Bạn cần đọc và đồng ý quy chế, chính sách bảo mật trước khi tạo tài khoản')
  if (get('SELECT 1 FROM users WHERE phone=?', phone)) throw new Fail('Số điện thoại này đã có tài khoản, hãy đăng nhập', 409)
  return run('INSERT INTO users (phone,name,pass,created_at,agreed_at) VALUES (?,?,?,?,?)', phone, name, hash(pass), Date.now(), Date.now()).id
}
export const checkPassword = (id: number, pw: string) => { const u = get('SELECT pass FROM users WHERE id=?', id); return !!u && check(pw, u.pass) }
const dummy = hash('khong-ai-dung')
export function login(b: Row): number {
  const phone = phoneOf(b.phone)
  const u = get('SELECT id,pass FROM users WHERE phone=?', phone)
  if (!check(String(b.password ?? ''), u?.pass ?? dummy) || !u) throw new Fail('Số điện thoại hoặc mật khẩu chưa đúng', 401)
  return u.id
}

/* ---------- shop ---------- */
export const KINDS = ['food', 'fashion', 'grocery', 'craft'] as const
export const FONTS = ['bungee', 'pacifico', 'paytone', 'lobster'] as const
const color = (v: unknown) => {
  if (!/^#[0-9a-f]{6}$/i.test(String(v))) throw new Fail('Màu biển hiệu không hợp lệ')
  return String(v)
}
const SHOP_SELECT = `SELECT s.*,
  (SELECT ROUND(AVG(r.stars),1) FROM reviews r JOIN products p ON p.id=r.product_id WHERE p.shop_id=s.id) AS rating,
  (SELECT COUNT(*) FROM reviews r JOIN products p ON p.id=r.product_id WHERE p.shop_id=s.id) AS rating_count,
  (SELECT id FROM lives l WHERE l.shop_id=s.id AND l.status='live') AS live_id
  FROM shops s`
export const shops = () => all(`${SHOP_SELECT} WHERE s.closed=0 ORDER BY live_id IS NULL, s.is_open DESC, s.id`)
export const shopBySlug = (slug: string) => get(`${SHOP_SELECT} WHERE s.slug=?`, slug) ?? get(`${SHOP_SELECT} WHERE s.id=(SELECT shop_id FROM old_slugs WHERE slug=?)`, slug)

/* Tên cửa hàng dùng làm tên miền phụ: chữ thường, số, gạch nối, theo quy tắc của tên miền */
const RESERVED = new Set('www api app admin quan-tri mail email smtp imap pop ftp ns ns1 ns2 mx cdn static assets img images uploads media blog help support ho-tro status dev test staging demo beta shop shops store cua-hang ban-hang seller login dang-nhap dang-ky account tai-khoan pay payment thanh-toan checkout treyorder localhost root webmail autoconfig autodiscover'.split(' '))
export const slugify = (s: string) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-$/, '')
export function slugProblem(slug: string, shopId?: number): string {
  if (slug.length < 3) return 'Tên cửa hàng cần ít nhất 3 chữ hoặc số'
  if (slug.startsWith('xn--') || RESERVED.has(slug)) return 'Tên này sàn giữ lại, bạn chọn tên khác nhé'
  if (get('SELECT 1 FROM shops WHERE slug=? AND id!=?', slug, shopId ?? 0) || get('SELECT 1 FROM old_slugs WHERE slug=? AND shop_id!=?', slug, shopId ?? 0)) return 'Tên này đã có shop dùng'
  return ''
}
export function setSlug(shopId: number, slug: string) {
  const old = get('SELECT slug FROM shops WHERE id=?', shopId)!.slug
  if (old === slug) return
  if (get('SELECT COUNT(*) AS n FROM old_slugs WHERE shop_id=?', shopId)!.n >= 5 && !get('SELECT 1 FROM old_slugs WHERE slug=?', slug)) throw new Fail('Shop đã đổi tên miền 5 lần. Liên hệ sàn nếu cần đổi nữa', 409)
  run('DELETE FROM old_slugs WHERE slug=?', slug)
  run('INSERT OR IGNORE INTO old_slugs (slug,shop_id) VALUES (?,?)', old, shopId)
  run('UPDATE shops SET slug=? WHERE id=?', slug, shopId)
}
export const shopOf = (userId: number | null) => (userId ? get(`${SHOP_SELECT} WHERE s.owner_id=?`, userId) : undefined)

/** Ảnh shop tải lên, hoặc ảnh mẫu đi kèm mã nguồn */
export function imageOf(v: unknown) {
  const s = String(v ?? '')
  if (s && !/^\/(uploads\/[a-f0-9]{32}\.(png|jpg|webp)|photos\/[a-z-]+\.webp)$/.test(s)) throw new Fail('Ảnh không hợp lệ')
  return s
}
const taxOf = (v: unknown) => { const t = String(v ?? '').trim(); if (t && !/^\d{10}(-?\d{3})?$|^\d{12}$/.test(t)) throw new Fail('Mã số thuế gồm 10, 12 hoặc 13 số'); return t }
function shopFields(b: Row) {
  return [
    str(b.name, 'tên shop', 40), oneOf(b.kind, 'Ngành hàng', KINDS), str(b.slogan ?? '', 'câu giới thiệu', 90, 0),
    str(b.address ?? '', 'địa chỉ', 160, 0), str(b.hours ?? '', 'giờ mở cửa', 40, 0),
    color(b.sign_bg), color(b.sign_fg), oneOf(b.sign_font, 'Kiểu chữ', FONTS),
    int(b.ship_fee ?? 15000, 'Phí giao hàng', 0, 1_000_000), int(b.free_ship_min ?? 0, 'Mức miễn phí giao', 0, 100_000_000), imageOf(b.cover), imageOf(b.logo),
    // Pháp luật buộc công khai người bán là ai, ở đâu
    str(b.legal_name, 'tên hộ kinh doanh hoặc họ tên người bán', 120), str(b.legal_address, 'địa chỉ đăng ký', 200), taxOf(b.tax_code), str(b.lead, 'thời gian giao hàng', 60),
  ]
}
export function openShop(userId: number, b: Row) {
  if (shopOf(userId)) throw new Fail('Tài khoản này đã có shop', 409)
  const f = shopFields(b)
  let slug = slugify(String(b.slug ?? ''))
  if (slug) { const p = slugProblem(slug); if (p) throw new Fail(p, 409) } else {
    const name = slugify(String(f[0])), base = name.length < 3 || RESERVED.has(name) ? `shop-${name || 'moi'}` : name
    slug = base
    for (let i = 2; slugProblem(slug); i++) slug = `${base}-${i}`
  }
  run(`INSERT INTO shops (name,kind,slogan,address,hours,sign_bg,sign_fg,sign_font,ship_fee,free_ship_min,cover,logo,legal_name,legal_address,tax_code,lead,owner_id,slug,created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, ...f, userId, slug, Date.now())
  return shopOf(userId)!
}
export function updateShop(shopId: number, b: Row) {
  run(`UPDATE shops SET name=?,kind=?,slogan=?,address=?,hours=?,sign_bg=?,sign_fg=?,sign_font=?,ship_fee=?,free_ship_min=?,cover=?,logo=?,legal_name=?,legal_address=?,tax_code=?,lead=?,is_open=? WHERE id=?`,
    ...shopFields(b), b.is_open ? 1 : 0, shopId)
}

/* ---------- sản phẩm ---------- */
const PRODUCT_SELECT = `SELECT p.*, s.name AS shop_name, s.slug AS shop_slug, s.is_open AS shop_open, s.kind AS shop_kind,
  (SELECT MIN(price) FROM variants v WHERE v.product_id=p.id AND v.active=1) AS price,
  (SELECT MAX(price) FROM variants v WHERE v.product_id=p.id AND v.active=1) AS price_max,
  (SELECT COALESCE(SUM(stock),0) FROM variants v WHERE v.product_id=p.id AND v.active=1) AS stock,
  (SELECT ROUND(AVG(stars),1) FROM reviews r WHERE r.product_id=p.id) AS rating,
  (SELECT COUNT(*) FROM reviews r WHERE r.product_id=p.id) AS rating_count,
  (SELECT COALESCE(SUM(i.qty),0) FROM order_items i JOIN orders o ON o.id=i.order_id WHERE i.product_id=p.id AND o.status='done') AS sold
  FROM products p JOIN shops s ON s.id=p.shop_id`
const variantsOf = (id: number) => all('SELECT id,name,price,stock FROM variants WHERE product_id=? AND active=1 ORDER BY id', id)
const withVariants = (p: Row) => ({ ...p, variants: variantsOf(p.id) }) as Row

export const productsOfShop = (shopId: number, includeHidden = false) =>
  all(`${PRODUCT_SELECT} WHERE p.shop_id=? ${includeHidden ? '' : "AND p.active=1 AND p.review='ok'"} ORDER BY p.id`, shopId).map(withVariants)
export function product(id: number) {
  const p = get(`${PRODUCT_SELECT} WHERE p.id=? AND p.active=1 AND p.review='ok'`, id)
  if (!p) throw new Fail('Không tìm thấy sản phẩm này', 404)
  return withVariants(p)
}

const STOP = new Set('toi minh em anh chi ban cho lay mua dat them tim kiem muon can co mot cai chiec phan to dia ly nao gi khong a oi nhe nha voi va hay giup duoi tren tu den gia re khoang vao gio hang duoc di la the ban nhung cac nay do san pham mon shop o ngon dep'.split(' '))
export const words = (q: string) =>
  norm(q).replace(/\d+\s*(k|nghin|ngan|dong|d|kg|cm)\b|1m\d+/g, ' ').split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w) && !/^\d+$/.test(w))
export function search(o: { q?: string; kind?: string; max?: number; sort?: string; shop?: number } = {}) {
  let list = all(`${PRODUCT_SELECT} WHERE p.active=1 AND p.review='ok'`).filter((p) => p.price != null)
  if (o.shop) list = list.filter((p) => p.shop_id === o.shop)
  if (o.kind) list = list.filter((p) => p.shop_kind === o.kind)
  if (o.max) list = list.filter((p) => p.price <= o.max!)
  const ws = words(o.q ?? '')
  if (o.q && ws.length) {
    const score = (p: Row) => {
      const name = ` ${norm(p.name)} `, rest = ` ${norm(`${p.category} ${p.shop_name} ${p.description}`)} `
      return ws.reduce((s, w) => s + (name.includes(` ${w} `) ? 4 : rest.includes(` ${w} `) ? 1 : 0), 0)
    }
    const scored = list.map((p) => [score(p), p] as const).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0])
    const top = scored[0]?.[0] ?? 0
    list = scored.filter(([s]) => s >= top / 2).map(([, p]) => p)
  }
  if (o.sort === 'price') list.sort((a, b) => a.price - b.price)
  if (o.sort === 'rating') list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
  if (o.sort === 'sold') list.sort((a, b) => b.sold - a.sold)
  return list.map(withVariants)
}

// Lọc trước khi hiện; quản trị còn xem lại từng món. Thêm từ khoá theo khuyến cáo của cơ quan quản lý qua BANNED_WORDS
const BANNED = ['thuoc la', 'thuoc lao', 'xi ga', 'vape', 'pod chill', 'ma tuy', 'can sa', 'thuoc lac', 'bong cuoi', 'shisha', 'phao no', 'phao hoa no', 'thuoc no', 'khau sung', 'sung san', 'sung hoi', 'dan duoc', 'dao gam', 'kiem nhat', 'nga voi', 'sung te giac', 'vay te te', 'thuoc ke don', 'thuoc khang sinh', 'thuoc pha thai', 'tien gia', 'super fake', 'hang fake', 'hang nhai', 'rep 1:1', ...(process.env.BANNED_WORDS ?? '').split(',').map(norm).filter(Boolean)]
export function checkGoods(text: string) {
  const t = ` ${norm(text).replace(/[^a-z0-9:]+/g, ' ')} `, bad = BANNED.find((w) => t.includes(` ${w} `))
  if (bad) throw new Fail(`Mặt hàng này có từ "${bad}", thuộc nhóm hàng cấm, hàng giả hoặc cần giấy phép riêng nên không đăng được. Nếu bị chặn nhầm, gửi phản ánh cho sàn`)
}
/** Có quản trị thì hàng mới phải được duyệt rồi mới hiện */
export const PREVIEW = !!process.env.ADMIN_PHONES
export function saveProduct(shopId: number, b: Row, id?: number): number {
  const name = str(b.name, 'tên sản phẩm', 80), category = str(b.category, 'nhóm hàng', 40)
  const description = str(b.description ?? '', 'mô tả', 1500, 0)
  const image = imageOf(b.image)
  checkGoods(`${name} ${category} ${description}`)
  if (!Array.isArray(b.variants) || !b.variants.length) throw new Fail('Cần ít nhất một phân loại có giá')
  if (b.variants.length > 30) throw new Fail('Tối đa 30 phân loại')
  const vs = b.variants.map((v: Row) => ({
    id: v.id ? int(v.id, 'Mã phân loại', 1, 1e12) : 0, name: str(v.name || 'Mặc định', 'tên phân loại', 40),
    price: int(v.price, 'Giá', 1000, 1_000_000_000), stock: int(v.stock, 'Tồn kho', 0, 1_000_000),
  }))
  return tx(() => {
    if (id) {
      // Đổi tên, mô tả hay ảnh thì quản trị xem lại; chỉ đổi giá, tồn kho thì không
      const old = get('SELECT name,category,description,image FROM products WHERE id=? AND shop_id=?', id, shopId)
      if (PREVIEW && old && (old.name !== name || old.category !== category || old.description !== description || old.image !== image)) run("UPDATE products SET review='wait' WHERE id=?", id)
      if (!run('UPDATE products SET name=?,category=?,description=?,image=?,active=? WHERE id=? AND shop_id=?',
        name, category, description, image, b.active === false || b.active === 0 ? 0 : 1, id, shopId).changes) throw new Fail('Không tìm thấy sản phẩm', 404)
    } else {
      id = run('INSERT INTO products (shop_id,name,category,description,image,review,created_at) VALUES (?,?,?,?,?,?,?)',
        shopId, name, category, description, image, PREVIEW ? 'wait' : 'ok', Date.now()).id
    }
    run('UPDATE variants SET active=0 WHERE product_id=?', id)
    for (const v of vs) {
      if (v.id) {
        if (!run('UPDATE variants SET name=?,price=?,stock=?,active=1 WHERE id=? AND product_id=?', v.name, v.price, v.stock, v.id, id).changes)
          throw new Fail('Phân loại không thuộc sản phẩm này')
      } else run('INSERT INTO variants (product_id,name,price,stock) VALUES (?,?,?,?)', id, v.name, v.price, v.stock)
    }
    return id
  })
}
export function ownVariant(shopId: number, variantId: number) {
  const v = get(`SELECT v.*, p.name AS product_name FROM variants v JOIN products p ON p.id=v.product_id WHERE v.id=? AND p.shop_id=? AND v.active=1`, variantId, shopId)
  if (!v) throw new Fail('Không tìm thấy phân loại này trong shop của bạn', 404)
  return v
}

/* ---------- voucher ---------- */
const isLive = (shopId: number) => !!get("SELECT 1 FROM lives WHERE shop_id=? AND status='live'", shopId)
const usedCount = (id: number) => get("SELECT COUNT(*) AS n FROM orders WHERE voucher_id=? AND status!='cancelled'", id)!.n as number
export function voucherText(v: Row) {
  const main = v.kind === 'ship' ? 'Miễn phí giao hàng' : v.kind === 'percent' ? `Giảm ${v.value}%` : `Giảm ${vnd(v.value)}`
  return main + (v.kind === 'percent' && v.max_discount ? `, tối đa ${vnd(v.max_discount)}` : '')
}
const decorate = (v: Row) => ({ ...v, text: voucherText(v), left: Math.max(0, v.quantity - usedCount(v.id)) }) as Row
/** shopId undefined: tất cả voucher đang chạy. Có shopId: voucher của shop đó và của sàn. */
export const vouchers = (shopId?: number) =>
  all(`SELECT v.*, s.name AS shop_name, s.slug AS shop_slug FROM vouchers v LEFT JOIN shops s ON s.id=v.shop_id
    WHERE v.active=1 AND v.ends_at>? ORDER BY v.shop_id IS NOT NULL, v.id`, Date.now())
    .filter((v) => shopId === undefined || v.shop_id === null || v.shop_id === shopId).map(decorate).filter((v) => v.left > 0)
export const shopVouchers = (shopId: number) => all('SELECT * FROM vouchers WHERE shop_id=? ORDER BY id DESC', shopId).map(decorate)

export function voucherInput(b: Row) {
  const kind = oneOf(b.kind, 'Loại voucher', ['percent', 'amount', 'ship'] as const)
  const code = str(b.code, 'mã voucher', 16).toUpperCase()
  if (!/^[A-Z0-9]{4,16}$/.test(code)) throw new Fail('Mã gồm 4 đến 16 chữ cái không dấu hoặc số')
  return {
    code, kind,
    value: kind === 'ship' ? 0 : kind === 'percent' ? int(b.value, 'Phần trăm giảm', 1, 50) : int(b.value, 'Số tiền giảm', 1000, 10_000_000),
    max_discount: int(b.max_discount ?? 0, 'Giảm tối đa', 0, 10_000_000), min_spend: int(b.min_spend ?? 0, 'Đơn tối thiểu', 0, 100_000_000),
    quantity: int(b.quantity ?? 50, 'Số lượng', 1, 100_000), live_only: b.live_only ? 1 : 0, days: int(b.days ?? 7, 'Số ngày', 1, 365),
  }
}
export function createVoucher(shopId: number, b: Row) {
  const v = voucherInput(b)
  if (get('SELECT 1 FROM vouchers WHERE code=?', v.code)) throw new Fail(`Mã ${v.code} đã có người dùng, hãy đổi mã khác`, 409)
  return run(`INSERT INTO vouchers (shop_id,code,kind,value,max_discount,min_spend,quantity,live_only,ends_at) VALUES (?,?,?,?,?,?,?,?,?)`,
    shopId, v.code, v.kind, v.value, v.max_discount, v.min_spend, v.quantity, v.live_only, Date.now() + v.days * 864e5).id
}
function applyVoucher(v: Row, o: { shopId: number; subtotal: number; ship: number; userId: number | null }) {
  const no = (reason: string) => ({ ok: false, discount: 0, reason })
  if (!v.active || v.ends_at <= Date.now()) return no('Voucher đã hết hạn')
  if (v.shop_id !== null && v.shop_id !== o.shopId) return no('Voucher của shop khác')
  if (v.quantity - usedCount(v.id) <= 0) return no('Voucher đã hết lượt')
  if (v.live_only && !isLive(o.shopId)) return no('Chỉ dùng khi shop đang live')
  if (o.subtotal < v.min_spend) return no(`Mua thêm ${vnd(v.min_spend - o.subtotal)} để dùng`)
  if (o.userId && get("SELECT 1 FROM orders WHERE voucher_id=? AND user_id=? AND status!='cancelled'", v.id, o.userId)) return no('Bạn đã dùng voucher này')
  if (v.kind === 'ship') return o.ship > 0 ? { ok: true, discount: o.ship, reason: '' } : no('Đơn này đã miễn phí giao')
  let d = v.kind === 'percent' ? Math.floor((o.subtotal * v.value) / 100) : v.value
  if (v.max_discount) d = Math.min(d, v.max_discount)
  // Mức giảm khuyến mại không quá 50% giá hàng (Nghị định 81/2018/NĐ-CP)
  return { ok: true, discount: Math.min(d, Math.floor(o.subtotal / 2)), reason: '' }
}

/* ---------- giỏ hàng và đặt đơn ---------- */
export function addToCart(sid: string, b: Row) {
  const vid = int(b.variant_id, 'Mã phân loại', 1, 1e12), qty = int(b.qty ?? 1, 'Số lượng', 1, 999)
  const note = str(b.note ?? '', 'ghi chú', 120, 0)
  const v = get(`SELECT v.stock, v.name, p.name AS product_name, s.id AS shop_id, s.name AS shop_name, s.is_open FROM variants v JOIN products p ON p.id=v.product_id JOIN shops s ON s.id=p.shop_id
    WHERE v.id=? AND v.active=1 AND p.active=1 AND p.review='ok'`, vid)
  if (!v) throw new Fail('Sản phẩm này không còn bán', 404)
  if (!v.is_open) throw new Fail(`${v.shop_name} đang đóng cửa`, 409)
  const had = get('SELECT COALESCE(SUM(qty),0) AS n FROM cart WHERE sid=? AND variant_id=?', sid, vid)!.n
  if (had + qty > v.stock) throw new Fail(v.stock ? `Chỉ còn ${v.stock} ${v.product_name} (${v.name})${had ? `, giỏ của bạn đã có ${had}` : ''}` : `${v.product_name} (${v.name}) đã hết hàng`, 409)
  const live = b.live_id ? get("SELECT id FROM lives WHERE id=? AND shop_id=? AND status='live'", int(b.live_id, 'Mã live', 1, 1e12), v.shop_id) : undefined
  run(`INSERT INTO cart (sid,variant_id,qty,note,live_id) VALUES (?,?,?,?,?)
    ON CONFLICT (sid,variant_id,note) DO UPDATE SET qty=qty+excluded.qty, live_id=COALESCE(excluded.live_id,live_id)`, sid, vid, qty, note, live?.id ?? null)
  return v
}
export function setCartQty(sid: string, id: number, qty: number) {
  if (qty <= 0) return void run('DELETE FROM cart WHERE id=? AND sid=?', id, sid)
  const v = get('SELECT v.stock FROM cart c JOIN variants v ON v.id=c.variant_id WHERE c.id=? AND c.sid=?', id, sid)
  if (!v) throw new Fail('Món này không còn trong giỏ', 404)
  if (qty > v.stock) throw new Fail(`Chỉ còn ${v.stock} sản phẩm`, 409)
  run('UPDATE cart SET qty=? WHERE id=? AND sid=?', qty, id, sid)
}

/** Có only thì chỉ tính món của shop đó: khách đang đứng trong cửa hàng riêng */
export function quote(sid: string, userId: number | null, codes: Record<string, string> = {}, only?: number) {
  const rows = all(`SELECT c.id,c.qty,c.note,c.live_id,v.id AS variant_id,v.name AS variant_name,v.price,v.stock,v.active AS v_active,
      p.id AS product_id,p.name AS product_name,p.art,p.image,(p.active=1 AND p.review='ok') AS p_active,
      s.id AS shop_id,s.name AS shop_name,s.slug AS shop_slug,s.ship_fee,s.free_ship_min,s.is_open,s.lead,s.legal_name
    FROM cart c JOIN variants v ON v.id=c.variant_id JOIN products p ON p.id=v.product_id JOIN shops s ON s.id=p.shop_id WHERE c.sid=? ORDER BY s.id,c.id`, sid).filter((r) => !only || r.shop_id === only)
  const byShop = new Map<number, Row[]>()
  for (const r of rows) byShop.set(r.shop_id, [...(byShop.get(r.shop_id) ?? []), r])
  const takenPlatform = new Set<number>()
  const groups = [...byShop.values()].map((items) => {
    const s = items[0]
    const subtotal = items.reduce((t, i) => t + i.price * i.qty, 0)
    const ship = s.free_ship_min && subtotal >= s.free_ship_min ? 0 : s.ship_fee
    const ctx = { shopId: s.shop_id, subtotal, ship, userId }
    const options = vouchers(s.shop_id).map((v) => ({ ...v, ...applyVoucher(v, ctx) }) as Row)
    const code = String(codes[s.shop_id] ?? '').trim().toUpperCase()
    let discount = 0, voucher: Row | null = null, voucherError = ''
    if (code) {
      const v = get('SELECT * FROM vouchers WHERE code=?', code)
      const r = v ? applyVoucher(v, ctx) : { ok: false, discount: 0, reason: `Không có mã ${code}` }
      // Mỗi khách dùng một voucher một lần, nên voucher sàn không áp cho hai shop trong cùng lượt đặt
      if (v && r.ok && takenPlatform.has(v.id)) voucherError = 'Voucher này đang dùng cho shop khác trong giỏ'
      else if (v && r.ok) { discount = r.discount; voucher = { id: v.id, code: v.code, text: voucherText(v) }; if (v.shop_id === null) takenPlatform.add(v.id) }
      else voucherError = r.reason
    }
    const problem = !s.is_open ? 'Shop đang đóng cửa'
      : items.map((i) => !i.v_active || !i.p_active ? `${i.product_name} không còn bán` : i.stock < i.qty ? `${i.product_name} chỉ còn ${i.stock}` : '').find(Boolean) ?? ''
    return { shop_id: s.shop_id, shop_name: s.shop_name, shop_slug: s.shop_slug, lead: s.lead, legal_name: s.legal_name, items, subtotal, ship, discount, total: subtotal + ship - discount, voucher, voucherError, options, problem }
  })
  return { groups, count: rows.reduce((n, r) => n + r.qty, 0), total: groups.reduce((t, g) => t + g.total, 0) }
}

export function placeOrder(sid: string, userId: number, b: Row) {
  const name = str(b.name, 'tên người nhận', 60), phone = phoneOf(b.phone), address = str(b.address, 'địa chỉ giao hàng', 200)
  const pay = oneOf(b.pay ?? 'cod', 'Cách thanh toán', ['cod', 'transfer'] as const)
  if (b.agree !== true) throw new Fail('Bạn cần xem lại đơn và đồng ý điều kiện mua bán trước khi đặt')
  const only = b.shop_id ? int(b.shop_id, 'Mã shop', 1, 1e12) : undefined
  return tx(() => {
    const q = quote(sid, userId, b.vouchers ?? {}, only)
    if (!q.groups.length) throw new Fail('Giỏ hàng đang trống')
    const bad = q.groups.find((g) => g.problem || g.voucherError)
    if (bad) throw new Fail(`${bad.shop_name}: ${bad.problem || bad.voucherError}`, 409)
    // Giá có thể đổi sau lúc khách xem. Không âm thầm thu số tiền khác.
    if (b.expected_total != null && b.expected_total !== q.total) throw new Fail(`Tổng tiền vừa đổi thành ${vnd(q.total)}. Xem lại rồi đặt nhé`, 409)
    const ids = q.groups.map((g) => {
      const o = run(`INSERT INTO orders (user_id,shop_id,name,phone,address,pay,subtotal,discount,ship,total,voucher_id,live_id,lead,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        userId, g.shop_id, name, phone, address, pay, g.subtotal, g.discount, g.ship, g.total, g.voucher?.id ?? null, g.items.find((i) => i.live_id)?.live_id ?? null, g.lead, Date.now()).id
      for (const i of g.items) {
        if (!run('UPDATE variants SET stock=stock-? WHERE id=? AND stock>=?', i.qty, i.variant_id, i.qty).changes) throw new Fail(`${i.product_name} vừa hết hàng`, 409)
        run('INSERT INTO order_items (order_id,product_id,variant_id,product_name,variant_name,price,qty,note) VALUES (?,?,?,?,?,?,?,?)',
          o, i.product_id, i.variant_id, i.product_name, i.variant_name, i.price, i.qty, i.note)
      }
      return o
    })
    for (const g of q.groups) for (const i of g.items) run('DELETE FROM cart WHERE id=? AND sid=?', i.id, sid)
    run('UPDATE users SET address=? WHERE id=?', address, userId)
    return { ids, total: q.total }
  })
}

/* ---------- đơn hàng ---------- */
export const STATUS: Record<string, string> = { new: 'Chờ xác nhận', confirmed: 'Đang chuẩn bị', shipping: 'Đang giao', done: 'Đã nhận', cancelled: 'Đã huỷ' }
const NEXT: Record<string, string[]> = { new: ['confirmed', 'cancelled'], confirmed: ['shipping', 'cancelled'], shipping: ['done'] }
const withItems = (o: Row) => ({
  ...o, status_text: STATUS[o.status],
  items: all(`SELECT i.*, p.art, p.image, r.stars, r.body AS review FROM order_items i LEFT JOIN products p ON p.id=i.product_id LEFT JOIN reviews r ON r.order_item_id=i.id WHERE i.order_id=?`, o.id),
}) as Row
export const ordersOfUser = (uid: number) =>
  all('SELECT o.*, s.name AS shop_name, s.slug AS shop_slug FROM orders o JOIN shops s ON s.id=o.shop_id WHERE o.user_id=? ORDER BY o.id DESC', uid).map(withItems)
export const ordersOfShop = (shopId: number, status = '', max = 200) =>
  all(`SELECT * FROM orders WHERE shop_id=? ${status ? 'AND status=?' : ''} ORDER BY id DESC LIMIT ?`, ...(status ? [shopId, status, max] : [shopId, max])).map(withItems)
export function moveOrder(id: number, to: string, who: { userId?: number; shopId?: number }) {
  return tx(() => {
    const o = get('SELECT * FROM orders WHERE id=?', id)
    if (!o || (who.shopId ? o.shop_id !== who.shopId : o.user_id !== who.userId)) throw new Fail('Không tìm thấy đơn này', 404)
    const allowed = who.shopId ? NEXT[o.status] ?? [] : o.status === 'new' ? ['cancelled'] : o.status === 'shipping' ? ['done'] : []
    if (!allowed.includes(to)) throw new Fail(`Đơn đang ở trạng thái "${STATUS[o.status]}", không chuyển được`, 409)
    run('UPDATE orders SET status=? WHERE id=?', to, id)
    if (to === 'cancelled') for (const i of all('SELECT variant_id,qty FROM order_items WHERE order_id=?', id)) run('UPDATE variants SET stock=stock+? WHERE id=?', i.qty, i.variant_id)
  })
}

/* ---------- đánh giá ---------- */
export const maskName = (n: string) => n.split(' ').map((w, i, a) => (i === a.length - 1 ? w : w[0] + '.')).join(' ')
export const reviewsOfProduct = (pid: number) =>
  all(`SELECT r.id,r.stars,r.body,r.reply,r.created_at,u.name,i.variant_name FROM reviews r JOIN users u ON u.id=r.user_id JOIN order_items i ON i.id=r.order_item_id WHERE r.product_id=? ORDER BY r.id DESC LIMIT 200`, pid)
    .map((r) => ({ ...r, name: maskName(r.name) }))
export const reviewsOfShop = (shopId: number, unanswered = false) =>
  all(`SELECT r.*, p.name AS product_name, u.name FROM reviews r JOIN products p ON p.id=r.product_id JOIN users u ON u.id=r.user_id WHERE p.shop_id=? ${unanswered ? "AND r.reply=''" : ''} ORDER BY r.id DESC LIMIT 200`, shopId)
    .map((r) => ({ ...r, name: maskName(r.name) }) as Row)
export function review(userId: number, b: Row) {
  const itemId = int(b.order_item_id, 'Mã món', 1, 1e12), stars = int(b.stars, 'Số sao', 1, 5), body = str(b.body ?? '', 'nhận xét', 600, 0)
  const i = get('SELECT i.product_id,o.user_id,o.status FROM order_items i JOIN orders o ON o.id=i.order_id WHERE i.id=?', itemId)
  if (!i || i.user_id !== userId) throw new Fail('Không tìm thấy món này trong đơn của bạn', 404)
  if (i.status !== 'done') throw new Fail('Nhận hàng xong bạn mới đánh giá được', 409)
  if (get('SELECT 1 FROM reviews WHERE order_item_id=?', itemId)) throw new Fail('Bạn đã đánh giá món này rồi', 409)
  run('INSERT INTO reviews (order_item_id,product_id,user_id,stars,body,created_at) VALUES (?,?,?,?,?,?)', itemId, i.product_id, userId, stars, body, Date.now())
}
export function replyReview(shopId: number, id: number, text: unknown) {
  const reply = str(text, 'câu trả lời', 500)
  if (!run('UPDATE reviews SET reply=? WHERE id=? AND product_id IN (SELECT id FROM products WHERE shop_id=?)', reply, id, shopId).changes) throw new Fail('Không tìm thấy đánh giá này', 404)
}

/* ---------- số liệu shop ---------- */
export function stats(shopId: number, days = 7) {
  const dayStart = new Date(Date.now() + 7 * 36e5); dayStart.setUTCHours(0, 0, 0, 0)
  const today = dayStart.getTime() - 7 * 36e5 // 0 giờ theo giờ Việt Nam
  const from = today - (days - 1) * 864e5
  const orders = all("SELECT total,ship,created_at,live_id FROM orders WHERE shop_id=? AND status!='cancelled' AND created_at>=?", shopId, from)
  const daily = Array.from({ length: days }, (_, d) => {
    const a = from + d * 864e5, inDay = orders.filter((o) => o.created_at >= a && o.created_at < a + 864e5)
    return { day: a, revenue: inDay.reduce((t, o) => t + o.total, 0), orders: inDay.length }
  })
  return {
    days, daily, revenue: daily.reduce((t, d) => t + d.revenue, 0), orders: orders.length, today: daily.at(-1)!,
    live_orders: orders.filter((o) => o.live_id).length,
    pending: get("SELECT COUNT(*) AS n FROM orders WHERE shop_id=? AND status='new'", shopId)!.n as number,
    unanswered: reviewsOfShop(shopId, true).length,
    top: all(`SELECT i.product_name AS name, SUM(i.qty) AS qty, SUM(i.qty*i.price) AS revenue FROM order_items i JOIN orders o ON o.id=i.order_id
      WHERE o.shop_id=? AND o.status!='cancelled' AND o.created_at>=? GROUP BY i.product_id ORDER BY revenue DESC LIMIT 5`, shopId, from),
    low: lowStock(shopId),
  }
}
export const lowStock = (shopId: number) =>
  all(`SELECT v.id AS variant_id,v.name AS variant_name,v.stock,p.id AS product_id,p.name AS product_name FROM variants v JOIN products p ON p.id=v.product_id
    WHERE p.shop_id=? AND p.active=1 AND v.active=1 AND v.stock<=5 ORDER BY v.stock,v.id`, shopId)

/* ---------- livestream ---------- */
export const lives = () =>
  all(`SELECT l.*, s.name AS shop_name, s.slug AS shop_slug, s.sign_bg, s.sign_fg, s.sign_font, s.kind, s.cover, s.logo FROM lives l JOIN shops s ON s.id=l.shop_id
    WHERE l.status='live' OR (l.status='scheduled' AND l.starts_at>?) ORDER BY l.status!='live', l.starts_at`, Date.now() - 36e5)
export function live(id: number) {
  const l = get('SELECT l.*, s.name AS shop_name, s.slug AS shop_slug, s.owner_id, s.sign_bg, s.sign_fg, s.sign_font, s.kind, s.cover, s.logo FROM lives l JOIN shops s ON s.id=l.shop_id WHERE l.id=?', id)
  if (!l) throw new Fail('Không tìm thấy phiên live này', 404)
  return l
}
export const createLive = (shopId: number, b: Row) =>
  run('INSERT INTO lives (shop_id,title,warning,starts_at) VALUES (?,?,?,?)', shopId, str(b.title, 'tên phiên live', 80), str(b.warning ?? '', 'cảnh báo', 200, 0), int(b.starts_at ?? Date.now(), 'Giờ live', Date.now() - 36e5, Date.now() + 90 * 864e5)).id
