// Dựng cửa hàng riêng: lưu giao diện, đổi tên miền phụ, và các trợ lý nhẹ giúp chủ shop làm việc đó.
// Mọi câu tự viết chỉ ghép từ dữ liệu shop đã nhập, không khen, không đoán.
import { all, get, run, tx, type Row } from './db.ts'
import { checkGoods, Fail, maskName, norm, oneOf, productsOfShop, setSlug, slugify, slugProblem, str, vnd, vouchers } from './core.ts'
import { BLOCKS, LAYOUTS, ownColor, siteOf, TONES, type Site } from './site.ts'

const PROD = process.env.NODE_ENV === 'production'
/** Tên miền gốc, ví dụ treyorder.vn. Máy phát triển dùng localhost vì trình duyệt tự hiểu ten-shop.localhost */
export const ROOT = (process.env.ROOT_DOMAIN ?? (PROD ? '' : 'localhost')).toLowerCase().replace(/^\.|\.$/g, '')
/** Tên cửa hàng trong tên miền phụ. Trả null nếu đang ở trang chính */
export function slugOfHost(host = ''): string | null {
  const h = host.toLowerCase().replace(/:\d+$/, '')
  if (!ROOT || !h.endsWith('.' + ROOT)) return null
  const sub = h.slice(0, -ROOT.length - 1)
  return sub === 'www' ? null : sub
}
export const under = (host = '') => { const h = host.toLowerCase().replace(/:\d+$/, ''); return !!ROOT && ROOT.includes('.') && (h === ROOT || h.endsWith('.' + ROOT)) }
export const webOf = (slug: string) => (ROOT ? `${slug}.${ROOT}` : `/s/${slug}`)

