import { createContext, useCallback, useContext, useEffect, useState } from 'react'

export type Row = Record<string, any>
export type Me = { user: Row | null; shop: Row | null; cart: number; agents: Row[]; llm: string | null; ice: RTCIceServer[]; demo: boolean; news: boolean; admin: boolean }
export class ApiError extends Error { status: number; constructor(m: string, s: number) { super(m); this.status = s } }

/** true ở bản xem trên web: máy chủ chạy ngay trong trình duyệt, không có backend */
declare const __DEMO__: boolean
export const DEMO = __DEMO__
/** Bản nhớ tạm để chuyển trang không phải chờ; trang vẫn tải lại dữ liệu mới ở phía sau */
const cache = new Map<string, { at: number; data: any }>()

export async function api<T = any>(path: string, body?: unknown, method = body === undefined ? 'GET' : 'POST'): Promise<T> {
  const blob = body instanceof Blob
  let r: Response
  const init: RequestInit = { method, headers: method === 'GET' ? {} : { 'content-type': blob ? body.type || 'image/unknown' : 'application/json' }, body: method === 'GET' ? undefined : blob ? body : JSON.stringify(body ?? {}) }
  try {
    if (__DEMO__) r = await (await import('./demo/server.ts')).handle('/api' + path, init)
    else r = await fetch('/api' + path, init)
  } catch { throw new ApiError('Mất kết nối. Kiểm tra mạng rồi thử lại', 0) }
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new ApiError(data.error ?? 'Có lỗi xảy ra, thử lại nhé', r.status)
  if (method === 'GET') cache.set(path, { at: Date.now(), data })
  else if (/^\/(login|logout|register)$/.test(path)) cache.clear()
  return data
}

/** Trợ lý vừa sửa dữ liệu thì mọi trang đang mở tải lại */
export const refreshAll = () => dispatchEvent(new Event('trey:refresh'))
export function useData<T = any>(path: string | null) {
  const [s, set] = useState<{ path: string | null; data?: T; error?: string }>(() => ({ path, data: path ? cache.get(path)?.data : undefined }))
  const [n, bump] = useState(0)
  const reload = useCallback(() => bump((x) => x + 1), [])
  useEffect(() => { addEventListener('trey:refresh', reload); return () => removeEventListener('trey:refresh', reload) }, [reload])
  useEffect(() => {
    if (!path) return
    const hit = cache.get(path)
    if (hit && s.path !== path) set({ path, data: hit.data })
    if (hit && !n && Date.now() - hit.at < 1500) return
    let on = true
    api<T>(path).then((data) => on && set({ path, data }), (e) => on && set({ path, error: e.message }))
    return () => { on = false }
  }, [path, n])
  const mine = s.path === path
  return { data: mine ? s.data : path ? cache.get(path)?.data : undefined, error: mine ? s.error : undefined, reload }
}

export const App = createContext<{ me: Me; reload: () => Promise<void>; toast: (t: string) => void; ask: (text: string, agent?: string) => void }>(null as any)
export const useApp = () => useContext(App)

/** Đường dẫn ảnh trong dữ liệu thành đường dẫn tải được */
export const img = (src: string) => (!DEMO ? src : src.startsWith('/uploads/') ? ((globalThis as any).demoFiles?.get(src) ?? '') : '.' + src)
export const coverOf = (s: Row) => img(s.cover || `/photos/shop-${s.kind || 'food'}.webp`)
/** Dữ liệu chính của từng trang, tải trước khi chuyển sang */
export function pageData(path: string, search: string): string | null {
  const m = path.match(/^\/(p|s|live)\/([^/]+)$/)
  if (m) return { p: '/products/', s: '/shops/', live: '/lives/' }[m[1]] + m[2]
  if (path === '/ban-do') return '/places/' + (new URLSearchParams(search).get('khu') ?? 'hcm')
  if (path === '/tim') return '/search?' + new URLSearchParams(search)
  return ({ '/': '/home', '/tin-tuc': '/news', '/phan-anh': '/legal', '/duyet-quan': '/admin/claims', '/live': '/lives', '/voucher': '/vouchers', '/don': '/orders', '/ban-hang': '/shop/stats', '/ban-hang/don': '/shop/orders', '/ban-hang/hang': '/shop/products', '/ban-hang/voucher': '/shop/vouchers', '/ban-hang/danh-gia': '/shop/reviews', '/ban-hang/live': '/shop/lives' } as Record<string, string>)[path] ?? null
}

export const vnd = (n: number) => Number(n).toLocaleString('vi-VN') + 'đ'
export const when = (t: number) => new Date(t).toLocaleString('vi-VN', { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })
export const date = (t: number) => new Date(t).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' })
export const KINDS: Record<string, string> = { food: 'Đồ ăn, thức uống', fashion: 'Quần áo', grocery: 'Tạp hoá', craft: 'Gốm, đồ thủ công' }
export const FONTS: Record<string, string> = { bungee: 'Chữ khối', pacifico: 'Chữ cọ mềm', paytone: 'Chữ tròn', lobster: 'Chữ nghiêng' }
