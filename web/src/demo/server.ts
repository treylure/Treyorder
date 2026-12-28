// Bản xem trên web: chạy chính mã máy chủ ngay trong trình duyệt, với dữ liệu mẫu trong bộ nhớ.
import { app, userFromCookie } from '../../../server/app.ts'
import { join } from '../../../server/live.ts'
import { seed } from '../../../server/seed.ts'
import { getCookie } from './node.ts'

seed()
export const handle = async (path: string, init: RequestInit) => app.fetch(new Request('http://demo.local' + path, init))

/** Phòng live trong cùng một tab: nối thẳng hai đầu, không qua mạng */
export async function openLive(id: number): Promise<WebSocket> {
  const on: Record<string, (d?: unknown) => void> = {}
  const page = { readyState: 1, onmessage: null as null | ((e: { data: string }) => void), onclose: null, send: (s: string) => on.message?.(s), close: () => { page.readyState = 3; on.close?.() } }
  setTimeout(() => join({ readyState: 1, send: (s) => void setTimeout(() => page.onmessage?.({ data: s })), close: () => {}, on: (ev, fn) => (on[ev] = fn) }, id, userFromCookie('sid=' + (getCookie as () => string)())))
  return page as unknown as WebSocket
}
