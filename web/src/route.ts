// Tìm đường ngay trong trình duyệt trên mạng đường OpenStreetMap (scripts/route_data.py)
import { img } from './lib.ts'
import { meters } from './places.ts'

export type Mode = 'xe' | 'bo'
type LL = { lng: number; lat: number }
export type Step = { text: string; m: number }
export type Path = { line: [number, number][]; m: number; minutes: number; steps: Step[] }
type Net = { x: Float64Array; y: Float64Array; edges: number[][]; names: string[]; head: Int32Array; next: Int32Array; to: Int32Array }

const nets = new Map<string, Promise<Net>>()
function load(area: string) {
  if (!nets.has(area)) {
    const p = fetch(img(`/map/${area}-duong.json`)).then((r) => { if (!r.ok) throw new Error(); return r.json() }).then((d): Net => {
      const n = d.nodes.length / 2, x = new Float64Array(n), y = new Float64Array(n)
      for (let i = 0, a = 0, b = 0; i < n; i++) { a += d.nodes[2 * i]; b += d.nodes[2 * i + 1]; x[i] = a / 1e5; y[i] = b / 1e5 }
      // Mỗi cạnh có hai chiều: chiều 2e đi xuôi, 2e+1 đi ngược
      const head = new Int32Array(n).fill(-1), next = new Int32Array(d.edges.length * 2), to = new Int32Array(d.edges.length * 2)
      d.edges.forEach(([u, v]: number[], e: number) => { to[2 * e] = v; next[2 * e] = head[u]; head[u] = 2 * e; to[2 * e + 1] = u; next[2 * e + 1] = head[v]; head[v] = 2 * e + 1 })
      return { x, y, edges: d.edges, names: d.names, head, next, to }
    })
    p.catch(() => nets.delete(area)); nets.set(area, p)
  }
  return nets.get(area)!
}
/** Hệ số ngại đi theo hạng đường; vô cực là không được đi */
const COST: Record<Mode, number[]> = { xe: [1, 1.15, 1.7, Infinity], bo: [1.15, 1, 1, 1] }

type Snap = { e: number; k: number; pt: [number, number]; d: number; u: number }
const m2 = (a: [number, number], b: [number, number]) => meters({ lng: a[0], lat: a[1] }, { lng: b[0], lat: b[1] })
const length = (l: [number, number][]) => l.reduce((n, p, i) => (i ? n + m2(l[i - 1], p) : 0), 0)

/** Các chỗ trên mặt đường gần điểm p nhất: đoạn đường nào, ở đâu trên đoạn đó, cách p bao xa */
function snap(g: Net, p: LL, mode: Mode, take: number): Snap[] {
  const kx = Math.cos((p.lat * Math.PI) / 180) * 111320, ky = 110540, best: Snap[] = []
  g.edges.forEach((e, i) => {
    if (COST[mode][e[3]] === Infinity) return
    const lim = best.length < take ? 900 : best[take - 1].d
    if (Math.abs(g.x[e[0]] - p.lng) * kx > lim + e[2] || Math.abs(g.y[e[0]] - p.lat) * ky > lim + e[2]) return
    const l = shape(g, 2 * i)
    let s: Snap | null = null
    for (let k = 0; k + 1 < l.length; k++) {
      const ax = (l[k][0] - p.lng) * kx, ay = (l[k][1] - p.lat) * ky, dx = (l[k + 1][0] - l[k][0]) * kx, dy = (l[k + 1][1] - l[k][1]) * ky
      const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(ax + t * dx, ay + t * dy)
      if (d < (s?.d ?? lim)) s = { e: i, k, d, u: 0, pt: [l[k][0] + t * (l[k + 1][0] - l[k][0]), l[k][1] + t * (l[k + 1][1] - l[k][1])] }
    }
    if (!s) return
    s.u = Math.min(e[2], length([...l.slice(0, s.k + 1), s.pt]))
    best.push(s); best.sort((a, b) => a.d - b.d); best.length = Math.min(best.length, take)
  })
  return best
}
/** Từ chỗ s đi ra hai đầu đoạn đường; back là đi ngược chiều vẽ */
const half = (g: Net, s: Snap, back: boolean): [number, number][] => { const l = shape(g, 2 * s.e); return back ? [s.pt, ...l.slice(0, s.k + 1).reverse()] : [s.pt, ...l.slice(s.k + 1)] }
type Piece = { line: [number, number][]; e: number; m: number }
function search(g: Net, a: Snap, b: Snap, mode: Mode): Piece[] | null {
  const n = g.x.length, cost = new Float64Array(n + 1).fill(Infinity), via = new Int32Array(n + 1).fill(-1), done = new Uint8Array(n + 1)
  const end = { lng: b.pt[0], lat: b.pt[1] }, guess = (i: number) => (i === n ? 0 : meters({ lng: g.x[i], lat: g.y[i] }, end) * 0.98)
  const heap: [number, number][] = [], A = g.edges[a.e], B = g.edges[b.e], one = (e: number[]) => mode === 'xe' && !!e[5]
  // Hai điểm trên cùng một đoạn đường thì đi thẳng
  if (a.e === b.e && (b.u >= a.u || !one(A))) {
    const l = shape(g, 2 * a.e), mid = b.u >= a.u ? l.slice(a.k + 1, b.k + 1) : l.slice(b.k + 1, a.k + 1).reverse()
    return [{ line: [a.pt, ...mid, b.pt], e: a.e, m: Math.abs(a.u - b.u) }]
  }
  const push = (v: [number, number]) => { let i = heap.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= v[0]) break; heap[i] = heap[p]; i = p } heap[i] = v }
  const pop = () => { const top = heap[0], v = heap.pop()!; if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= v[0]) break; heap[i] = heap[c]; i = c } heap[i] = v } return top[1] }
  const relax = (v: number, c: number, h: number) => { if (!done[v] && c < cost[v]) { cost[v] = c; via[v] = h; push([c + guess(v), v]) } }
  relax(A[1], (A[2] - a.u) * COST[mode][A[3]], -2)
  if (!one(A)) relax(A[0], a.u * COST[mode][A[3]], -3)
  while (heap.length) {
    const u = pop()
    if (done[u]) continue
    done[u] = 1
    if (u === n) {
      const back = via[n] === 1, mid: Piece[] = []
      let i = back ? B[1] : B[0]
      const tail = { line: half(g, b, !back).reverse(), e: b.e, m: back ? B[2] - b.u : b.u }
      for (; via[i] >= 0; i = g.to[via[i] ^ 1]) mid.push({ line: shape(g, via[i]), e: via[i] >> 1, m: g.edges[via[i] >> 1][2] })
      return [{ line: half(g, a, via[i] === -3), e: a.e, m: via[i] === -3 ? a.u : A[2] - a.u }, ...mid.reverse(), tail]
    }
    if (u === B[0]) relax(n, cost[u] + b.u * COST[mode][B[3]], 0)
    if (u === B[1] && !one(B)) relax(n, cost[u] + (B[2] - b.u) * COST[mode][B[3]], 1)
    for (let h = g.head[u]; h >= 0; h = g.next[h]) {
      const e = g.edges[h >> 1]
      if (h & 1 && one(e)) continue
      if (COST[mode][e[3]] < Infinity) relax(g.to[h], cost[u] + e[2] * COST[mode][e[3]], h)
    }
  }
  return null
}
function shape(g: Net, h: number): [number, number][] {
  const e = g.edges[h >> 1], l: [number, number][] = [[g.x[e[0]], g.y[e[0]]]]
  for (let i = 6, x = Math.round(l[0][0] * 1e5), y = Math.round(l[0][1] * 1e5); i < e.length; i += 2) { x += e[i]; y += e[i + 1]; l.push([x / 1e5, y / 1e5]) }
  l.push([g.x[e[1]], g.y[e[1]]])
  return h & 1 ? l.reverse() : l
}
const angle = (a: [number, number], b: [number, number]) => Math.atan2((b[0] - a[0]) * Math.cos((a[1] * Math.PI) / 180), b[1] - a[1])
const WIND = ['bắc', 'đông bắc', 'đông', 'đông nam', 'nam', 'tây nam', 'tây', 'tây bắc']

