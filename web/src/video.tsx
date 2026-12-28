// Video ngắn: lướt dọc từng video. Video của nền tảng khác phát bằng trình phát nhúng chính thức, chỉ nạp khi người xem đồng ý.
import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Flag, Link2, Play, Plus, Volume2, VolumeX, X } from 'lucide-react'
import { Link } from 'react-router'
import { api, DEMO, img, useApp, useData, vnd, type Row } from './lib.ts'
import { ReportForm } from './legal.tsx'
import { Empty, Err, Field, Load, Pic, useAct, useTitle } from './ui.tsx'

const SITE: Record<string, string> = { tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', instagram: 'Instagram' }
export const TOPICS: Record<string, string> = { food: 'Ăn uống', fashion: 'Thời trang', travel: 'Du lịch', craft: 'Thủ công', other: 'Khác' }
/** Địa chỉ trình phát nhúng theo tài liệu của từng nền tảng */
const player = (v: Row) => ({
  tiktok: `https://www.tiktok.com/player/v1/${v.ref}?autoplay=1&loop=1&rel=0&description=0`, youtube: `https://www.youtube-nocookie.com/embed/${v.ref}?autoplay=1&mute=1&playsinline=1&rel=0`,
  facebook: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(v.url)}&autoplay=1&mute=1&show_text=0`, instagram: `https://www.instagram.com/reel/${v.ref}/embed/`,
} as Record<string, string>)[v.source]
const KEY = 'trey:nhung'
const saved = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }

/** Link xem thử trên claude.ai chặn trình phát của trang ngoài; đặt ở nơi chứa web khác thì phát bình thường */
const BLOCKED = DEMO && ('claude' in globalThis || self !== top)
/** Chỉ liệt kê video phát được ngay tại chỗ, cộng với video chính mình vừa đăng */
export const playable = (l?: Row[]) => (l ?? []).filter((v) => !BLOCKED || !SITE[v.source] || v.mine)
/** Video lấy từ nền tảng nào thì ghi tên nền tảng đó */
const from = (v: Row) => SITE[v.source] ?? 'Wikimedia Commons'
/** Ô video nhỏ ở trang chủ */
export const Clip = ({ v }: { v: Row }) => <Link className={`clip t-${v.topic}`} to={`/video?xem=${v.id}`}>{v.poster && <img src={img(v.poster)} alt="" loading="lazy" />}<span className="clip-play" aria-hidden="true"><Play size={16} /></span><span className="clip-text"><b>{v.title}</b><span>{[...new Set([from(v), v.author])].join(', ')}</span></span></Link>

