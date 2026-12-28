import LOGOS from './logos.json'
import { AdminVideos } from './video.tsx'
import { ArrowLeft, Crosshair, MapPin, Navigation, Phone, Search as Glass, X } from 'lucide-react'
import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { api, date, DEMO, img, refreshAll, useApp, useData, type Row } from './lib.ts'
import { AREAS, directions, far, GROUPS, meters, norm, onGoogle, sample, score, telText, useArea, type Go, type Place } from './places.ts'
import { Empty, Err, Field, Load, ProductCard, ShopFront, StarInput, StarRow, Stars, uploadImage, useAct, useTitle } from './ui.tsx'
import { findPath, type Mode, type Path } from './route.ts'
import { AdminReports, Report } from './legal.tsx'
import { SIGHTS } from './trip.tsx'
import type { Box } from './map-view.tsx'

export const MapView = lazy(() => import('./map-view.tsx'))
const RADII = [300, 500, 1000, 2000]
type Item = { p?: Place; s?: Row; id: string; name: string; lng: number; lat: number; rate?: { n: number; avg: number }; m: number }

export function Explore() {
  useTitle('Bản đồ quán')
  const [sp, set] = useSearchParams(), { toast } = useApp(), area = AREAS[sp.get('khu') ?? ''] ? sp.get('khu')! : 'hcm'
  const q = useArea(area), over = useData('/places/' + area)
  const [dest, setDest] = useState<Go | null>(null), [radius, setRadius] = useState(500), [group, setGroup] = useState(''), [sort, setSort] = useState('sao'), [box, setBox] = useState<Box | null>(null), [only, setOnly] = useState(false), [limit, setLimit] = useState(40)
  const [path, setPath] = useState<Path | null>(null), [asking, setAsking] = useState<((p: { lat: number; lng: number }) => void) | null>(null)
  const sights = useMemo(() => SIGHTS.filter((s) => s.area === area && s.onMap), [area]), seen = sights.find((s) => s.slug === sp.get('noi')) ?? null
  const put = (o: Record<string, string>) => { const n = new URLSearchParams(sp); for (const [k, v] of Object.entries(o)) v ? n.set(k, v) : n.delete(k); set(n) }

  const shops: Row[] = useMemo(() => over.data?.shops ?? [], [over.data])
  const byPlace = useMemo(() => new Map(shops.filter((s) => s.place_id).map((s) => [s.place_id, s])), [shops])
  // Quán đã có chủ thì cộng cả sao của khách mua hàng trên Treyorder
  const places = useMemo(() => (q.data?.places ?? []).filter((p) => (!group || p.group === group) && !over.data?.hidden.includes(p.id)).map((p) => {
    const a = over.data?.ratings[p.id], s = byPlace.get(p.id), n = (a?.n ?? 0) + (s?.rating_count ?? 0)
    return n ? { ...p, rate: { n, avg: ((a?.avg ?? 0) * (a?.n ?? 0) + (s?.rating ?? 0) * (s?.rating_count ?? 0)) / n } } : p
  }), [q.data, over.data, byPlace, group])
  const signs = useMemo(() => shops.filter((s) => !group || s.kind === ({ cafe: 'food', shop: 'grocery' } as Row)[group] || s.kind === group), [shops, group])

  const items = useMemo(() => {
    const at = dest ?? (box ? { lng: (box.w + box.e) / 2, lat: (box.s + box.n) / 2 } : { lng: AREAS[area].at[0], lat: AREAS[area].at[1] })
    const l: Item[] = [...signs.filter((s) => !s.place_id).map((s) => ({ s, id: 'shop-' + s.id, name: s.name, lng: s.lng, lat: s.lat, rate: s.rating_count ? { n: s.rating_count, avg: s.rating } : undefined, m: meters(at, s as Place) })),
      ...places.map((p) => ({ p, s: byPlace.get(p.id), id: p.id, name: p.name, lng: p.lng, lat: p.lat, rate: p.rate, m: meters(at, p) }))]
    return l.filter((i) => (dest ? i.m <= radius : !box || (i.lng > box.w && i.lng < box.e && i.lat > box.s && i.lat < box.n)) && (!only || i.s))
      .sort((a, b) => (sort === 'sao' && score(b.rate) - score(a.rate)) || a.m - b.m)
  }, [places, signs, byPlace, dest, radius, box, sort, only, area])
  const slow = useDeferredValue(items)
  // Mở từ trang du lịch thì khoanh vùng quanh di tích đó
  useEffect(() => { if (seen) { setDest({ name: seen.name, kind: seen.kind, lng: seen.lng, lat: seen.lat }); setLimit(40) } }, [seen])

  const id = sp.get('quan'), shop = sp.get('shop')
  const picked = useMemo(() => q.data?.places.find((p) => p.id === id) ?? null, [q.data, id])
  const pickedShop = shops.find((s) => (picked ? s.place_id === picked.id : s.slug === shop)) ?? null
  const side = useRef<HTMLElement>(null)
  useEffect(() => { side.current?.scrollTo(0, 0); if (picked || pickedShop) scrollTo({ top: 0 }) }, [picked?.id, pickedShop?.id])
  useEffect(() => { setPath(null); setAsking(null) }, [area, id, shop, seen])
  const rated = slow.filter((i) => i.rate), best = rated.length ? rated.reduce((a, b) => (score(b.rate) > score(a.rate) ? b : a)) : null
  const go = (g: Go | null) => { setDest(g); setLimit(40); setSort(g ? sort : 'sao'); if (id || shop || seen) put({ quan: '', shop: '', noi: '' }) }
  const open = (i: Item) => put(i.p ? { quan: i.p.id, shop: '' } : { shop: i.s!.slug, quan: '' })
  const here = () => navigator.geolocation?.getCurrentPosition(({ coords: c }) => {
    const [w, s, e, n] = AREAS[area].max
    if (c.longitude < w || c.longitude > e || c.latitude < s || c.latitude > n) toast(`Bạn đang ở ngoài vùng bản đồ ${AREAS[area].name}`)
    else go({ name: 'Chỗ bạn đứng', kind: '', lng: c.longitude, lat: c.latitude })
  }, () => toast('Chưa lấy được vị trí. Kiểm tra quyền vị trí của trình duyệt'))

  return <main className="explore">
    <section ref={side} className="map-side" aria-label="Quán">
      <div className="map-find"><h1>Bạn muốn đến đâu?</h1>
        <div className="map-cities" role="group" aria-label="Thành phố">{Object.entries(AREAS).map(([k, a]) => <button key={k} aria-pressed={k === area} onClick={() => { setDest(null); setBox(null); put({ khu: k, quan: '', shop: '', noi: '' }) }}>{a.name}</button>)}</div>
        <Finder key={area} go={q.data?.go ?? []} places={q.data?.places ?? []} dest={dest} onGo={go} onPlace={(p) => put({ quan: p.id, shop: '' })} />
        {!DEMO && <button className="link" onClick={here}><Crosshair size={16} aria-hidden="true" /> Quanh chỗ tôi đứng</button>}
      </div>
      {picked || pickedShop ? <Detail key={picked?.id ?? shop} area={area} p={picked} s={pickedShop} dest={dest} photo={picked && over.data?.photos[picked.id]} back={() => put({ quan: '', shop: '' })} way={{ area, go: q.data?.go ?? [], places: q.data?.places ?? [], path, setPath, setAsking }} /> : <>
        {seen && <div className="map-seen"><img src={img(`/photos/noi/${seen.slug}.webp`)} alt="" /><h2>{seen.name}</h2><p><Link to={`/du-lich/${seen.slug}`}>Đọc về nơi này</Link></p><Way key={seen.slug} to={seen as Place} name={seen.name} from={null} way={{ area, go: q.data?.go ?? [], places: q.data?.places ?? [], path, setPath, setAsking }} /></div>}
        <div className="map-filter"><p className="chips" role="group" aria-label="Loại quán"><button aria-pressed={!group} onClick={() => setGroup('')}>Tất cả</button>{Object.entries(GROUPS).map(([k, g]) => <button key={k} aria-pressed={group === k} onClick={() => setGroup(group === k ? '' : k)}><i style={{ background: g.color }} />{g.name}</button>)}</p>
          <p className="map-sort">{dest && <select aria-label="Khoảng cách" value={radius} onChange={(e) => setRadius(+e.target.value)}>{RADII.map((m) => <option key={m} value={m}>Trong {far(m)}</option>)}</select>}
            <select aria-label="Xếp theo" value={sort} onChange={(e) => setSort(e.target.value)}><option value="sao">Đánh giá tốt trước</option><option value="gan">Gần trước</option></select>
            <label className="check"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} />Có quầy online</label></p></div>
        <div className="map-sum" role="status"><p><b>{slow.length.toLocaleString('vi-VN')} quán</b> {dest ? `trong ${far(radius)} quanh ${dest.name}` : 'trong khung bản đồ'}.</p>
          {best ? <p>Được chấm tốt nhất: <button className="link" onClick={() => open(best)}>{best.name}</button>, {best.rate!.avg.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} sao, cách {far(best.m)}.</p> : slow.length > 0 && <p>Chưa quán nào ở đây được chấm trên Treyorder. Mở một quán để xem đánh giá trên Google Maps, hoặc chấm sao giúp người đến sau.</p>}</div>
        {q.error ? <div className="map-sum"><Err>{q.error}</Err><button className="btn quiet" onClick={q.reload}>Tải lại</button></div> : <ul className="map-list">{slow.slice(0, limit).map((i) => <li key={i.id}><button onClick={() => open(i)}><Thumb i={i} photo={i.p && over.data?.photos[i.p.id]} /><span className="map-item"><b>{i.name}</b><span className="muted">{i.p ? i.p.kind : 'Shop Treyorder'}, {far(i.m)}</span><span className="muted">{i.p ? [i.p.street, i.p.ward].filter(Boolean).join(', ') : i.s!.address}</span>
          <span className="map-tags">{i.rate ? <Stars n={i.rate.avg} count={i.rate.n} /> : <span className="muted">Chưa ai chấm</span>}{i.s && <span className="has-shop">Có quầy online</span>}</span></span></button></li>)}</ul>}
        {slow.length > limit && <button className="btn quiet more" onClick={() => setLimit(limit + 60)}>Xem thêm quán</button>}
        {!slow.length && q.data && <Empty title="Không có quán nào ở đây"><p>{dest ? 'Tăng khoảng cách hoặc bỏ bớt bộ lọc.' : 'Kéo bản đồ sang chỗ khác hoặc thu nhỏ lại.'}</p></Empty>}
        <p className="map-note muted">Tên, địa chỉ và số điện thoại lấy từ dữ liệu mở Overture Maps, tháng 12/2026. Quán có thể đã đổi giờ hoặc chuyển chỗ, nên gọi trước khi đi. Quán thuộc chuỗi hiện logo của chuỗi. Ảnh mờ là ảnh minh hoạ theo loại quán, tới khi có người gửi ảnh thật hoặc chủ quán nhận quán.</p>
      </>}
    </section>
    <Suspense fallback={<div className="map-box"><p className="map-wait">Đang vẽ bản đồ…</p></div>}><MapView area={area} places={places} shops={signs} picked={picked ?? pickedShop} dest={dest} radius={radius} onPick={(p) => put({ quan: p.id, shop: '' })} onShop={(s) => put(s.place_id ? { quan: s.place_id, shop: '' } : { shop: s.slug, quan: '' })} onMove={setBox} sights={sights} onSight={(s) => put({ noi: s.slug, quan: '', shop: '' })} path={path} onPin={asking} /></Suspense>
  </main>
}

