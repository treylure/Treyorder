import { useEffect, useState } from 'react'
import { img } from './lib.ts'

export type Go = { name: string; kind: string; lng: number; lat: number }
export type Place = { id: string; name: string; group: string; kind: string; street: string; ward: string; tel: string; web: string; fb: string; lng: number; lat: number; key: string; rate?: { n: number; avg: number } }
type Area = { name: string; at: [number, number]; zoom: number; max: [number, number, number, number] }
const area = (name: string, x0: number, y0: number, x1: number, y1: number, at: [number, number], zoom = 14.6): Area => ({ name, at, zoom, max: [x0 - 0.02, y0 - 0.02, x1 + 0.02, y1 + 0.02] })
/** Khung toạ độ khớp với scripts/map_data.py */
export const AREAS: Record<string, Area> = {
  hcm: area('TP.HCM', 106.64, 10.74, 106.72, 10.81, [106.695, 10.774]), hn: area('Hà Nội', 105.8, 20.995, 105.872, 21.06, [105.851, 21.031]),
  dn: area('Đà Nẵng', 108.185, 16.03, 108.255, 16.095, [108.221, 16.067]), ha: area('Hội An', 108.29, 15.862, 108.36, 15.915, [108.328, 15.878], 15.2), dl: area('Đà Lạt', 108.42, 11.92, 108.475, 11.97, [108.438, 11.942]),
  hue: area('Huế', 107.55, 16.445, 107.615, 16.495, [107.594, 16.469]), nt: area('Nha Trang', 109.17, 12.22, 109.215, 12.285, [109.194, 12.246]), ct: area('Cần Thơ', 105.755, 10.01, 105.8, 10.06, [105.786, 10.033]),
  hp: area('Hải Phòng', 106.665, 20.835, 106.72, 20.875, [106.684, 20.858]), vt: area('Vũng Tàu', 107.065, 10.325, 107.115, 10.385, [107.078, 10.346]),
  hl: area('Hạ Long', 107.03, 20.935, 107.105, 20.97, [107.045, 20.954]), nb: area('Ninh Bình', 105.95, 20.23, 105.995, 20.275, [105.974, 20.253]), sp: area('Sa Pa', 103.825, 22.32, 103.86, 22.35, [103.843, 22.335]), vi: area('Vinh', 105.66, 18.65, 105.715, 18.7, [105.684, 18.673]), qn: area('Quy Nhơn', 109.185, 13.74, 109.245, 13.8, [109.224, 13.769]), bmt: area('Buôn Ma Thuột', 108.02, 12.65, 108.075, 12.71, [108.046, 12.683]), pt: area('Phan Thiết', 108.08, 10.91, 108.135, 10.95, [108.102, 10.927]), pq: area('Phú Quốc', 103.94, 10.185, 103.99, 10.235, [103.962, 10.216]),
}
export const GROUPS: Record<string, { name: string; color: string }> = { food: { name: 'Món ăn', color: '#e0431b' }, cafe: { name: 'Cà phê, bánh', color: '#8a5a2b' }, fashion: { name: 'Thời trang', color: '#8a2be2' }, shop: { name: 'Tạp hoá, đồ dùng', color: '#0b7a5b' } }
export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase()

type Data = { places: Place[]; go: Go[] }
const files = new Map<string, Promise<Data>>()
export function loadArea(a: string) {
  if (!files.has(a)) {
    const p = fetch(img(`/map/${a}.json`)).then((r) => { if (!r.ok) throw new Error(); return r.json() }).then((d): Data => ({
      places: d.places.map(([id, name, group, kind, street, ward, tel, web, fb, lng, lat]: any[]) => ({ id, name, group, kind, street, ward, tel, web, fb, lng, lat, key: norm(`${name} ${kind} ${street}`) })),
      go: d.go.map(([name, kind, lng, lat]: any[]) => ({ name, kind, lng, lat })),
    }))
    p.catch(() => files.delete(a)); files.set(a, p)
  }
  return files.get(a)!
}
export function useArea(a: string) {
  const [s, set] = useState<{ a: string; data?: Data; error?: string }>({ a }), [n, again] = useState(0)
  useEffect(() => { let on = true; loadArea(a).then((data) => on && set({ a, data }), () => on && set({ a, error: 'Không tải được danh sách quán' })); return () => { on = false } }, [a, n])
  return { data: s.a === a ? s.data : undefined, error: s.a === a ? s.error : undefined, reload: () => again(n + 1) }
}
export const meters = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => Math.hypot((a.lat - b.lat) * 110540, (a.lng - b.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180))
export const far = (m: number) => (m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} km`)
/** Điểm xếp hạng: quán ít lượt chấm bị kéo về mức trung bình, nên một lượt 5 sao không vượt quán có 30 lượt 4,8 */
export const score = (r?: { n: number; avg: number }) => (r ? (r.avg * r.n + 3.8 * 4) / (r.n + 4) : 0)
export const telText = (t: string) => (t.length === 10 && t[0] === '0' ? t.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3') : t)
export const directions = (p: { lat: number; lng: number }) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`
export const onGoogle = (text: string) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(text)

/** Ảnh minh hoạ theo tên món hoặc loại quán, luôn đi kèm chữ "minh hoạ" */
const SAMPLE: [RegExp, string][] = [[/banh mi|banhmi/, 'banh-mi'], [/bun bo/, 'bun-bo'], [/\bpho\b/, 'pho'], [/goi cuon|cuon/, 'goi-cuon'], [/com\b/, 'com-tam'], [/cha gio|nem/, 'cha-gio'], [/hai san|\boc\b|seafood/, 'loai-hai-san'], [/sushi|nhat|japan/, 'loai-sushi'], [/pizza|mon y|pasta/, 'loai-pizza'], [/lau|hotpot|nuong|bbq|han\b|korea/, 'loai-nuong'], [/chay|vegan/, 'loai-chay'], [/tra sua|milk ?tea|bubble/, 'loai-tra-sua'], [/\btra\b|\btea\b/, 'am-tra'], [/tiem banh|banh ngot|bakery|cake/, 'loai-banh'], [/ca phe|cafe|coffee/, 'ca-phe'], [/giay/, 'loai-mat-kinh'], [/trang suc|jewel|vang bac/, 'loai-trang-suc'], [/mat kinh/, 'loai-mat-kinh'], [/hoa\b|flower/, 'loai-hoa'], [/sach|book/, 'loai-sach'], [/thu cong|gom/, 'shop-craft']]
export const sample = (p: { name: string; kind: string; group: string }) => { const k = norm(p.name + ' ' + p.kind), hit = SAMPLE.find(([r]) => r.test(k)); return `/photos/${hit?.[1] ?? ({ food: 'shop-food', cafe: 'ca-phe', fashion: 'shop-fashion', shop: 'shop-grocery' } as Record<string, string>)[p.group]}.webp` }
