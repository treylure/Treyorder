// Tin trong ngày từ RSS của các báo. Chỉ giữ tiêu đề, nguồn, giờ đăng và đường dẫn; bài đầy đủ đọc ở báo gốc.
import { readFile } from 'node:fs/promises'
import type { Row } from './db.ts'

export const FEEDS = [
  ['Tuổi Trẻ', 'https://tuoitre.vn/home.rss'], ['Tuổi Trẻ', 'https://tuoitre.vn/du-lich.rss'], ['Tuổi Trẻ', 'https://tuoitre.vn/van-hoa.rss'],
  ['Thanh Niên', 'https://thanhnien.vn/rss/home.rss'], ['Thanh Niên', 'https://thanhnien.vn/rss/du-lich.rss'],
] as const
const NAMES: Row = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const text = (s = '') => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&#(x?)([\da-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10) || 32)).replace(/&(\w+);/g, (m, n) => NAMES[n] ?? m).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
const tag = (x: string, t: string) => x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1]

/** Tuổi Trẻ ghi giờ Việt Nam mà không kèm múi giờ */
const when = (s: string) => Date.parse(/(GMT|UTC|Z|[+-]\d{4})$/.test(s) ? s : s + ' +0700')

export function parse(xml: string, source: string, feed: string): Row[] {
  const site = new URL(feed).hostname
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/g)].flatMap(([x]) => {
    const title = text(tag(x, 'title')).slice(0, 200), url = text(tag(x, 'link')), at = when(text(tag(x, 'pubDate')))
    if (!title || !URL.canParse(url) || !at) return []
    const u = new URL(url)
    return u.protocol === 'https:' && (u.hostname === site || u.hostname.endsWith('.' + site)) ? [{ title, url: u.href, source, at, trip: /du-lich|van-hoa/.test(feed) }] : []
  })
}
const STOP = new Set('và của là có cho với các những một được trong khi ở tại từ đến về ra vào bị vì sau trước người việt nam ngày năm tháng không như nhiều hơn để đã sẽ đang'.split(' '))
const keys = (t: string) => { const w = t.toLowerCase().split(/[^\p{L}\d]+/u).filter((x) => x && !STOP.has(x)); return new Set(w.slice(1).map((x, i) => w[i] + ' ' + x)) }
/** Tin nóng là tin nhiều báo cùng đăng; cùng số báo thì tin mới hơn đứng trước */
export function rank(l: Row[], now = Date.now()): Row[] {
  const seen = new Set<string>(), groups: { k: Set<string>; l: Row[] }[] = []
  for (const x of l.filter((x) => x.at > now - 864e5 && x.at < now + 36e5).sort((a, b) => b.at - a.at)) {
    if (seen.has(x.url)) continue
    seen.add(x.url)
    const k = keys(x.title), g = groups.find((g) => [...k].filter((y) => g.k.has(y)).length >= 3)
    if (g) { g.l.push(x); k.forEach((y) => g.k.add(y)) } else groups.push({ k, l: [x] })
  }
  return groups.map(({ l }): Row => ({ ...l[0], trip: l.some((x) => x.trip), also: [...new Set(l.map((x) => x.source))].filter((s) => s !== l[0].source) }))
    .sort((a, b) => b.also.length - a.also.length || b.at - a.at).slice(0, 60)
}
export async function pull() {
  const got = await Promise.all(FEEDS.map(async ([source, url]) => {
    try { const r = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { accept: 'application/rss+xml, application/xml' } }); return r.ok ? parse(await r.text(), source, url) : [] } catch { return [] }
  }))
  return { at: Date.now(), items: rank(got.flat()) }
}
let last: { at: number; items: Row[] } | null = null, busy: Promise<void> | null = null, tried = 0
/** Trang tổng hợp tin phải có giấy phép (Nghị định 147/2024/NĐ-CP), nên máy chủ thật chỉ bật khi đã khai số giấy phép */
export const newsOn = () => !!process.env.NEWS_LICENSE
export async function news() {
  if (!newsOn()) return { at: 0, items: [], off: true }
  if (Date.now() - tried > 10 * 6e4 && !process.env.NEWS_OFF) {
    tried = Date.now()
    busy = pull().then((n) => { if (n.items.length) last = n }).finally(() => { busy = null })
  }
  if (!last) await busy
  // Bản xem trên web không gọi được trang báo, nên đọc bản tin đã lấy sẵn
  if (!last || process.env.NEWS_OFF) try { return JSON.parse(await readFile('web/public/news.json', 'utf8')) } catch { return { at: 0, items: [] } }
  // Dẫn lại tin không sớm hơn 1 giờ so với báo gốc
  return { ...last, items: last.items.filter((x) => x.at < Date.now() - 36e5) }
}