function Finder({ go, places, dest, onGo, onPlace, label = 'Nơi muốn đến' }: { label?: string; go: Go[]; places: Place[]; dest: Go | null; onGo: (g: Go | null) => void; onPlace: (p: Place) => void }) {
  const [t, setT] = useState(''), [open, setOpen] = useState(false), late = useDeferredValue(t)
  const keys = useMemo(() => go.map((g) => norm(g.name)), [go])
  const hits = useMemo(() => {
    const w = norm(late).trim().split(/\s+/).filter(Boolean)
    if (!w.length) return []
    const all = w.join(' '), ok = (k: string) => w.every((x) => k.includes(x)), rank = (k: string) => (k === all ? 0 : k.startsWith(all) ? 1 : k.includes(all) ? 2 : 3)
    const a = go.map((g, i) => ({ g, k: keys[i] })).filter((x) => ok(x.k)).sort((x, y) => rank(x.k) - rank(y.k)).slice(0, 6).map((x) => ({ g: x.g, p: undefined }))
    const b = places.filter((p) => ok(p.key)).sort((x, y) => rank(norm(x.name)) - rank(norm(y.name))).slice(0, 6).map((p) => ({ g: undefined, p }))
    return [...a, ...b]
  }, [late, go, places, keys])
  const pick = (h?: (typeof hits)[number]) => { if (!h) return; setOpen(false); if (h.g) { setT(h.g.name); onGo(h.g) } else { setT(''); onPlace(h.p!) } }
  return <span className="finder" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }} onKeyDown={(e) => {
    if (e.key === 'Escape') setOpen(false)
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) { e.preventDefault(); pick(hits[0]) }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const l = [...e.currentTarget.querySelectorAll<HTMLElement>('input, li button')], i = l.indexOf(document.activeElement as HTMLElement) + (e.key === 'ArrowDown' ? 1 : -1); l[Math.max(0, Math.min(l.length - 1, i))].focus() }
  }}>
    <Glass size={18} aria-hidden="true" /><input aria-label={label} placeholder="Chợ, đường, quán" autoComplete="off" value={t} onFocus={() => setOpen(true)} onChange={(e) => { setT(e.target.value); setOpen(true) }} />
    {(t || dest) && <button type="button" className="icon" aria-label="Xoá" onClick={() => { setT(''); onGo(null) }}><X size={18} /></button>}
    {open && t.trim() && <ul>{hits.map((h, i) => <li key={i}><button type="button" onClick={() => pick(h)}>{h.g ? <MapPin size={18} aria-hidden="true" /> : <i style={{ background: GROUPS[h.p!.group].color }} />}<span>{h.g?.name ?? h.p!.name}<small>{h.g?.kind ?? `${h.p!.kind}, ${h.p!.street}`}</small></span></button></li>)}{!hits.length && late === t && <li className="muted">Không thấy "{t}" ở thành phố này</li>}</ul>}
  </span>
}