export function Videos() {
  useTitle('Video ngắn')
  const [topic, setTopic] = useState(''), q = useData('/videos'), all = playable(q.data), { me } = useApp(), [ok, setOk] = useState(saved), [sound, setSound] = useState(false), [now, setNow] = useState(0), [form, setForm] = useState(false)
  // Mục nào chưa có video thì không hiện nút
  const has = new Set(all.map((v) => v.topic))
  const box = useRef<HTMLDivElement>(null), first = useRef(new URLSearchParams(globalThis.location?.search).get('xem') ?? wanted()), l = all.filter((v) => !topic || v.topic === topic)
  const go = (n: number) => box.current?.children[Math.max(0, Math.min(l.length - 1, n))]?.scrollIntoView({ block: 'start' })
  useEffect(() => { const i = l.findIndex((v) => String(v.id) === first.current); if (i > 0) box.current!.children[i].scrollIntoView({ block: 'start', behavior: 'instant' }); if (l.length) first.current = '' }, [l.length])
  useEffect(() => {
    const el = box.current; if (!el) return
    const o = new IntersectionObserver((s) => s.forEach((x) => { if (x.isIntersecting) setNow([...el.children].indexOf(x.target)) }), { root: el, threshold: 0.6 })
    ;[...el.children].forEach((x) => o.observe(x)); return () => o.disconnect()
  }, [q.data, topic])
  const allow = () => { setOk(true); try { localStorage.setItem(KEY, '1') } catch { /* chỉ nhớ trong lần mở này */ } }
  return <main className="vids"><h1 className="sr">Video ngắn</h1>
    <div className="vids-bar"><p className="chips" role="group" aria-label="Chủ đề"><button aria-pressed={!topic} onClick={() => setTopic('')}>Tất cả</button>{Object.entries(TOPICS).filter(([k]) => k !== 'other' && has.has(k)).map(([k, n]) => <button key={k} aria-pressed={topic === k} onClick={() => setTopic(k)}>{n}</button>)}</p><button className="btn sun" onClick={() => setForm(!form)} aria-expanded={form}><Plus size={18} aria-hidden="true" /> Đăng video</button></div>
    {form && <div className="vids-form"><header><h2>Đăng video</h2><button className="icon" aria-label="Đóng" onClick={() => setForm(false)}><X size={20} /></button></header>{me.user ? <Add done={() => { setForm(false); q.reload() }} /> : <p className="row"><Link className="btn" to="/dang-nhap?ve=/video">Đăng nhập để đăng video</Link></p>}</div>}
    <Load q={q}>{() => l.length ? <><div className="vid-feed" ref={box} tabIndex={0} aria-label="Danh sách video" onKeyDown={(e) => { if (e.target !== e.currentTarget) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); go(now + (e.key === 'ArrowDown' ? 1 : -1)) } }}>{l.map((v: Row, i: number) => <One key={v.id} v={v} on={i === now} near={Math.abs(i - now) < 2} ok={ok} allow={allow} sound={sound} setSound={setSound} reload={q.reload} />)}</div>
      <p className="vid-step"><button className="icon" aria-label="Video trước" disabled={!now} onClick={() => go(now - 1)}><ChevronUp /></button><button className="icon" aria-label="Video sau" disabled={now >= l.length - 1} onClick={() => go(now + 1)}><ChevronDown /></button></p></>
      : <Empty title="Chưa có video nào"><p>Dán đường dẫn một video TikTok, YouTube, Facebook hoặc Instagram để mở đầu.</p></Empty>}</Load></main>
}
/** Bản xem trên web không đổi thanh địa chỉ, nên lấy video cần mở từ lần bấm gần nhất */
let last = ''
const wanted = () => { const x = last; last = ''; return x }
addEventListener('click', (e) => { const m = (e.target as Element).closest?.('a.clip')?.getAttribute('href')?.match(/xem=(\d+)/); if (m) last = m[1] }, true)

