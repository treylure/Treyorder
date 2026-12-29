import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
export type Row = Record<string, any>
export const DEMO = __DEMO__
if (DEMO) await import('./demo/server.ts')
export const img = (u: string) => (u.startsWith('/anh/') ? (DEMO ? '.' + u : u) : DEMO ? ((globalThis as any).demoFiles?.get(u) ?? '') : u)

export class ApiError extends Error { status: number; constructor(m: string, s: number) { super(m); this.status = s } }
export async function api(path: string, body?: unknown, method = body === undefined ? 'GET' : 'POST'): Promise<any> {
  const file = body instanceof Blob, init: RequestInit = { method, ...(body !== undefined && { body: file ? body : JSON.stringify(body) }), ...(method !== 'GET' && { headers: { 'content-type': file ? body.type : 'application/json' } }) }
  if (method === 'DELETE' && body === undefined) init.body = '{}'
  let r: Response
  try { r = DEMO ? await (globalThis as any).demoApi('/api' + path, init) : await fetch('/api' + path, init) } catch { throw new ApiError('Không kết nối được. Kiểm tra mạng rồi thử lại', 0) }
  const d = await r.json().catch(() => ({ error: 'Máy chủ trả lời không đúng, thử lại sau' }))
  if (!r.ok || d?.error && path.split('?')[0] !== '/slug') throw new ApiError(d?.error ?? 'Có lỗi', r.status)
  return d
}
/** Tải dữ liệu; đổi đường dẫn thì giữ dữ liệu cũ cho tới khi có dữ liệu mới */
export function useData<T = any>(path: string | null) {
  const [s, set] = useState<{ data?: T; error?: string; path?: string }>({}), turn = useRef(0)
  const reload = useCallback(async () => { if (!path) return; const t = ++turn.current; try { const data = await api(path); if (t === turn.current) set({ data, path }) } catch (e) { if (t === turn.current) set({ error: (e as Error).message, path }) } }, [path])
  useEffect(() => { reload() }, [reload])
  return { data: s.data, error: s.path === path ? s.error : undefined, stale: s.path !== path, reload, set: (data: T) => set({ data, path: path ?? undefined }) }
}
export type Me = { user: Row | null; shop: Row | null; root: string; host: string | null }
export const App = createContext<{ me: Me; reload: () => Promise<void>; toast: (t: string) => void; dirty: { current: boolean } }>(null!)
export const useApp = () => useContext(App)
export const vnd = (n: number) => n.toLocaleString('vi-VN') + 'đ'
export const num = (n: number) => n.toLocaleString('vi-VN')
export const when = (t: number) => new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })
export const useTitle = (t: string) => useEffect(() => { document.title = t }, [t])
export function useAct() {
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const act = async (fn: () => Promise<unknown>) => { setBusy(true); setError(''); try { await fn(); return true } catch (e) { setError((e as Error).message); return false } finally { setBusy(false) } }
  return { busy, error, act, setError }
}
/** Địa chỉ web của shop. Có tên miền phụ thì dùng, không thì /s/<tên> */
export const webOf = (me: Me, slug: string) => (me.root ? `${slug}.${me.root}` : `${location.host}/s/${slug}`)
export const storeUrl = (me: Me, slug: string) => (me.root && !DEMO ? `${location.protocol}//${slug}.${me.root}${location.port ? ':' + location.port : ''}/` : `/s/${slug}`)
export const PAY: Row = { cod: 'Tiền mặt khi nhận', bank: 'Chuyển khoản' }
export const state = (o: Row) => (o.status === 'cancelled' ? 'Đã huỷ' : o.step === 'new' ? 'Chờ gửi' : o.step === 'sent' ? 'Đang giao' : 'Đã giao')