function Detail({ area, p, s, dest, back, photo, way }: { area: string; p: Place | null; s: Row | null; dest: Go | null; back: () => void; photo?: string | null; way: WayTools }) {
  const at = p ?? (s as Row), addr = p ? [p.street, p.ward].filter(Boolean).join(', ') : s!.address, { toast } = useApp()
  const q = useData(p ? `/places/${area}/${p.id}` : null), shop = useData(s ? '/shops/' + s.slug : null)
  const reviews: Row[] = q.data?.reviews ?? [], n = reviews.length + (s?.rating_count ?? 0), avg = n ? (reviews.reduce((a, r) => a + r.stars, 0) + (s?.rating ?? 0) * (s?.rating_count ?? 0)) / n : 0
  const copy = () => navigator.clipboard.writeText(p!.tel).then(() => toast('Đã chép số điện thoại'), () => toast('Trình duyệt không cho chép, bạn chép tay giúp nhé'))
  return <article className="map-detail">
    <button className="link back" onClick={back}><ArrowLeft size={18} aria-hidden="true" /> Danh sách quán</button>
    {s ? <ShopFront s={s} /> : <Gallery p={p!} photos={reviews.filter((r) => r.image).map((r) => r.image)} first={photo} />}
    <h2>{p?.name ?? s!.name}</h2><p className="muted">{p?.kind ?? s!.slogan}</p>
    {n ? <Stars n={avg} count={n} /> : <p>Chưa ai chấm quán này trên Treyorder.</p>}
    <dl><dt>Địa chỉ</dt><dd>{addr}, {AREAS[area].name}{dest && `, cách ${dest.name} ${far(meters(dest, at as Place))}`}</dd>{p && <><dt>Điện thoại</dt><dd>{telText(p.tel)} <button className="link" onClick={copy}>Chép số</button></dd></>}{s?.hours && <><dt>Giờ mở</dt><dd>{s.hours}</dd></>}</dl>
    <p className="row">{s && <Link className="btn" to={`/s/${s.slug}`}>Vào quầy mua hàng</Link>}{p && <a className={s ? 'btn quiet' : 'btn'} href={'tel:' + p.tel}><Phone size={18} aria-hidden="true" /> Gọi quán</a>}</p>
    <Way to={at as Place} name={p?.name ?? s!.name} from={dest} way={way} />
    {p && <p className="map-links"><a href={onGoogle(`${p.name} ${addr} ${AREAS[area].name}`)} target="_blank" rel="noreferrer">Xem đánh giá trên Google Maps</a>{p.fb && <a href={'https://www.facebook.com/' + p.fb} target="_blank" rel="noreferrer">Trang Facebook</a>}{p.web && <a href={p.web} target="_blank" rel="noreferrer">Trang web</a>}</p>}
    {s ? <section><h3>Đang bán</h3><Load q={shop}>{(d) => <div className="products">{d.products.slice(0, 6).map((x: Row) => <ProductCard key={x.id} p={x} />)}</div>}</Load></section> : <Claim area={area} p={p!} claim={q.data?.claim} />}
    {p && <section><h3>Khách đã ghé nói gì</h3><RateForm area={area} p={p} mine={reviews.find((r) => r.mine)} />
      <Load q={q}>{() => reviews.length ? <ul className="reviews">{reviews.map((r, i) => <li key={i}><p><b>{r.name}</b> <StarRow n={r.stars} /> <span className="muted">{date(r.created_at)}</span></p>{r.body && <p>{r.body}</p>}{r.image && <img className="review-pic" src={img(r.image)} alt={`Ảnh ${r.name} gửi`} loading="lazy" />}{!r.mine && <Report kind="photo" target={r.id} label={`Nhận xét của ${r.name} ở ${p.name}`} />}</li>)}</ul> : <p className="muted">Chưa có nhận xét nào.</p>}</Load></section>}
    {p && <Report kind="place" target={p.id} label={p.name} text="Báo sai, yêu cầu gỡ" />}
  </article>
}