function One({ v, on, near, ok, allow, sound, setSound, reload }: { v: Row; on: boolean; near: boolean; ok: boolean; allow: () => void; sound: boolean; setSound: (b: boolean) => void; reload: () => void }) {
  const film = useRef<HTMLVideoElement>(null), { toast } = useApp(), [flag, setFlag] = useState(false), [stop, setStop] = useState(false), out = SITE[v.source]
  useEffect(() => { const f = film.current; if (!f) return; if (on && !stop) f.play().catch(() => setStop(true)); else f.pause(); if (!on) { f.currentTime = 0; setStop(false) } }, [on, stop, near])
  const share = () => navigator.clipboard.writeText(v.url).then(() => toast('Đã chép đường dẫn video'), () => toast(v.url))
  const act = async () => { try { await api('/videos/' + v.id, undefined, 'DELETE'); toast('Đã gỡ video'); reload() } catch (e) { toast((e as Error).message) } }
  return <article className="vid"><div className={`vid-screen t-${v.topic}`}><span className={`vid-from is-${v.source}`}>{from(v)}</span>
    {!out ? near && <video ref={film} src={img(v.ref)} poster={img(v.poster)} loop playsInline muted={!sound} preload={on ? 'auto' : 'metadata'} onClick={() => setStop(!stop)} />
      : on && ok && !BLOCKED ? <iframe src={player(v)} title={v.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-popups allow-presentation" />
        : <div className="vid-ask"><h2>{v.title}</h2><p>{v.author === out ? out : `${v.author} trên ${out}`}</p>{BLOCKED ? <p className="small">Bản xem thử này chưa phát được video {out}. Bản chính thức phát ngay tại đây.</p> : <><button className="btn sun" onClick={allow}><Play size={18} aria-hidden="true" /> Phát ở đây</button><p className="small">Video chạy bằng trình phát của {out}. Khi phát, {out} nhận địa chỉ mạng của bạn và có thể đặt cookie. Bấm một lần, các video sau tự phát.</p></>}</div>}
    {!out && stop && <button className="vid-play" aria-label="Phát" onClick={() => setStop(false)}><Play size={34} /></button>}
    {(!out || (ok && !BLOCKED)) && <div className="vid-text"><b>{v.title}</b><span>{out ? <>{v.author !== out && v.author + ', '}<a href={v.url} target="_blank" rel="noreferrer">{out}</a></> : <>Quay bởi {v.author}, <a href={v.url} target="_blank" rel="noreferrer">{v.license}</a>, đã cắt ngắn</>}</span></div>}
    {v.product_id && <Link className="vid-buy" to={`/p/${v.product_id}`}><span className="thumb"><Pic p={{ image: v.product_image }} /></span><span><b>{v.product_name}</b><span>{vnd(v.price)}</span></span><span className="btn">Mua</span></Link>}
    {v.status === 'wait' && <p className="vid-wait">Đang chờ duyệt, chỉ bạn thấy</p>}
  </div>
    <div className="vid-side">{!out && <button className="icon" aria-label={sound ? 'Tắt tiếng' : 'Bật tiếng'} onClick={() => setSound(!sound)}>{sound ? <Volume2 /> : <VolumeX />}</button>}<button className="icon" aria-label="Chép đường dẫn" onClick={share}><Link2 /></button><button className="icon" aria-label="Phản ánh video" aria-expanded={flag} onClick={() => setFlag(!flag)}><Flag /></button>{!!v.mine && <button className="icon" aria-label="Gỡ video của tôi" onClick={act}><X /></button>}</div>
    {flag && <div className="vids-form"><header><h2>Phản ánh video</h2><button className="icon" aria-label="Đóng" onClick={() => setFlag(false)}><X size={20} /></button></header><ReportForm kind="video" target={String(v.id)} label={v.title.slice(0, 110)} reason="noi-dung" done={() => setFlag(false)} /></div>}
  </article>
}

function Add({ done }: { done: () => void }) {
  const { me, toast } = useApp(), { busy, error, act } = useAct(), goods = useData(me.shop ? '/shop/products' : null), [f, setF] = useState({ url: '', title: '', topic: 'food', product_id: '' }), set = (p: Partial<typeof f>) => setF({ ...f, ...p })
  return <form onSubmit={(e) => { e.preventDefault(); act(async () => { const r = await api('/videos', f); toast(r.status === 'wait' ? 'Đã gửi, chờ quản trị sàn duyệt' : 'Đã đăng video'); done() }) }}>
    <Field label="Đường dẫn video" hint="TikTok, YouTube, Facebook, Instagram"><input required type="url" maxLength={300} value={f.url} onChange={(e) => set({ url: e.target.value })} placeholder="https://www.tiktok.com/@ten/video/..." /></Field>
    <Field label="Tiêu đề" hint="Video TikTok, YouTube để trống cũng được, sàn lấy theo video gốc"><input maxLength={150} value={f.title} onChange={(e) => set({ title: e.target.value })} /></Field>
    <Field label="Chủ đề"><select value={f.topic} onChange={(e) => set({ topic: e.target.value })}>{Object.entries(TOPICS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></Field>
    {!!goods.data?.length && <Field label="Gắn món đang bán" hint="Người xem bấm mua ngay dưới video"><select value={f.product_id} onChange={(e) => set({ product_id: e.target.value })}><option value="">Không gắn</option>{goods.data.map((p: Row) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>}
    <p className="muted">Chỉ đăng video công khai mà chủ kênh cho phép nhúng. Video có quảng cáo thì phải nói rõ trong tiêu đề.</p><Err>{error}</Err><button className="btn" disabled={busy}>Đăng</button></form>
}
/** Duyệt video người dùng gửi */
export function AdminVideos() {
  const q = useData('/admin/videos'), { busy, error, act } = useAct(), decide = (id: number, ok: boolean) => act(async () => { await api('/admin/videos/' + id, { ok }); q.reload() })
  return <><Err>{error}</Err><Load q={q}>{(l) => l.length ? <ul className="orders">{l.map((v: Row) => <li key={v.id}><p><b>{v.title}</b></p><p className="muted">{SITE[v.source]}, {TOPICS[v.topic]}, {v.sender ?? ''} gửi</p><p><a href={v.url} target="_blank" rel="noreferrer">Xem video gốc</a></p><p className="row"><button className="btn" disabled={busy} onClick={() => decide(v.id, true)}>Duyệt</button><button className="btn quiet" disabled={busy} onClick={() => decide(v.id, false)}>Từ chối</button></p></li>)}</ul> : <p className="muted">Không có video nào chờ duyệt.</p>}</Load></>
}
