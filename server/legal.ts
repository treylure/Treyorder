// Phần việc pháp luật giao cho chủ sàn: công khai thông tin, dữ liệu cá nhân, phản ánh, gỡ hàng vi phạm.
// Điều luật tương ứng và việc còn phải tự làm nằm trong PHAP-LY.md
import { randomBytes } from 'node:crypto'
import { all, get, run, tx, type Row } from './db.ts'
import { checkPassword, Fail, hash, int, oneOf, ordersOfShop, ordersOfUser, productsOfShop, shopOf, str } from './core.ts'
import { endLive } from './live.ts'

const E = process.env
/** Thông tin chủ sàn, bắt buộc công khai. Để trống thì trang ghi rõ là chưa khai, không tự điền */
export const operator = () => ({ name: E.OPERATOR_NAME ?? '', address: E.OPERATOR_ADDRESS ?? '', head: E.OPERATOR_HEAD ?? '', licence: E.OPERATOR_LICENCE ?? '', phone: E.OPERATOR_PHONE ?? '', email: E.OPERATOR_EMAIL ?? '', register: E.OPERATOR_REGISTER ?? '', news: E.NEWS_LICENSE ?? '' })
export const missing = () => Object.entries(operator()).filter(([k, v]) => !v && k !== 'news').map(([k]) => 'OPERATOR_' + k.toUpperCase())

/* ---------- duyệt hàng ---------- */
export const pendingGoods = () => all(`SELECT p.id,p.name,p.category,p.description,p.image,p.created_at,s.name AS shop_name,s.slug,(SELECT MIN(price) FROM variants v WHERE v.product_id=p.id AND v.active=1) AS price
  FROM products p JOIN shops s ON s.id=p.shop_id WHERE p.review='wait' ORDER BY p.id LIMIT 200`)
export const decideGood = (id: number, ok: boolean) => { if (!run('UPDATE products SET review=? WHERE id=?', ok ? 'ok' : 'no', id).changes) throw new Fail('Không tìm thấy sản phẩm', 404) }

/* ---------- phản ánh, khiếu nại ---------- */
export const KINDS = ['product', 'shop', 'review', 'place', 'photo', 'live', 'video', 'order', 'data', 'other'] as const
export const REASONS = ['hang-cam', 'nhan-hieu', 'sai-su-that', 'doi-tra', 'du-lieu', 'noi-dung', 'khac'] as const
export function report(user: Row | null, b: Row) {
  const kind = oneOf(b.kind, 'Loại phản ánh', KINDS), reason = oneOf(b.reason, 'Lý do', REASONS), target = str(b.target ?? '', 'đối tượng', 120, 0)
  const contact = user ? user.phone : str(b.contact, 'cách liên hệ lại', 120)
  if (kind === 'order' && !(user && get('SELECT 1 FROM orders WHERE id=? AND user_id=?', int(target, 'Mã đơn', 1, 1e12), user.id))) throw new Fail('Không tìm thấy đơn này', 404)
  const code = randomBytes(5).toString('hex').toUpperCase()
  run('INSERT INTO reports (code,user_id,kind,target,label,reason,body,contact,created_at) VALUES (?,?,?,?,?,?,?,?,?)', code, user?.id ?? null, kind, target, str(b.label ?? '', 'tên', 120, 0), reason, str(b.body, 'nội dung phản ánh', 1500), contact, Date.now())
  return { code }
}
const SHOWN = 'code,kind,label,reason,body,status,reply,created_at,done_at'
export const myReports = (uid: number) => all(`SELECT ${SHOWN} FROM reports WHERE user_id=? ORDER BY id DESC LIMIT 100`, uid)
export const reportByCode = (code: string) => { const r = get(`SELECT ${SHOWN} FROM reports WHERE code=?`, code.trim().toUpperCase()); if (!r) throw new Fail('Không có phản ánh nào mang mã này', 404); return r }
export const reports = () => all("SELECT * FROM reports ORDER BY status='done', id LIMIT 200")
const GONE = 'Nội dung đã bị gỡ vì vi phạm quy chế.'
/** Gỡ đúng thứ bị phản ánh. Trả về false nếu loại này phải xử lý bằng cách khác */
function takeDown(r: Row): boolean {
  const id = Number(r.target) || 0
  if (r.kind === 'product') return !!run("UPDATE products SET review='no' WHERE id=?", id).changes
  if (r.kind === 'review') return !!run('UPDATE reviews SET body=? WHERE id=?', GONE, id).changes
  if (r.kind === 'shop') return !!run("UPDATE shops SET logo='', cover='' WHERE id=?", id).changes
  if (r.kind === 'live') { if (!get('SELECT 1 FROM lives WHERE id=?', id)) return false; endLive(id); return true }
  if (r.kind === 'video') return !!run("UPDATE videos SET status='no' WHERE id=?", id).changes
  if (r.kind === 'photo') return !!run("UPDATE place_reviews SET image='', body=? WHERE rowid=?", GONE, id).changes
  if (r.kind === 'place') { run('INSERT OR IGNORE INTO hidden_places (place_id) VALUES (?)', r.target); return true }
  return false
}
export function settle(id: number, b: Row) {
  const r = get('SELECT * FROM reports WHERE id=?', id), reply = str(b.reply, 'câu trả lời cho người gửi', 1000)
  if (!r) throw new Fail('Không tìm thấy phản ánh', 404)
  if (b.remove === true && !takeDown(r)) throw new Fail('Loại phản ánh này không có gì để gỡ tự động', 409)
  run("UPDATE reports SET status='done', reply=?, done_at=? WHERE id=?", reply, Date.now(), id)
}