const inside = (area: string, p: { lng: number; lat: number }) => { const [w, s, e, n] = AREAS[area].max; return p.lng > w && p.lng < e && p.lat > s && p.lat < n }
function Thumb({ i, photo }: { i: Item; photo?: string }) {
  const real = photo || i.s?.cover, b = i.p && brandOf(i.p.id)
  if (!real && b) return <img className="map-thumb brand" src={img(`/logos/${b.file}.webp`)} alt="" loading="lazy" />
  return <img className={real ? 'map-thumb' : 'map-thumb sample'} src={img(real || sample(i.p ?? { name: i.name, group: 'food', kind: '' }))} alt="" loading="lazy" />
}
type Brand = { name: string; file: string; by: string; lic: string; page: string }
// Logo thật của chuỗi, chỉ gắn cho quán thuộc đúng chuỗi đó (scripts/logos.py)
const BRAND = new Map(Object.entries(LOGOS.ids as Record<string, string[]>).flatMap(([k, l]) => l.map((id) => [id, k] as const)))
const brandOf = (id: string) => (LOGOS.brands as Brand[]).find((b) => b.file === BRAND.get(id))
function Gallery({ p, photos, first }: { p: Place; photos: string[]; first?: string | null }) {
  const l = photos.length ? photos : first ? [first] : []
  if (l.length) return <div className="gallery" tabIndex={0} role="group" aria-label={`Ảnh ${p.name}`}>{l.map((x) => <img key={x} src={img(x)} alt="" />)}</div>
  const b = brandOf(p.id)
  if (b) return <figure className="gallery-brand"><img src={img(`/logos/${b.file}.webp`)} alt={'Logo ' + b.name} /><figcaption>Logo của {b.name}, chỉ để nhận ra quán. <a href={b.page} target="_blank" rel="noreferrer">Nguồn</a>. <a href={onGoogle(`${p.name} ${p.street} ${p.ward}`)} target="_blank" rel="noreferrer">Xem ảnh quán trên Google Maps</a></figcaption></figure>
  return <figure className="gallery-sample"><img src={img(sample(p))} alt="" /><figcaption>Ảnh minh hoạ. Chưa ai gửi ảnh thật của quán này. <a href={onGoogle(`${p.name} ${p.street} ${p.ward}`)} target="_blank" rel="noreferrer">Xem ảnh trên Google Maps</a></figcaption></figure>
}

