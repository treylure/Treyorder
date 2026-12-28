// Bản đồ quán thật. Danh sách quán lấy từ dữ liệu mở (scripts/map_data.py), còn đánh giá, chủ quán và vị trí shop nằm trong cơ sở dữ liệu.
import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { all, get, run, tx, type Row } from './db.ts'
import { Fail, imageOf, int, maskName, oneOf, shops, str } from './core.ts'

export const AREAS = ['hcm', 'hn', 'dn', 'ha', 'dl', 'hue', 'nt', 'ct', 'hp', 'vt', 'hl', 'nb', 'sp', 'vi', 'qn', 'bmt', 'pt', 'pq'] as const
type Area = (typeof AREAS)[number]
export const areaOf = (v: unknown) => oneOf(v, 'Khu vực', AREAS)

type AreaFile = { places: any[][]; go: any[][]; byId: Map<string, any[]> }
const files = new Map<Area, Promise<AreaFile>>()
export const readArea = (a: Area) => {
  if (!files.has(a)) {
    const p = readFile(`web/public/map/${a}.json`, 'utf8').then((t): AreaFile => { const d = JSON.parse(t); return { places: d.places, go: d.go, byId: new Map(d.places.map((x: any[]) => [x[0], x])) } })
    p.catch(() => files.delete(a)); files.set(a, p)
  }
  return files.get(a)!
}
/** Chỉ nhận quán có trong dữ liệu, không tin tên hay số điện thoại do trình duyệt gửi lên */
async function find(area: Area, id: string) {
  const x = (await readArea(area)).byId.get(id)
  if (!x || get('SELECT 1 FROM hidden_places WHERE place_id=?', id)) throw new Fail('Không tìm thấy quán này trên bản đồ', 404)
  return { id: x[0] as string, name: x[1] as string, address: [x[4], x[5]].filter(Boolean).join(', '), tel: x[6] as string, lng: x[9] as number, lat: x[10] as number }
}

export const hiddenIds = () => new Set(all('SELECT place_id FROM hidden_places').map((r) => r.place_id as string))
export const overlay = (area: Area) => ({
  ratings: Object.fromEntries(all('SELECT place_id, COUNT(*) AS n, AVG(stars) AS avg FROM place_reviews WHERE area=? GROUP BY place_id', area).map((r) => [r.place_id, { n: r.n, avg: r.avg }])),
  photos: Object.fromEntries(all("SELECT place_id, image FROM place_reviews WHERE area=? AND image!='' ORDER BY created_at", area).map((r) => [r.place_id, r.image])),
  hidden: all('SELECT place_id FROM hidden_places').map((r) => r.place_id),
  shops: shops().filter((s) => s.area === area && s.lat !== null),
})

export async function place(area: Area, id: string, userId: number | null) {
  const p = await find(area, id)
  return {
    reviews: all('SELECT r.rowid AS id, r.stars, r.body, r.image, r.created_at, u.name, r.user_id=? AS mine FROM place_reviews r JOIN users u ON u.id=r.user_id WHERE r.place_id=? ORDER BY r.created_at DESC LIMIT 50', userId ?? 0, p.id).map((r) => ({ ...r, name: maskName(r.name) })),
    claim: userId ? get("SELECT c.status, c.code FROM place_claims c JOIN shops s ON s.id=c.shop_id WHERE c.place_id=? AND s.owner_id=? ORDER BY c.id DESC", p.id, userId) ?? null : null,
  }
}

export async function reviewPlace(area: Area, id: string, userId: number, b: Row) {
  const p = await find(area, id), stars = int(b.stars, 'Số sao', 1, 5), body = str(b.body ?? '', 'nhận xét', 600, 0), image = imageOf(b.image)
  if (get("SELECT 1 FROM place_claims c JOIN shops s ON s.id=c.shop_id WHERE c.place_id=? AND s.owner_id=? AND c.status!='rejected'", p.id, userId)) throw new Fail('Chủ quán không tự đánh giá quán mình được', 403)
  run(`INSERT INTO place_reviews (place_id,area,user_id,stars,body,image,created_at) VALUES (?,?,?,?,?,?,?)
    ON CONFLICT(place_id,user_id) DO UPDATE SET stars=excluded.stars, body=excluded.body, image=excluded.image, created_at=excluded.created_at`, p.id, area, userId, stars, body, image, Date.now())
}

