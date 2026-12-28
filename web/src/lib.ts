import { createContext, useCallback, useContext, useEffect, useState } from 'react'

export type Row = Record<string, any>
export type Me = { user: Row | null; shop: Row | null; cart: number; agents: Row[]; llm: string | null; ice: RTCIceServer[]; demo: boolean }
export class ApiError extends Error { status: number; constructor(m: string, s: number) { super(m); this.status = s } }

export async function api<T = any>(path: string, body?: unknown, method = body === undefined ? 'GET' : 'POST'): Promise<T> {
  const blob = body instanceof Blob
  let r: Response
  try {
    r = await fetch('/api' + path, { method, headers: method === 'GET' ? {} : { 'content-type': blob ? body.type || 'image/unknown' : 'application/json' }, body: method === 'GET' ? undefined : blob ? body : JSON.stringify(body ?? {}) })
  } catch { throw new ApiError('Mất kết nối. Kiểm tra mạng rồi thử lại', 0) }
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new ApiError(data.error ?? 'Có lỗi xảy ra, thử lại nhé', r.status)
  return data
}

/** Trợ lý vừa sửa dữ liệu thì mọi trang đang mở tải lại */
export const refreshAll = () => dispatchEvent(new Event('trey:refresh'))
export function useData<T = any>(path: string | null) {
  const [s, set] = useState<{ path: string | null; data?: T; error?: string }>({ path })
  const [n, bump] = useState(0)
  const reload = useCallback(() => bump((x) => x + 1), [])
  useEffect(() => { addEventListener('trey:refresh', reload); return () => removeEventListener('trey:refresh', reload) }, [reload])
  useEffect(() => {
    if (!path) return
    let on = true
    api<T>(path).then((data) => on && set({ path, data }), (e) => on && set({ path, error: e.message }))
    return () => { on = false }
  }, [path, n])
  const mine = s.path === path
  return { data: mine ? s.data : undefined, error: mine ? s.error : undefined, reload }
}

export const App = createContext<{ me: Me; reload: () => Promise<void>; toast: (t: string) => void; ask: (text: string, agent?: string) => void }>(null as any)
export const useApp = () => useContext(App)

export const vnd = (n: number) => Number(n).toLocaleString('vi-VN') + 'đ'
export const when = (t: number) => new Date(t).toLocaleString('vi-VN', { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })
export const date = (t: number) => new Date(t).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' })
export const KINDS: Record<string, string> = { food: 'Đồ ăn, thức uống', fashion: 'Quần áo', grocery: 'Tạp hoá', craft: 'Gốm, đồ thủ công' }
export const FONTS: Record<string, string> = { bungee: 'Chữ khối', pacifico: 'Chữ cọ mềm', paytone: 'Chữ tròn', lobster: 'Chữ nghiêng' }