type WayTools = { area: string; go: Go[]; places: Place[]; path: Path | null; setPath: (p: Path | null) => void; setAsking: (f: (() => (p: { lat: number; lng: number }) => void) | null) => void }
/** Chỉ đường ngay trên bản đồ của trang */
function Way({ to, name, from, way: { area, go, places, path, setPath, setAsking } }: { to: { lng: number; lat: number }; name: string; from: Go | null; way: WayTools }) {
  const [open, setOpen] = useState(false), [start, setStart] = useState<Go | null>(from), [mode, setMode] = useState<Mode>('xe'), [wait, setWait] = useState(false), { busy, error, act, setError } = useAct()
  const box = useRef<HTMLElement>(null)
  const find = (a: Go | null, m: Mode) => act(async () => {
    setPath(null)
    if (!a) return
    const r = await findPath(area, a, to, m).catch(() => { throw new Error('Không tải được mạng đường, thử lại nhé') })
    if (!r) throw new Error('Không tìm được đường từ chỗ này. Thử chọn điểm khác gần đường hơn')
    setPath(r)
    if (innerWidth < 861) scrollTo({ top: 0, behavior: 'smooth' })
  })
  const pick = (g: Go | null) => { setStart(g); setWait(false); setAsking(null); find(g, mode) }
  const byMap = () => { setWait(true); setError(''); if (innerWidth < 861) scrollTo({ top: 0, behavior: 'smooth' }); setAsking(() => (p) => pick({ name: 'Điểm đã chọn', kind: '', ...p })) }
  const here = () => navigator.geolocation?.getCurrentPosition(({ coords: c }) => { const g = { name: 'Chỗ bạn đứng', kind: '', lng: c.longitude, lat: c.latitude }; inside(area, g) ? pick(g) : setError(`Bạn đang ở ngoài vùng bản đồ ${AREAS[area].name}. Dùng nút Google Maps bên dưới`) }, () => setError('Chưa lấy được vị trí. Kiểm tra quyền vị trí của trình duyệt'))
  if (!open) return <p><button className="btn way-open" onClick={() => { setOpen(true); if (start) find(start, mode) }}><Navigation size={18} aria-hidden="true" /> Chỉ đường tới đây</button></p>
  return <section className="way" ref={box}><h3>Đường tới {name}</h3>
    <p className="way-from"><span>Đi từ</span>{start ? <button className="way-start" onClick={() => pick(null)}>{start.name}<X size={16} aria-label="Đổi điểm đi" /></button> : <Finder label="Đi từ đâu" go={go} places={places} dest={null} onGo={(g) => g && pick(g)} onPlace={(p) => pick({ name: p.name, kind: p.kind, lng: p.lng, lat: p.lat })} />}</p>
    {!start && <p className="row">{!DEMO && <button className="link" onClick={here}>Chỗ tôi đang đứng</button>}<button className="link" onClick={byMap}>{wait ? 'Bấm một điểm trên bản đồ…' : 'Chọn trên bản đồ'}</button></p>}
    <p className="chips" role="group" aria-label="Cách đi">{([['xe', 'Xe máy'], ['bo', 'Đi bộ']] as const).map(([k, n]) => <button key={k} aria-pressed={mode === k} onClick={() => { setMode(k); if (start) find(start, k) }}>{n}</button>)}</p>
    <Err>{error}</Err>{busy && <p role="status">Đang tìm đường…</p>}
    {path && <><p className="way-sum" role="status"><b>{far(path.m)}</b>, khoảng {path.minutes} phút</p><ol>{path.steps.map((s, i) => <li key={i}><span>{s.text}</span><span className="muted">{far(s.m)}</span></li>)}<li><span>Tới {name}</span></li></ol><p className="muted">Đường tính theo OpenStreetMap, chưa tính kẹt xe và đường cấm theo giờ.</p></>}
    <p><a href={directions(to) + (start ? `&origin=${start.lat},${start.lng}` : '')} target="_blank" rel="noreferrer">Mở chỉ đường trong Google Maps</a></p></section>
}