const phone = (v: unknown) => { const p = String(v ?? '').replace(/[\s.-]/g, ''); if (p && !/^0\d{9}$/.test(p)) throw new Fail('Số liên hệ gồm 10 số và bắt đầu bằng 0'); return p }
export function siteInput(b: Row, now: Site): Site {
  const v = { ...now, ...b }, blocks = Array.isArray(v.blocks) ? [...new Set(v.blocks.map(String))].filter((x) => BLOCKS[x]) : now.blocks
  if (!/^#[0-9a-f]{6}$/i.test(String(v.accent))) throw new Fail('Màu cửa hàng không hợp lệ')
  const site = {
    layout: oneOf(v.layout, 'Kiểu trang', Object.keys(LAYOUTS)), tone: oneOf(v.tone, 'Nền', Object.keys(TONES)), accent: String(v.accent).toLowerCase(),
    headline: str(v.headline ?? '', 'câu chào', 90, 0), about: str(v.about ?? '', 'phần giới thiệu', 800, 0), notice: str(v.notice ?? '', 'thông báo', 120, 0), phone: phone(v.phone),
    blocks: blocks.includes('hang') ? blocks : ['hang', ...blocks],
  }
  checkGoods(`${site.headline} ${site.about} ${site.notice}`)
  return site
}
export function saveSite(shop: Row, b: Row) { const s = siteInput(b, siteOf(shop)); run('UPDATE shops SET site=? WHERE id=?', JSON.stringify(s), shop.id); return s }

/** Tên miền phụ còn trống không, kèm vài tên thay thế */
export function checkSlug(raw: string, shopId?: number) {
  const slug = slugify(raw), problem = slugProblem(slug, shopId)
  return { slug, web: webOf(slug), problem, others: problem ? ideas(raw, shopId).filter((x) => x !== slug) : [] }
}
export function ideas(raw: string, shopId?: number) {
  const base = slugify(raw).slice(0, 24).replace(/-$/, '') || 'cua-hang', short = base.split('-').slice(-2).join('-')
  return [...new Set([base, base.replace(/-/g, ''), short, base + '-online', 'shop-' + short, base + '-vn', base + '-2'])].filter((s) => !slugProblem(s, shopId)).slice(0, 3)
}
export const moveTo = (shopId: number, raw: unknown) => { const slug = slugify(String(raw ?? '')), p = slugProblem(slug, shopId); if (p) throw new Fail(p, 409); tx(() => setSlug(shopId, slug)); return { slug, web: webOf(slug) } }

export const publicReviews = (shopId: number) => all(`SELECT r.id,r.stars,r.body,r.reply,r.created_at,u.name,p.name AS product_name,p.id AS product_id FROM reviews r JOIN products p ON p.id=r.product_id JOIN users u ON u.id=r.user_id
  WHERE p.shop_id=? AND p.active=1 AND p.review='ok' AND r.body!='' ORDER BY r.created_at DESC LIMIT 6`, shopId).map((r) => ({ ...r, name: maskName(r.name) }))

/* ---------- soát cửa hàng ---------- */
export type Check = { ok: boolean; title: string; why: string; to: string }
export function checks(shop: Row, site = siteOf(shop)): Check[] {
  const goods = productsOfShop(shop.id, true).filter((p) => p.active), bare = goods.filter((p) => !p.image), thin = goods.filter((p) => p.description.trim().length < 40), out = goods.filter((p) => !p.stock)
  const L = '/ban-hang/cua-hang', S = '/ban-hang/bien-hieu', G = '/ban-hang/hang', good = (l: Row[]) => (l.length ? `${G}/${l[0].id}` : G), name = (l: Row[]) => l.slice(0, 3).map((p) => p.name).join(', ')
  return [
    { ok: goods.length >= 3, title: 'Bày ít nhất 3 món', why: goods.length ? `Mới có ${goods.length} món` : 'Kệ đang trống', to: G + '/moi' },
    { ok: !bare.length && goods.length > 0, title: 'Thêm ảnh cho từng món', why: bare.length ? `Chưa có ảnh: ${name(bare)}` : 'Chưa có món nào', to: good(bare) },
    { ok: !thin.length && goods.length > 0, title: 'Viết mô tả đầy đủ hơn', why: thin.length ? `Mô tả còn ngắn: ${name(thin)}` : 'Chưa có món nào', to: good(thin) },
    { ok: !!shop.logo, title: 'Tải logo lên', why: 'Đang dùng hai chữ cái đầu của tên shop', to: S },
    { ok: !!shop.cover, title: 'Thêm ảnh bìa của shop', why: 'Đang dùng ảnh minh hoạ theo ngành', to: S },
    { ok: !!(site.headline || shop.slogan), title: 'Viết câu chào', why: 'Khách vào chưa biết shop bán gì', to: L },
    { ok: !!site.about, title: 'Viết phần giới thiệu', why: 'Khách mới chưa biết shop là ai', to: L },
    { ok: !!site.phone, title: 'Thêm số liên hệ', why: 'Khách chưa gọi hay nhắn Zalo được', to: L },
    { ok: !!(shop.hours && shop.address), title: 'Ghi giờ mở cửa, địa chỉ', why: 'Khách không biết khi nào ghé được', to: S },
    { ok: !out.length, title: 'Nhập thêm hàng đã hết', why: `Hết hàng: ${name(out)}`, to: good(out) },
    { ok: vouchers(shop.id).some((v) => v.shop_id), title: 'Tạo voucher cho khách mới', why: 'Chưa có mã nào của shop', to: '/ban-hang/voucher' },
    { ok: !!shop.is_open, title: 'Mở cửa nhận đơn', why: 'Khách chưa đặt được vì shop đang đóng', to: S },
  ]
}

/* ---------- tự viết và tự dựng ---------- */
const list = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} và ${l.at(-1)}`)
const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
// Không ghi giá hay số món vào chữ cố định, vì đổi giá xong là câu đó sai
export function writeAbout(shop: Row) {
  const cats = [...new Set(productsOfShop(shop.id).map((p) => low(p.category)))].slice(0, 4)
  return [`${shop.name}${cats.length ? ` bán ${list(cats)}` : ' bán hàng'}${shop.address ? ` tại ${shop.address}` : ''}.`, `Bạn đặt ngay trên trang này, shop nhận đơn${shop.lead ? ` rồi giao trong ${low(shop.lead)}` : ' rồi báo giờ giao'}.`].join(' ')
}
export function writeGood(p: Row, shop: Row) {
  const vs = p.variants.map((v: Row) => v.name).filter((n: string) => n !== 'Mặc định')
  return [`${p.name}, nhóm ${low(p.category)} của ${shop.name}.`, p.description.trim(), vs.length ? `Có các loại: ${vs.join('; ')}.` : '', 'Cần dặn thêm thì ghi ở ô "Dặn shop" khi đặt.'].filter(Boolean).join(' ')
}
export const thinGoods = (shopId: number) => productsOfShop(shopId).filter((p) => p.description.trim().length < 40)

/** Bản dựng sẵn: kiểu trang theo ngành và số món, màu của shop, chữ lấy từ dữ liệu có thật */
export function design(shop: Row, now: Site): Partial<Site> {
  const g = productsOfShop(shop.id), pics = g.filter((p) => p.image).length
  const layout = g.length > 12 || shop.kind === 'food' ? 'thucdon' : pics >= 3 && pics === g.length && ['fashion', 'craft'].includes(shop.kind) ? 'tapchi' : 'quay'
  const phone = now.phone || (get('SELECT phone FROM users WHERE id=?', shop.owner_id)?.phone ?? '')
  return { layout, accent: ownColor(shop), tone: layout === 'tapchi' ? 'nhat' : 'sang', headline: now.headline || shop.slogan || `${shop.name}, đặt là có`, about: now.about || writeAbout(shop), phone, blocks: ['hang', 'voucher', 'gioi-thieu', 'danh-gia', 'live', 'lien-he'] }
}

const COLORS: [RegExp, string, string][] = [
  [/xanh (duong|bien|lam|nuoc bien)/, '#1f4fe0', 'xanh dương'], [/xanh (ngoc|co vit)/, '#0b7f86', 'xanh ngọc'], [/xanh (reu|dam|co uong)/, '#3f5a2a', 'xanh rêu'], [/xanh (la|luc|la cay)/, '#15803d', 'xanh lá'], [/xanh (den|than|tim than)/, '#1c2a4a', 'xanh than'],
  [/do (do|dam|man|ruou)/, '#8f1d2c', 'đỏ rượu'], [/\bdo\b/, '#d1290f', 'đỏ'], [/\bcam\b/, '#e05a00', 'cam'], [/\bvang\b/, '#f5b800', 'vàng'], [/\bhong\b/, '#d6336c', 'hồng'], [/\btim\b/, '#7a2fd0', 'tím'], [/\bnau\b/, '#7a4a21', 'nâu'], [/\bden\b/, '#14151c', 'đen'], [/\bxanh\b/, '#1f4fe0', 'xanh dương'],
]
const BLOCK_WORD: [RegExp, string][] = [[/voucher|ma giam/, 'voucher'], [/\blive|livestream/, 'live'], [/danh gia/, 'danh-gia'], [/gioi thieu/, 'gioi-thieu'], [/lien he|so dien thoai|zalo/, 'lien-he']]

export type Order = { patch?: Partial<Site>; said: string[]; slug?: string; askSlug?: boolean; check?: boolean; goods?: boolean }
/** Hiểu câu lệnh thường ngày của chủ shop thành thay đổi trên cửa hàng, không cần mô hình AI */
export function understand(raw: string, shop: Row, now: Site): Order {
  const t = raw.normalize('NFC').trim(), q = norm(t), has = (r: RegExp) => r.test(q), p: Partial<Site> = {}, said: string[] = []
  // Phần chữ sau từ khoá giữ nguyên dấu và chữ hoa của chủ shop
  const after = (r: RegExp) => t.match(r)?.[1]?.trim().replace(/^["“']|["”']$/g, '').trim()
  if (has(/ten mien|dia chi (web|trang)|duong dan|subdomain|\blink\b/)) {
    const m = after(/(?:thành|là|:|sang)\s*(.+)$/i)
    return m ? { said, slug: m.replace(new RegExp(`\\.?${ROOT.replace(/\./g, '\\.')}$`, 'i'), '') } : { said, askSlug: true }
  }
  if (has(/con thieu|kiem tra|soat|tiep theo|lam gi nua|can lam gi|on chua|xong chua/)) return { said, check: true }
  if (has(/mo ta/) && has(/mon|hang|san pham|viet|bo sung/)) return { said, goods: true }
  if (has(/dung (giup|cho|cua|web|trang|luon)|lam (dep|web|trang)|thiet ke|tu dong|trang tri/)) { const d = design(shop, now); return { patch: d, said: [`kiểu ${LAYOUTS[d.layout!].name}`, 'màu của shop', `câu chào "${d.headline}"`, 'phần giới thiệu', ...(d.phone && d.phone !== now.phone ? [`số liên hệ công khai ${d.phone}`] : [])] } }

  const hide = has(/\b(an|bo|tat|xoa|go)\b/)
  if (has(/thong bao/)) { const m = hide ? '' : after(/thông báo(?:\s*(?:là|:|rằng))?\s+(.+)$/i) ?? ''; if (hide || m) { p.notice = m.slice(0, 120); return { patch: p, said: [m ? `thông báo "${p.notice}"` : 'bỏ thông báo'] } } }
  const head = after(/(?:câu chào|tiêu đề|khẩu hiệu)(?:\s*(?:thành|là|:))?\s+(.+)$/i)
  if (head && !hide) return { patch: { headline: head.slice(0, 90) }, said: [`câu chào "${head.slice(0, 90)}"`] }
  const about = after(/giới thiệu\s*(?:là|:|thành)\s*(.+)$/is)
  if (about) return { patch: { about: about.slice(0, 800) }, said: ['phần giới thiệu mới'] }
  if (has(/gioi thieu/) && has(/viet|soan|lam/)) return { patch: { about: writeAbout(shop) }, said: ['phần giới thiệu viết từ thông tin shop'] }
  const tel = q.replace(/[.-]/g, '').match(/\b0\d{9}\b/)?.[0]
  if (tel) return { patch: { phone: tel }, said: [`số liên hệ ${tel}`] }

  if (has(/nen (toi|den)|giao dien toi|che do toi/)) { p.tone = 'toi'; said.push('nền tối') } else if (has(/nen (sang|trang)|giao dien sang/)) { p.tone = 'sang'; said.push('nền trắng') } else if (has(/nen (nhat|mau)/)) { p.tone = 'nhat'; said.push('nền nhạt theo màu shop') }
  const layout = has(/thuc don|menu|danh sach/) ? 'thucdon' : has(/tap chi|lookbook|anh (to|lon)/) ? 'tapchi' : has(/kieu (quay|luoi|co ban)|quay hang|xep luoi/) ? 'quay' : ''
  if (layout) { p.layout = layout; said.push(`kiểu ${LAYOUTS[layout].name}`) }
  const code = t.match(/#[0-9a-f]{6}\b/i)?.[0], rest = q.replace(/nen (toi|den|sang|trang|nhat|mau)/g, ' '), color = COLORS.find(([r]) => r.test(rest))
  if (code) { p.accent = code.toLowerCase(); said.push(`màu ${code}`) } else if (color && /\b(mau|tong|sang|doi|xanh)\b/.test(rest)) { p.accent = color[1]; said.push(`màu ${color[2]}`) }
  const block = BLOCK_WORD.find(([r]) => r.test(q))
  if (block && (hide || has(/hien|them|bat|mo lai/))) { p.blocks = hide ? now.blocks.filter((b) => b !== block[1]) : [...new Set([...now.blocks, block[1]])]; said.push(`${hide ? 'ẩn' : 'hiện'} mục ${BLOCKS[block[1]].toLowerCase()}`) }
  return { patch: said.length ? p : undefined, said }
}
