import { MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { img, useData, type Row } from './lib.ts'
import { AREAS } from './places.ts'
import SIGHT_DATA from './sights.json'
import { Empty, Load, useTitle } from './ui.tsx'

const inMap = (s: Row) => { const a = AREAS[s.area]?.max; return !!(a && s.lat && s.lng > a[0] && s.lng < a[2] && s.lat > a[1] && s.lat < a[3]) }
export const SIGHTS: Row[] = (SIGHT_DATA as Row[]).map((s) => ({ ...s, onMap: inMap(s) }))
const CITIES = [...new Set(SIGHTS.map((s) => s.city as string))]
const pic = (s: Row) => img(`/photos/noi/${s.slug}.webp`)
const Card = ({ s }: { s: Row }) => <Link className="sight" to={`/du-lich/${s.slug}`}><img src={pic(s)} alt="" loading="lazy" /><span><b>{s.name}</b><span>{s.city}</span></span></Link>

export function Sights() {
  useTitle('Du lịch, di tích')
  const [city, setCity] = useState(''), l = SIGHTS.filter((s) => !city || s.city === city)
  return <main className="wrap page"><h1>Di tích, văn hoá, cảnh đẹp</h1>
    <p className="chips one-line" role="group" aria-label="Tỉnh thành"><button aria-pressed={!city} onClick={() => setCity('')}>Tất cả</button>{CITIES.map((c) => <button key={c} aria-pressed={city === c} onClick={() => setCity(city === c ? '' : c)}>{c}</button>)}</p>
    {city ? <div className="sights">{l.map((s) => <Card key={s.slug} s={s} />)}</div>
      : CITIES.map((c) => { const x = l.filter((s) => s.city === c); return <section key={c} className="trip-city"><header className="block-head"><h2>{c}</h2>{x.length > 2 && <button className="link" onClick={() => { setCity(c); scrollTo(0, 0) }}>Xem cả {x.length} nơi</button>}</header><div className="sight-row">{x.map((s) => <Card key={s.slug} s={s} />)}</div></section> })}</main>
}
export function Sight() {
  const { slug } = useParams(), s = SIGHTS.find((x) => x.slug === slug)
  useTitle(s?.name ?? 'Du lịch')
  if (!s) return <main className="wrap page"><Empty title="Không có nơi này"><Link className="btn" to="/du-lich">Xem các nơi khác</Link></Empty></main>
  const near = SIGHTS.filter((x) => x.city === s.city && x !== s).slice(0, 4)
  return <main className="sight-page"><div className="sight-top"><img src={pic(s)} alt={s.name} /><div className="wrap"><h1>{s.name}</h1><p>{s.city}</p></div></div>
    <div className="wrap page narrow"><p className="sight-text">{s.text}</p>
      <p className="row">{s.onMap && <Link className="btn" to={`/ban-do?khu=${s.area}&noi=${s.slug}`}><MapPin size={18} aria-hidden="true" /> Chỉ đường và quán quanh đây</Link>}{s.lat && <a className="btn quiet" href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`} target="_blank" rel="noreferrer">Mở Google Maps</a>}</p>
      <p className="muted">Thông tin trích từ <a href={s.wiki} target="_blank" rel="noreferrer">Wikipedia</a> (CC BY-SA 4.0). Ảnh: <a href={s.photo} target="_blank" rel="noreferrer">{s.by}</a>, {s.licUrl ? <a href={s.licUrl} target="_blank" rel="noreferrer">{s.lic}</a> : s.lic}, đã cắt cúp.</p></div>
    {!!near.length && <section className="wrap block"><h2>Cũng ở {s.city === 'Nơi khác' ? 'Việt Nam' : s.city}</h2><div className="sights">{near.map((x) => <Card key={x.slug} s={x} />)}</div></section>}</main>
}

const ago = (t: number) => { const m = Math.max(1, Math.round((Date.now() - t) / 6e4)); return m < 60 ? `${m} phút trước` : m < 1440 ? `${Math.round(m / 60)} giờ trước` : `${Math.round(m / 1440)} ngày trước` }
/** Mở trang lâu thì tin vẫn tự mới, mỗi 10 phút */
function useNews() {
  const q = useData('/news')
  useEffect(() => { const t = setInterval(q.reload, 6e5); return () => clearInterval(t) }, [q.reload])
  return q
}
const newsId = (x: Row) => x.url.match(/(\d+)\.\w+$/)?.[1] ?? encodeURIComponent(x.url)
const Item = ({ x }: { x: Row }) => <li><Link to={'/tin-tuc/' + newsId(x)}>{x.title}</Link><span className="muted">{x.source}, {ago(x.at)}{x.also.length > 0 && <span className="hot">Cả {x.also.join(', ')} cũng đăng</span>}</span></li>
export function HotNews() {
  const l: Row[] = useNews().data?.items ?? []
  return l.length ? <section className="wrap block"><header className="block-head"><h2>Tin nóng trong ngày</h2><Link to="/tin-tuc">Xem tất cả</Link></header><ul className="news">{l.slice(0, 6).map((x) => <Item key={x.url} x={x} />)}</ul></section> : null
}
export function News() {
  useTitle('Tin nóng trong ngày')
  const q = useNews(), [trip, setTrip] = useState(false)
  return <main className="wrap page narrow"><h1>Tin nóng trong ngày</h1><p className="chips" role="group" aria-label="Loại tin"><button aria-pressed={!trip} onClick={() => setTrip(false)}>Tất cả</button><button aria-pressed={trip} onClick={() => setTrip(true)}>Du lịch, văn hoá</button></p>
    <Load q={q}>{(d) => { const l = d.items.filter((x: Row) => !trip || x.trip); return l.length ? <><p className="muted">Cập nhật {ago(d.at)}. Tin nhiều báo cùng đăng đứng trước.</p><ul className="news one">{l.map((x: Row) => <Item key={x.url} x={x} />)}</ul></> : <Empty title="Chưa có tin nào"><p>Không lấy được tin lúc này. Thử lại sau ít phút.</p></Empty> }}</Load></main>
}
/** Đọc tin ngay trên trang: tóm tắt do báo phát qua RSS. Toàn văn thuộc bản quyền của báo nên chỉ dẫn đường */
export function NewsPage() {
  const { id } = useParams(), q = useNews(), all: Row[] = q.data?.items ?? [], at = all.findIndex((y) => newsId(y) === id), x = all[at]
  useTitle(x?.title ?? 'Tin trong ngày')
  return <main className="wrap page narrow"><p><Link to="/tin-tuc">Tin nóng trong ngày</Link></p><Load q={q}>{() => x ? <article className="story"><h1>{x.title}</h1><p className="muted">{x.source}, {ago(x.at)}</p>
    {x.sum && <p className="story-sum">{x.sum}</p>}
    {x.more?.map((m: Row) => <section key={m.url}><h2>{m.source} đưa tin</h2><p><b>{m.title}</b></p>{m.sum && <p>{m.sum}</p>}<p className="muted">Nguồn: <a href={m.url} target="_blank" rel="noreferrer">{m.source}</a>, {ago(m.at)}</p></section>)}
    <p className="muted">Tóm tắt do {x.source} phát hành. Toàn văn: <a href={x.url} target="_blank" rel="noreferrer">{x.source}</a></p>
    <h2>Đọc tiếp</h2><ul className="news one">{[...all.slice(at + 1), ...all.slice(0, at)].slice(0, 5).map((y) => <Item key={y.url} x={y} />)}</ul></article>
    : <Empty title="Tin này không còn trong danh sách"><Link className="btn" to="/tin-tuc">Xem tin mới</Link></Empty>}</Load></main>
}
export const HomeSights = () => SIGHTS.length ? <section className="wrap block"><header className="block-head"><h2>Đi đâu chơi</h2><Link to="/du-lich">Tất cả {SIGHTS.length} nơi</Link></header><div className="sights">{['Hạ Long', 'Hội An', 'Ninh Bình', 'Hà Nội', 'Sa Pa', 'Đà Nẵng', 'TP.HCM', 'Huế'].flatMap((c) => SIGHTS.find((s) => s.city === c) ?? []).map((s) => <Card key={s.slug} s={s} />)}</div></section> : null