function RateForm({ area, p, mine }: { area: string; p: Place; mine?: Row }) {
  const { me, toast } = useApp(), [open, setOpen] = useState(false), [stars, setStars] = useState(5), [body, setBody] = useState(''), [image, setImage] = useState(''), { busy, error, act } = useAct()
  if (!me.user) return <p><Link to={`/dang-nhap?ve=${encodeURIComponent(`/ban-do?khu=${area}&quan=${p.id}`)}`}>Đăng nhập để chấm sao</Link></p>
  if (!open) return <button className="btn quiet" onClick={() => { setStars(mine?.stars ?? 5); setBody(mine?.body ?? ''); setImage(mine?.image ?? ''); setOpen(true) }}>{mine ? 'Sửa đánh giá của tôi' : 'Chấm sao, gửi ảnh quán'}</button>
  return <form className="review-form" onSubmit={(e) => { e.preventDefault(); act(async () => { await api(`/places/${area}/${p.id}/review`, { stars, body, image }); toast('Đã gửi đánh giá'); setOpen(false); refreshAll() }) }}><StarInput value={stars} onChange={setStars} /><Field label="Nhận xét"><textarea rows={3} maxLength={600} value={body} onChange={(e) => setBody(e.target.value)} /></Field><label className="upload cover">{image && <img src={img(image)} alt="" />}<span>{busy ? 'Đang gửi…' : image ? 'Đổi ảnh' : 'Thêm ảnh bạn chụp ở quán'}</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { const f = e.target.files?.[0]; if (f) act(async () => setImage(await uploadImage(f))) }} /></label><Err>{error}</Err><button className="btn" disabled={busy}>Gửi đánh giá</button></form>
}