/* ---------- nhận quán: quản trị gọi số đang ghi trên bản đồ và hỏi mã, nên người lạ không nhận bừa được ---------- */
export async function claim(area: Area, id: string, shop: Row) {
  const p = await find(area, id)
  if (shop.place_id) throw new Fail('Shop của bạn đã gắn với một quán trên bản đồ', 409)
  if (get('SELECT 1 FROM shops WHERE place_id=?', p.id)) throw new Fail('Quán này đã có chủ trên Treyorder', 409)
  const old = get("SELECT place_id, code FROM place_claims WHERE shop_id=? AND status='pending'", shop.id)
  if (old?.place_id === p.id) return { code: old!.code }
  const code = String(1000 + (randomBytes(2).readUInt16BE(0) % 9000))
  tx(() => {
    run("UPDATE place_claims SET status='rejected' WHERE shop_id=? AND status='pending'", shop.id)
    run('INSERT INTO place_claims (place_id,area,place_name,address,tel,lat,lng,shop_id,code,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)', p.id, area, p.name, p.address, p.tel, p.lat, p.lng, shop.id, code, Date.now())
  })
  return { code }
}
export const claimOf = (shopId: number) => get("SELECT place_id, area, place_name, tel, code, status FROM place_claims WHERE shop_id=? ORDER BY id DESC", shopId) ?? null
export const claims = () => all(`SELECT c.id, c.place_name, c.address, c.tel, c.code, c.created_at, s.name AS shop_name, s.slug, u.name AS owner, u.phone
  FROM place_claims c JOIN shops s ON s.id=c.shop_id JOIN users u ON u.id=s.owner_id WHERE c.status='pending' ORDER BY c.id`)
export function decide(id: number, ok: boolean) {
  tx(() => {
    const c = get("SELECT * FROM place_claims WHERE id=? AND status='pending'", id)
    if (!c) throw new Fail('Yêu cầu này đã được xử lý', 409)
    if (ok) {
      if (get('SELECT 1 FROM shops WHERE place_id=?', c.place_id)) throw new Fail('Quán này đã có chủ trên Treyorder', 409)
      run('UPDATE shops SET place_id=?, area=?, lat=?, lng=? WHERE id=?', c.place_id, c.area, c.lat, c.lng, c.shop_id)
      run("UPDATE place_claims SET status='rejected' WHERE place_id=? AND status='pending' AND id!=?", c.place_id, id)
    }
    run('UPDATE place_claims SET status=? WHERE id=?', ok ? 'approved' : 'rejected', id)
  })
}

/** Quán chưa có trong dữ liệu mở thì chủ shop tự cắm vị trí */
export function pin(shop: Row, b: Row) {
  if (shop.place_id) throw new Fail('Vị trí đang lấy theo quán bạn đã nhận trên bản đồ', 409)
  if (b.lat === null) return void run('UPDATE shops SET area=NULL, lat=NULL, lng=NULL WHERE id=?', shop.id)
  const lat = Number(b.lat), lng = Number(b.lng)
  if (typeof b.lat !== 'number' || typeof b.lng !== 'number' || !(lat > 8 && lat < 24 && lng > 102 && lng < 110)) throw new Fail('Vị trí phải nằm ở Việt Nam')
  run('UPDATE shops SET area=?, lat=?, lng=? WHERE id=?', areaOf(b.area), lat, lng, shop.id)
}
const ADMINS = (process.env.ADMIN_PHONES || '').split(',').map((s) => s.trim()).filter(Boolean)
export const isAdmin = (u: Row | null) => !!u && ADMINS.includes(u.phone)
