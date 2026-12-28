// Phòng livestream: bình luận, thả tim, ghim món và bắt tay WebRTC.
// Hình đi thẳng từ điện thoại của shop tới từng người xem, máy chủ này chỉ chuyển tín hiệu.
import type { Server } from 'node:http'
import { WebSocketServer } from 'ws'
import { get, run, type Row } from './db.ts'
import { live, product } from './core.ts'

type Sock = { readyState: number; send(s: string): void; close(code?: number, why?: string): void; on(ev: any, fn: (data?: any) => void): unknown }
type Peer = { id: string; ws: Sock; name: string; host: boolean; last: number }
type Room = { peers: Map<string, Peer>; chat: Row[]; hearts: number; ending?: NodeJS.Timeout }
const rooms = new Map<number, Room>()
const MAX_VIEWERS = 30
let nextId = 1

const send = (p: Peer, m: Row) => p.ws.readyState === 1 && p.ws.send(JSON.stringify(m))
const cast = (r: Room, m: Row) => { for (const p of r.peers.values()) send(p, m) }
const hostOf = (r: Room) => [...r.peers.values()].find((p) => p.host)
const viewers = (r: Room) => [...r.peers.values()].filter((p) => !p.host).length

export function endLive(id: number) {
  run("UPDATE lives SET status='ended' WHERE id=?", id)
  const r = rooms.get(id)
  if (!r) return
  clearTimeout(r.ending)
  cast(r, { t: 'ended' })
}
/** Báo vào phòng live khi có người chốt đơn */
export function announceOrder(orderIds: number[]) {
  for (const id of orderIds) {
    const o = get('SELECT o.live_id, u.name, (SELECT SUM(qty) FROM order_items WHERE order_id=o.id) AS n FROM orders o JOIN users u ON u.id=o.user_id WHERE o.id=?', id)
    const r = o?.live_id && rooms.get(o.live_id)
    if (r) cast(r, { t: 'order', name: String(o.name).split(' ').at(-1), n: o.n })
  }
}

export function attachLive(server: Server, whoIs: (cookie: string) => Row | null) {
  run("UPDATE lives SET status='ended' WHERE status='live'") // máy chủ vừa khởi động lại, không còn ai phát
  const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 })
  server.on('upgrade', (req, socket, head) => {
    const m = req.url?.match(/^\/ws\/live\/(\d+)$/)
    if (!m) return socket.destroy()
    // Chỉ nhận kết nối từ chính trang này
    try { if (!req.headers.origin || new URL(req.headers.origin).hostname !== (req.headers.host ?? '').replace(/:\d+$/, '')) return socket.destroy() } catch { return socket.destroy() }
    wss.handleUpgrade(req, socket, head, (ws) => join(ws, Number(m[1]), whoIs(req.headers.cookie ?? '')))
  })
}

export function join(ws: Sock, id: number, user: Row | null) {
  let l: Row
  try { l = live(id) } catch { return ws.close() }
  const r: Room = rooms.get(id) ?? { peers: new Map(), chat: [], hearts: 0 }
  rooms.set(id, r)
  const host = !!user && user.id === l.owner_id
  if (host) hostOf(r)?.ws.close(4001, 'replaced')
  else if (viewers(r) >= MAX_VIEWERS) return ws.close(4002, 'full')
  const me: Peer = { id: String(nextId++), ws, host, name: host ? l.shop_name : user ? user.name.split(' ').at(-1) : 'Khách', last: 0 }
  r.peers.set(me.id, me)
  send(me, { t: 'hello', host, status: l.status, chat: r.chat, hearts: r.hearts, pinned: l.pinned_id })
  const count = () => { const n = viewers(r); cast(r, { t: 'viewers', n }); run('UPDATE lives SET peak=MAX(peak,?) WHERE id=?', n, id) }
  count()

  ws.on('message', (data) => {
    let m: Row
    try { m = JSON.parse(String(data)) } catch { return }
    if (!m || typeof m !== 'object') return
    if (m.t === 'signal') {
      const to = me.host ? r.peers.get(String(m.to)) : hostOf(r)
      if (to) send(to, { t: 'signal', from: me.id, data: m.data })
    } else if (m.t === 'watch') { const h = hostOf(r); if (h && !me.host) send(h, { t: 'viewer', id: me.id }) }
    else if (m.t === 'chat') {
      const text = String(m.text ?? '').trim().slice(0, 200)
      if (!user) return send(me, { t: 'error', text: 'Đăng nhập để bình luận' })
      if (!text || Date.now() - me.last < 700) return
      me.last = Date.now()
      const c = { id: nextId++, name: me.name, text, host: me.host }
      r.chat = [...r.chat.slice(-49), c]
      cast(r, { t: 'chat', c })
    } else if (m.t === 'heart') { if (Date.now() - me.last < 120) return; me.last = Date.now(); r.hearts++; cast(r, { t: 'heart', n: r.hearts }) }
    else if (me.host && m.t === 'start') {
      if (live(id).status === 'ended') return
      clearTimeout(r.ending)
      run("UPDATE lives SET status='live' WHERE id=?", id)
      cast(r, { t: 'started' })
      for (const p of r.peers.values()) if (!p.host) send(me, { t: 'viewer', id: p.id })
    } else if (me.host && m.t === 'pin') {
      const pid = Number(m.id) || null
      try { if (pid && product(pid).shop_id !== l.shop_id) return } catch { return }
      run('UPDATE lives SET pinned_id=? WHERE id=?', pid, id)
      cast(r, { t: 'pin', id: pid })
    } else if (me.host && m.t === 'end') endLive(id)
  })
  ws.on('error', () => ws.close())
  ws.on('close', () => {
    r.peers.delete(me.id)
    if (me.host && !hostOf(r)) {
      cast(r, { t: 'paused' })
      // Mất mạng thì chờ một phút, quá đó coi như đã tắt live
      if (live(id).status === 'live') { clearTimeout(r.ending); r.ending = setTimeout(() => { if (!hostOf(r)) endLive(id) }, 60_000); r.ending.unref?.() }
    } else if (!me.host) { const h = hostOf(r); if (h) send(h, { t: 'left', id: me.id }) }
    if (r.peers.size) count(); else if (live(id).status !== 'live') rooms.delete(id)
  })
}