function Claim({ area, p, claim }: { area: string; p: Place; claim?: Row | null }) {
  const { me } = useApp(), { busy, error, act } = useAct(), back = encodeURIComponent(`/ban-do?khu=${area}&quan=${p.id}`)
  if (claim?.status === 'pending') return <div className="claim"><h3>Đang chờ xác nhận chủ quán</h3><p>Treyorder sẽ gọi tới {telText(p.tel)}, số đang ghi của quán. Bạn đọc mã <b className="code">{claim.code}</b> cho người gọi.</p></div>
  return <div className="claim"><p>Quán chưa mở quầy trên Treyorder. Muốn mua gì, bạn gọi hoặc nhắn thẳng cho quán.</p>
    <h3>Bạn là chủ quán này?</h3><p>Nhận quán để logo và hàng của bạn hiện ngay trên bản đồ.</p>{claim?.status === 'rejected' && <p>Lần trước chưa xác nhận được. Bạn có thể gửi lại.</p>}<Err>{error}</Err>
    {!me.user ? <Link className="btn quiet" to={`/dang-nhap?ve=${back}`}>Đăng nhập để nhận quán</Link> : !me.shop ? <Link className="btn quiet" to="/ban-hang">Mở shop trước, rồi nhận quán</Link>
      : me.shop.place_id ? <p className="muted">Shop của bạn đã gắn với một quán khác.</p> : <button className="btn quiet" disabled={busy} onClick={() => act(async () => { await api(`/places/${area}/${p.id}/claim`, {}); refreshAll() })}>Nhận quán cho {me.shop.name}</button>}</div>
}

/** Trong khu quản lý shop: xem hoặc cắm vị trí shop */
export function ShopPin() {
  useTitle('Vị trí trên bản đồ')
  const { me, reload, toast } = useApp(), s = me.shop!, q = useData('/shop/place'), nav = useNavigate(), { busy, error, act } = useAct()
  const [area, setArea] = useState<string>(s.area ?? 'hcm'), [pin, setPin] = useState<{ lat: number; lng: number } | null>(s.lat ? { lat: s.lat, lng: s.lng } : null), none = useMemo(() => [], [])
  const save = (b: Row) => act(async () => { await api('/shop/place', b, 'PUT'); await reload(); refreshAll(); toast(b.lat === null ? 'Đã gỡ shop khỏi bản đồ' : 'Shop đã hiện trên bản đồ') })
  if (s.place_id) return <><h1>Vị trí trên bản đồ</h1><p>Shop đã gắn với <b>{q.data?.place_name}</b>. Biển hiệu và hàng của bạn đang hiện ở đó.</p><p><Link className="btn" to={`/ban-do?khu=${s.area}&quan=${s.place_id}`}>Xem trên bản đồ</Link></p></>
  return <><h1>Vị trí trên bản đồ</h1>
    {q.data?.status === 'pending' && <div className="claim"><h2>Đang chờ xác nhận {q.data.place_name}</h2><p>Treyorder sẽ gọi tới {telText(q.data.tel)}. Bạn đọc mã <b className="code">{q.data.code}</b> cho người gọi.</p></div>}
    <p>Quán của bạn có sẵn trên bản đồ? <button className="link" onClick={() => nav('/ban-do?khu=' + area)}>Tìm và nhận quán</button>. Chưa có thì bấm vào bản đồ bên dưới để cắm vị trí shop.</p>
    <Field label="Thành phố"><select value={area} onChange={(e) => { setArea(e.target.value); setPin(null) }}>{Object.entries(AREAS).map(([k, a]) => <option key={k} value={k}>{a.name}</option>)}</select></Field>
    <Suspense fallback={<div className="map-box small" />}><div className="pin-map"><MapView area={area} places={none} shops={none} picked={null} dest={null} radius={0} onPick={() => {}} onShop={() => {}} onMove={() => {}} pin={pin} onPin={setPin} /></div></Suspense>
    <Err>{error}</Err><p className="row"><button className="btn" disabled={busy || !pin} onClick={() => save({ area, ...pin })}>Lưu vị trí</button>{s.lat && <button className="btn quiet" disabled={busy} onClick={() => { setPin(null); save({ lat: null }) }}>Gỡ khỏi bản đồ</button>}</p></>
}