/* ---------- dữ liệu cá nhân ---------- */
export function updateMe(id: number, b: Row) { run('UPDATE users SET name=?, address=? WHERE id=?', str(b.name, 'tên', 60), str(b.address ?? '', 'địa chỉ', 200, 0), id) }
export function exportMe(id: number) {
  const shop = shopOf(id)
  return {
    tao_luc: new Date().toISOString(), tai_khoan: get('SELECT name,phone,address,created_at,agreed_at FROM users WHERE id=?', id), don_hang: ordersOfUser(id),
    danh_gia: all('SELECT product_id,stars,body,reply,created_at FROM reviews WHERE user_id=?', id), danh_gia_quan: all('SELECT place_id,area,stars,body,image,created_at FROM place_reviews WHERE user_id=?', id),
    video: all('SELECT url,title,topic,status,created_at FROM videos WHERE user_id=?', id), phan_anh: myReports(id), shop: shop && exportShop(shop.id),
  }
}
export const exportShop = (id: number) => ({ tao_luc: new Date().toISOString(), shop: get('SELECT name,kind,slogan,address,hours,legal_name,legal_address,tax_code,created_at FROM shops WHERE id=?', id), hang_hoa: productsOfShop(id, true), don_hang: ordersOfShop(id, '', 1e6) })
/** Đơn hàng phải giữ 3 năm nên không xoá dòng, chỉ bỏ phần nhận ra người đặt khi không còn đơn dở */
export function deleteMe(id: number, password: unknown) {
  if (!checkPassword(id, String(password ?? ''))) throw new Fail('Mật khẩu chưa đúng', 403)
  const shop = shopOf(id), open = "status IN ('new','confirmed','shipping')"
  if (get(`SELECT 1 FROM orders WHERE user_id=? AND ${open}`, id)) throw new Fail('Bạn còn đơn chưa xong. Nhận hoặc huỷ xong rồi hãy xoá tài khoản', 409)
  if (shop && get(`SELECT 1 FROM orders WHERE shop_id=? AND ${open}`, shop.id)) throw new Fail('Shop của bạn còn đơn chưa giao xong. Xử lý hết rồi hãy xoá tài khoản', 409)
  const gone = 'Người dùng đã xoá'
  tx(() => {
    if (shop) {
      run("UPDATE products SET active=0 WHERE shop_id=?", shop.id); run('UPDATE vouchers SET active=0 WHERE shop_id=?', shop.id)
      run("UPDATE lives SET status='ended' WHERE shop_id=?", shop.id); run('DELETE FROM place_claims WHERE shop_id=?', shop.id)
      run("UPDATE shops SET is_open=0, closed=1, logo='', cover='', address='', legal_address='', tax_code='', legal_name='', place_id=NULL, area=NULL, lat=NULL, lng=NULL WHERE id=?", shop.id)
    }
    run("UPDATE orders SET name=?, phone='', address='' WHERE user_id=?", gone, id)
    run('DELETE FROM videos WHERE user_id=?', id); run('DELETE FROM place_reviews WHERE user_id=?', id); run('DELETE FROM agent_actions WHERE user_id=?', id)
    run("UPDATE reviews SET body='' WHERE user_id=?", id); run("UPDATE reports SET contact='', body='' WHERE user_id=?", id)
    run('DELETE FROM cart WHERE sid IN (SELECT id FROM sessions WHERE user_id=?)', id); run('DELETE FROM sessions WHERE user_id=?', id)
    run("UPDATE users SET name=?, phone=?, address='', pass=? WHERE id=?", gone, `xoa-${id}-${randomBytes(4).toString('hex')}`, hash(randomBytes(24).toString('hex')), id)
  })
}
