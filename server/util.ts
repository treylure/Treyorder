import { get, type Row } from './db.ts'
import { PHOTOS } from './photos.ts'
import { slugify } from './theme.ts'

export class Fail extends Error { status: 400 | 401 | 403 | 404 | 409 | 413 | 429; constructor(status: Fail['status'], m: string) { super(m); this.status = status } }
export const bad = (m: string): never => { throw new Fail(400, m) }
export const str = (v: unknown, name: string, max: number, need = false) => {
  const s = typeof v === 'string' ? v.trim() : ''
  if (need && !s) bad(`Chưa điền ${name}`)
  if (s.length > max) bad(`${name[0].toUpperCase() + name.slice(1)} dài quá ${max} chữ`)
  return s
}
export const int = (v: unknown, name: string, min = 0, max = 1e9) => { const n = Number(v ?? 0); if (!Number.isInteger(n) || n < min || n > max) bad(`${name[0].toUpperCase() + name.slice(1)} phải là số từ ${min.toLocaleString('vi-VN')} đến ${max.toLocaleString('vi-VN')}`); return n }
export const phone = (v: unknown, need = true) => { const s = str(v, 'số điện thoại', 20, need).replace(/[\s.-]/g, '').replace(/^\+84/, '0'); if (s && !/^0\d{9,10}$/.test(s)) bad('Số điện thoại chưa đúng, ví dụ 0901234567'); return s }
export const email = (v: unknown, need = false) => { const s = str(v, 'email', 120, need).toLowerCase(); if (s && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) bad('Email chưa đúng'); return s }
export const image = (v: unknown) => ((typeof v === 'string' && /^\/uploads\/[\w-]+\.(jpg|png|webp|gif)$/.test(v)) || (typeof v === 'string' && v.startsWith('/anh/') && Object.hasOwn(PHOTOS, v.slice(5))) ? v as string : '')
export const list = (v: unknown, max: number): any[] => { if (!Array.isArray(v)) return []; if (v.length > max) bad(`Nhiều nhất ${max} mục`); return v }
/** Đường dẫn trong web của shop, chưa ai dùng trong cùng shop */
export function handleFor(table: 'products' | 'collections' | 'pages', shop: number, title: string, id = 0) {
  const base = slugify(title) || 'muc'
  for (let i = 1; ; i++) { const h = i > 1 ? `${base}-${i}` : base; if (!get(`SELECT 1 FROM ${table} WHERE shop_id=? AND handle=? AND id<>?`, shop, h, id)) return h }
}
export const own = (table: 'products' | 'collections' | 'pages' | 'discounts' | 'customers' | 'orders', shop: Row, id: unknown): Row => get(`SELECT * FROM ${table} WHERE id=? AND shop_id=?`, Number(id) || 0, shop.id) ?? (() => { throw new Fail(404, 'Không tìm thấy mục này') })()
export const day = (t = Date.now()) => new Date(t + 7 * 36e5).toISOString().slice(0, 10)
export const vnd = (n: number) => n.toLocaleString('vi-VN') + 'đ'
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, '0')).join('')
export const token = (n = 24) => hex(crypto.getRandomValues(new Uint8Array(n)))
export const sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
const ROUNDS = 310000
async function derive(pw: string, salt: string, rounds: number) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: rounds }, key, 256))
}
export async function hashPass(pw: string) { const salt = token(16); return `${ROUNDS}:${salt}:${await derive(pw, salt, ROUNDS)}` }
export async function checkPass(pw: string, saved: string) { const [n, salt, h] = saved.split(':'), x = await derive(pw, salt, Number(n)); let d = 0; for (let i = 0; i < h.length; i++) d |= h.charCodeAt(i) ^ x.charCodeAt(i); return d === 0 }
const hits = new Map<string, { n: number; end: number }>()
export function limit(key: string, max: number, ms: number) {
  const now = Date.now(), h = hits.get(key)
  if (hits.size > 5000) for (const [k, v] of hits) if (v.end < now) hits.delete(k)
  if (!h || h.end < now) { hits.set(key, { n: 1, end: now + ms }); return }
  if (++h.n > max) throw new Fail(429, 'Bạn thao tác hơi nhanh, chờ ít phút rồi thử lại')
}
