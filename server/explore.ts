// Những thứ ngoài quầy hàng mà trợ lý tra được: video và quán thật trên bản đồ.
import { all, type Row } from './db.ts'
import { norm, words } from './core.ts'
import { list as videoList } from './videos.ts'
import { AREAS, hiddenIds, readArea } from './places.ts'

export type Card = { kind: 'video' | 'place' | 'todo'; title: string; sub: string; to: string; image?: string; source?: string }
type Area = (typeof AREAS)[number]
const CITY: Record<Area, string> = { hcm: 'TP.HCM', hn: 'Hà Nội', dn: 'Đà Nẵng', ha: 'Hội An', dl: 'Đà Lạt', hue: 'Huế', nt: 'Nha Trang', ct: 'Cần Thơ', hp: 'Hải Phòng', vt: 'Vũng Tàu', hl: 'Hạ Long', nb: 'Ninh Bình', sp: 'Sa Pa', vi: 'Vinh', qn: 'Quy Nhơn', bmt: 'Buôn Ma Thuột', pt: 'Phan Thiết', pq: 'Phú Quốc' }
const ALIAS: [RegExp, Area][] = [[/\b(sai gon|ho chi minh|tphcm|hcm|sg)\b/, 'hcm'], [/\bsapa\b/, 'sp'], ...AREAS.map((a): [RegExp, Area] => [new RegExp(`\\b${norm(CITY[a]).replace(/[^a-z ]/g, '.')}\\b`), a])]
export const areaIn = (q: string) => ALIAS.find(([r]) => r.test(norm(q)))?.[1]
const dropCity = (q: string) => ALIAS.reduce((t, [r]) => t.replace(new RegExp(r, 'g'), ' '), norm(q))
const without = (q: string, skip: string) => { const s = new Set(skip.split(' ')); return words(q).filter((w) => !s.has(w)) }
/** Số từ của câu hỏi có trong đoạn chữ, không phân biệt dấu */
export const hits = (text: string, ws: string[]) => { const t = ` ${norm(text).replace(/[^a-z0-9]+/g, ' ')} `; return ws.filter((w) => t.includes(` ${w} `)).length }

const TOPIC: [RegExp, string][] = [[/\b(mon|an|quan|do an|am thuc|pho|bun|com|banh|ca phe)\b/, 'food'], [/\b(ao|vay|dam|thoi trang|mac|phoi do)\b/, 'fashion'], [/\b(gom|thu cong|lang nghe)\b/, 'craft']]
const SITE: Record<string, string> = { tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', instagram: 'Instagram', file: 'Wikimedia Commons' }
export async function findVideos(q: string, user: Row | null, n = 6) {
  const l = (await videoList('', user)).filter((v) => v.status === 'ok'), ws = without(q, 'video clip xem coi ngan ve hay luot'), topic = TOPIC.find(([r]) => r.test(norm(q)))?.[1]
  const near = l.map((v) => [hits(v.title, ws), v] as const).filter(([h]) => h > 0).sort((a, b) => b[0] - a[0]).filter(([h], _, a) => a[0][0] < ws.length || h === ws.length).map(([, v]) => v)
  const pick = near.length ? near : topic ? l.filter((v) => v.topic === topic) : ws.length ? [] : l
  return pick.slice(0, n).map((v): Card => ({ kind: 'video', title: v.title, sub: [...new Set([SITE[v.source], v.author])].filter(Boolean).join(', '), to: '/video?xem=' + v.id, image: v.poster, source: v.source }))
}
const meters = (a: Row, b: Row) => Math.hypot((a.lat - b.lat) * 110540, (a.lng - b.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180))
const far = (m: number) => (m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} km`)
/** Quán thật quanh một nơi. Chỉ nêu sao khi có người trên Treyorder chấm, không đoán quán ngon */
export async function findPlaces(q: string, n = 5) {
  const area = areaIn(q) ?? 'hcm', d = await readArea(area), [want, at] = dropCity(q).split(/\b(?:gan|quanh|canh)\b/) as [string, string?]
  const spots: Row[] = d.go.map((g) => ({ name: g[0], lng: g[2], lat: g[3] }))
  const key = (t: string) => norm(t).replace(/[^a-z0-9]+/g, ' ').trim(), place = at && key(at)
  const named = spots.filter((s) => key(s.name).length > 2), district = norm(q).match(/\bquan (\d{1,2})\b/)?.[1]
  const spot = place ? named.find((s) => key(s.name) === place) ?? named.find((s) => place.startsWith(key(s.name) + ' ') || (place.length > 4 && key(s.name).includes(place))) : undefined
  const ws = without(want, 'quan an tiem nha hang dau ngon tot kiem dang day chi duong ban do cua may nhung'), hidden = hiddenIds()
  const rate = new Map(all('SELECT place_id, COUNT(*) AS n, AVG(stars) AS avg FROM place_reviews WHERE area=? GROUP BY place_id', area).map((r) => [r.place_id, r]))
  const score = (id: string) => { const r = rate.get(id); return r ? (r.avg * r.n + 3.8 * 4) / (r.n + 4) : 0 }
  const l = d.places.filter((p) => !hidden.has(p[0]) && (!district || p[5] === 'Quận ' + district) && (ws.length ? hits(`${p[1]} ${p[3]}`, ws) === ws.length : p[2] === 'food')).map((p): Row => ({ id: p[0], name: p[1], kind: p[3], address: [p[4], p[5]].filter(Boolean).join(', '), tel: p[6], far: spot ? meters(spot, { lng: p[9], lat: p[10] }) : 0, score: score(p[0]) }))
    .filter((p, i, a) => a.findIndex((o) => o.name === p.name && o.address === p.address) === i)
    .filter((p) => !spot || p.far < 3000).sort((a, b) => (spot ? a.far - b.far : b.score - a.score || Number(!!b.tel) - Number(!!a.tel))).slice(0, n)
  return { city: `${district ? `Quận ${district}, ` : ''}${CITY[area]}`, rated: l.some((p) => p.score > 0), near: spot?.name as string | undefined, asked: at?.trim() && (q.split(/(?:gần|quanh|cạnh|gan|canh)\s/i)[1] ?? at).trim(), cards: l.map((p): Card => { const r = rate.get(p.id); return { kind: 'place', title: p.name, sub: [spot && `cách ${far(p.far)}`, r ? `${r.avg.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} sao (${r.n})` : 'chưa ai chấm sao', p.address].filter(Boolean).join(', '), to: `/ban-do?khu=${area}&quan=${encodeURIComponent(p.id)}` } }) }
}