/** Quản trị sàn duyệt yêu cầu nhận quán */
export function Approve() {
  useTitle('Quản trị sàn')
  const { me } = useApp(), [tab, setTab] = useState('hang')
  if (!me.admin) return <main className="wrap page"><Empty title="Trang này dành cho quản trị sàn"><Link className="btn" to="/">Về trang chủ</Link></Empty></main>
  return <main className="wrap page narrow"><h1>Quản trị sàn</h1><p className="chips" role="group" aria-label="Việc cần làm">{[['hang', 'Hàng chờ duyệt'], ['video', 'Video'], ['quan', 'Nhận quán'], ['phan-anh', 'Phản ánh']].map(([k, n]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{n}</button>)}</p>{tab === 'hang' ? <Goods /> : tab === 'video' ? <AdminVideos /> : tab === 'quan' ? <Claims /> : <AdminReports />}</main>
}
function Goods() {
  const q = useData('/admin/goods'), { toast } = useApp(), { busy, error, act } = useAct()
  const decide = (id: number, ok: boolean) => act(async () => { await api('/admin/goods/' + id, { ok }); toast(ok ? 'Đã duyệt, hàng hiện ở quầy' : 'Đã từ chối'); refreshAll() })
  return <><p className="lead">Hàng mới hoặc vừa đổi tên, mô tả, ảnh. Từ chối hàng cấm, hàng giả, hàng dùng nhãn hiệu trái phép.</p><Err>{error}</Err>
    <Load q={q}>{(l) => l.length ? <ul className="orders goods-wait">{l.map((p: Row) => <li key={p.id}>{p.image && <img src={img(p.image)} alt="" />}<header><b>{p.name}</b><span className="num">{Number(p.price ?? 0).toLocaleString('vi-VN')}đ</span></header><p className="muted">{p.category}. Shop <Link to={`/s/${p.slug}`}>{p.shop_name}</Link></p><p>{p.description}</p><footer><span /><button className="btn quiet" disabled={busy} onClick={() => decide(p.id, false)}>Từ chối</button><button className="btn" disabled={busy} onClick={() => decide(p.id, true)}>Duyệt</button></footer></li>)}</ul> : <Empty title="Không có hàng nào chờ duyệt" />}</Load></>
}
function Claims() {
  const { toast } = useApp(), q = useData('/admin/claims'), { busy, error, act } = useAct()
  const decide = (id: number, ok: boolean) => act(async () => { await api('/admin/claims/' + id, { ok }); toast(ok ? 'Đã duyệt, shop hiện trên bản đồ' : 'Đã từ chối'); refreshAll() })
  return <><p className="lead">Gọi số đang ghi của quán và hỏi mã. Đúng mã mới duyệt.</p><Err>{error}</Err>
    <Load q={q}>{(l) => l.length ? <ul className="orders">{l.map((c: Row) => <li key={c.id}><header><b>{c.place_name}</b><span className="code">Mã {c.code}</span></header><p>{c.address}</p><p>Gọi <a href={'tel:' + c.tel}>{telText(c.tel)}</a></p><p className="muted">Shop xin nhận: <Link to={`/s/${c.slug}`}>{c.shop_name}</Link>, {c.owner}, {telText(c.phone)}</p><footer><span /><button className="btn quiet" disabled={busy} onClick={() => decide(c.id, false)}>Từ chối</button><button className="btn" disabled={busy} onClick={() => decide(c.id, true)}>Đúng mã, duyệt</button></footer></li>)}</ul> : <Empty title="Không có yêu cầu nào đang chờ" />}</Load></>
}