export async function findPath(area: string, from: LL, to: LL, mode: Mode): Promise<Path | null> {
  const g = await load(area), A = snap(g, from, mode, 3), B = snap(g, to, mode, 3)
  let way: Piece[] | null = null, a = A[0], b = B[0]
  // Chỗ gần nhất có thể nằm trong ngõ một chiều không ra được, nên thử thêm vài chỗ lân cận
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [0, 2], [2, 2]]) if (A[i] && B[j] && (way = search(g, A[i], B[j], mode))) { a = A[i]; b = B[j]; break }
  if (!way) return null
  const line: [number, number][] = [[from.lng, from.lat]], steps: (Step & { name: string })[] = []
  let m = a.d + b.d, last = 0
  for (const { line: l, e: id, m: len } of way) {
    if (len < 1) { line.push(...l); continue }
    const e = g.edges[id], name = g.names[e[4]], cur = steps.at(-1), dir = angle(l[0], l[1])
    m += len
    let turn = ((dir - last) * 180) / Math.PI; turn = ((turn + 540) % 360) - 180
    if (!cur) steps.push({ name, m: len, text: `Đi về hướng ${WIND[((Math.round((dir * 4) / Math.PI) % 8) + 8) % 8]}${name ? ` trên ${name}` : ''}` })
    else if ((name && name !== cur.name) || Math.abs(turn) > 50) {
      const t = Math.abs(turn) < 25 ? 'Đi thẳng' : Math.abs(turn) > 150 ? 'Quay đầu' : `${Math.abs(turn) < 50 ? 'Chếch' : 'Rẽ'} ${turn > 0 ? 'phải' : 'trái'}`
      steps.push({ name: name || (Math.abs(turn) > 50 ? '' : cur.name), m: len, text: t + (name ? ` vào ${name}` : '') })
    } else cur.m += len
    last = angle(l[l.length - 2], l[l.length - 1])
    line.push(...l)
  }
  line.push([to.lng, to.lat])
  // Đoạn dưới 15 m không tên thường là chỗ nối giao lộ, gộp vào bước trước cho dễ đọc
  const tidy = steps.reduce<Step[]>((l, s) => { if (l.length && s.m < 15 && !s.name) l.at(-1)!.m += s.m; else l.push({ text: s.text, m: s.m }); return l }, [])
  return { line, m, minutes: Math.max(1, Math.round(m / (mode === 'xe' ? 330 : 75))), steps: tidy }
}
