// Video ngắn: đường dẫn từ TikTok, YouTube, Facebook, Instagram, phát bằng trình phát chính thức của nền tảng.
// Sàn chỉ giữ đường dẫn và tiêu đề, không tải video của người khác về. Video để sẵn trong máy phải có giấy phép mở.
import { readFile } from 'node:fs/promises'
import { all, get, run, type Row } from './db.ts'
import { checkGoods, Fail, oneOf, PREVIEW, shopOf, str, int } from './core.ts'

export const TOPICS = ['food', 'fashion', 'travel', 'craft', 'other'] as const
const NAME: Row = { tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', instagram: 'Instagram' }

/** Nhận ra nền tảng và mã video từ đường dẫn. Chỉ nhận đúng tên miền của nền tảng */
export function parse(raw: string): { source: string; ref: string; url: string } {
  const bad = new Fail('Dán đường dẫn đầy đủ của một video TikTok, YouTube, Facebook hoặc Instagram')
  if (!URL.canParse(raw)) throw bad
  const u = new URL(raw), h = u.hostname.replace(/^(www|m|web)\./, ''), p = u.pathname
  if (/^(vt|vm)\.tiktok\.com$/.test(h) || h === 'fb.watch') throw new Fail('Đây là đường dẫn rút gọn. Mở video trên trình duyệt rồi chép đường dẫn ở thanh địa chỉ')
  let m: RegExpMatchArray | null
  if (h === 'tiktok.com' && (m = p.match(/^\/(@[\w.-]{1,40})\/video\/(\d{8,25})/))) return { source: 'tiktok', ref: m[2], url: `https://www.tiktok.com/${m[1]}/video/${m[2]}` }
  if (h === 'youtube.com' || h === 'youtu.be') {
    const id = h === 'youtu.be' ? p.slice(1) : p.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1] ?? u.searchParams.get('v') ?? ''
    if (/^[\w-]{11}$/.test(id)) return { source: 'youtube', ref: id, url: p.startsWith('/shorts/') ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}` }
  }
  if (h === 'facebook.com' && (m = p.match(/^\/reel\/(\d{6,25})/) ?? p.match(/^\/[\w.]{2,60}\/videos\/(?:[\w-]+\/)?(\d{6,25})/) ?? (p === '/watch/' || p === '/watch' ? (u.searchParams.get('v') ?? '').match(/^(\d{6,25})$/) : null))) return { source: 'facebook', ref: m[1], url: p.startsWith('/watch') ? `https://www.facebook.com/watch/?v=${m[1]}` : 'https://www.facebook.com' + p }
  if (h === 'instagram.com' && (m = p.match(/^\/(?:reel|reels|p)\/([\w-]{5,20})/))) return { source: 'instagram', ref: m[1], url: `https://www.instagram.com/reel/${m[1]}/` }
  throw bad
}
/** TikTok và YouTube cho hỏi tiêu đề, tên kênh công khai qua oEmbed. Hỏi không được thì dùng tiêu đề người gửi gõ */
async function about(v: { source: string; url: string }): Promise<{ title: string; author: string }> {
  const at = ({ tiktok: 'https://www.tiktok.com/oembed?url=', youtube: 'https://www.youtube.com/oembed?format=json&url=' } as Row)[v.source]
  if (!at || process.env.NEWS_OFF) return { title: '', author: '' }
  try { const r = await fetch(at + encodeURIComponent(v.url), { signal: AbortSignal.timeout(5000) }), d = r.ok ? await r.json() as Row : {}; return { title: String(d.title ?? '').slice(0, 150), author: String(d.author_name ?? '').slice(0, 60) } } catch { return { title: '', author: '' } }
}
export async function add(user: Row, b: Row) {
  const v = parse(str(b.url, 'đường dẫn video', 300)), topic = oneOf(b.topic, 'Chủ đề', TOPICS), shop = shopOf(user.id)
  const old = get('SELECT status FROM videos WHERE source=? AND ref=?', v.source, v.ref)
  if (old) throw new Fail(old.status === 'no' ? 'Video này đã bị gỡ khỏi sàn' : old.status === 'wait' ? 'Video này đang chờ duyệt' : 'Video này đã có trên sàn', 409)
  let product: number | null = null
  if (b.product_id) {
    product = int(b.product_id, 'Sản phẩm', 1, 1e12)
    if (!shop || !get('SELECT 1 FROM products WHERE id=? AND shop_id=? AND active=1', product, shop.id)) throw new Fail('Chỉ gắn được sản phẩm của shop bạn', 403)
  }
  const a = await about(v), title = a.title || str(b.title, 'tiêu đề video', 150)
  checkGoods(title)
  // Chưa có quản trị sàn thì đăng thẳng, có rồi thì chờ duyệt như hàng hoá
  const { id } = run('INSERT INTO videos (source,ref,url,title,author,topic,user_id,shop_id,product_id,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)', v.source, v.ref, v.url, title, a.author || NAME[v.source], topic, user.id, shop?.id ?? null, product, PREVIEW ? 'wait' : 'ok', Date.now())
  return { id, status: PREVIEW ? 'wait' : 'ok' }
}
export function drop(uid: number, id: number) { if (!run('DELETE FROM videos WHERE id=? AND user_id=?', id, uid).changes) throw new Fail('Không tìm thấy video của bạn', 404) }
export const pending = () => all("SELECT v.id,v.source,v.url,v.title,v.author,v.topic,u.name AS sender FROM videos v LEFT JOIN users u ON u.id=v.user_id WHERE v.status='wait' ORDER BY v.id LIMIT 200")
export const decide = (id: number, ok: boolean) => { if (!run('UPDATE videos SET status=? WHERE id=?', ok ? 'ok' : 'no', id).changes) throw new Fail('Không tìm thấy video', 404) }

/* ---------- tự cập nhật ---------- */
const SEARCH: [string, string][] = [['food', 'ẩm thực đường phố Việt Nam'], ['fashion', 'phối đồ thời trang Việt Nam'], ['travel', 'du lịch Việt Nam'], ['craft', 'làng nghề thủ công Việt Nam']]
let last = 0
/** Có khoá YouTube Data API thì mỗi 6 giờ tự lấy video ngắn mới, chỉ lấy video chủ kênh cho phép nhúng */
export async function pull() {
  const key = process.env.YOUTUBE_API_KEY
  if (!key || Date.now() - last < 6 * 36e5) return
  last = Date.now()
  await Promise.all(SEARCH.map(async ([topic, q]) => {
    try {
      const p = new URLSearchParams({ part: 'snippet', type: 'video', videoDuration: 'short', videoEmbeddable: 'true', safeSearch: 'strict', regionCode: 'VN', relevanceLanguage: 'vi', order: 'viewCount', publishedAfter: new Date(Date.now() - 7 * 864e5).toISOString(), maxResults: '15', q, key })
      const r = await fetch('https://www.googleapis.com/youtube/v3/search?' + p, { signal: AbortSignal.timeout(8000) })
      if (!r.ok) return
      for (const x of ((await r.json()) as Row).items ?? []) if (/^[\w-]{11}$/.test(x.id?.videoId ?? '')) run("INSERT OR IGNORE INTO videos (source,ref,url,title,author,topic,license,status,created_at) VALUES ('youtube',?,?,?,?,?,'auto','ok',?)", x.id.videoId, 'https://www.youtube.com/shorts/' + x.id.videoId, unescape(x.snippet.title).slice(0, 150), unescape(x.snippet.channelTitle).slice(0, 60), topic, Date.now())
    } catch { /* lần sau lấy lại */ }
  }))
  // Điều khoản YouTube không cho giữ dữ liệu lấy qua API quá 30 ngày
  run("DELETE FROM videos WHERE license='auto' AND status='ok' AND created_at < ?", Date.now() - 30 * 864e5)
}
const unescape = (s: string) => String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

/** Video để sẵn: vài đường dẫn công khai và video giấy phép mở kèm theo mã nguồn */
let ready: Promise<void> | null = null
async function preset() {
  let l: Row[] = []
  try { l = JSON.parse(await readFile('web/public/video.json', 'utf8')) } catch { return }
  l.forEach((v, i) => run("INSERT OR IGNORE INTO videos (source,ref,url,title,author,topic,poster,license,status,created_at) VALUES (?,?,?,?,?,?,?,?,'ok',?)", v.source, v.ref, v.url, v.title, v.author, v.topic, v.poster ?? '', v.license ?? '', 1.75e12 - i))
}
export async function list(topic: string, user: Row | null) {
  await (ready ??= preset()); void pull()
  const t = TOPICS.includes(topic as never) ? topic : ''
  return all(`SELECT v.id,v.source,v.ref,v.url,v.title,v.author,v.topic,v.poster,v.license,v.status,(v.user_id IS NOT NULL AND v.user_id=?) AS mine,p.id AS product_id,p.name AS product_name,p.image AS product_image,
    (SELECT MIN(price) FROM variants x WHERE x.product_id=p.id AND x.active=1) AS price, s.name AS shop_name, s.slug
    FROM videos v LEFT JOIN products p ON p.id=v.product_id AND p.active=1 AND p.review='ok' LEFT JOIN shops s ON s.id=v.shop_id AND s.closed=0
    WHERE (v.status='ok' OR (v.status='wait' AND v.user_id=?)) AND (?='' OR v.topic=?) ORDER BY v.created_at DESC LIMIT 120`, user?.id ?? 0, user?.id ?? 0, t, t)
}
