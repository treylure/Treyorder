import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router'
import { Check as Tick, Menu, Minus, Plus, Search, ShoppingBag, Trash2, X } from 'lucide-react'
import { api, img, PAY, state, useAct, useApp, useData, useTitle, vnd, when, type Row } from './lib.ts'
import { Err, Field, Load, Pic } from './ui.tsx'
import { SECTIONS, vars, type Section, type Theme } from '../../server/theme.ts'
import { PHOTOS } from '../../server/photos.ts'
import { AREAS } from './areas.ts'

type Line = { id: number; qty: number }
type Ctx = { shop: Row; base: string; cart: Line[]; setCart: (l: Line[]) => void; preview?: boolean; samples?: Row[] | boolean }
const Shop = createContext<Ctx>(null!), useShop = () => useContext(Shop)

/** Đường dẫn trong web của shop thì chuyển trang ngay, đường dẫn ngoài thì mở như thường */
function Go({ to, children, ...rest }: { to: string; children: ReactNode; className?: string }) {
  const { base } = useShop()
  return to.startsWith('/') ? <Link to={base + (to === '/' ? base ? '' : '/' : to)} {...rest}>{children}</Link> : <a href={to} {...rest}>{children}</a>
}
const Paras = ({ t }: { t: string }) => <>{t.split(/\n{2,}/).map((p, i) => p.trim() && <p key={i}>{p}</p>)}</>

function useCart(id: number): [Line[], (l: Line[]) => void] {
  const key = 'gio:' + id, [l, set] = useState<Line[]>(() => { try { return JSON.parse(localStorage.getItem(key) ?? '[]') } catch { return [] } })
  return [l, (n) => { set(n); try { localStorage.setItem(key, JSON.stringify(n)) } catch { /* trình duyệt chặn lưu: giỏ chỉ sống trong trang này */ } }]
}
/** Khung web của shop: màu, phông, đầu trang, chân trang */
export function Frame({ shop, theme, base, children, preview, samples }: { shop: Row; theme: Theme; base: string; children: ReactNode; preview?: boolean; samples?: Row[] | boolean }) {
  const [cart, setCart] = useCart(preview ? 0 : shop.id), [menu, setMenu] = useState(false), [find, setFind] = useState(false), n = cart.reduce((a, l) => a + l.qty, 0), nav = useNavigate()
  const credits = [...new Set(theme.sections.filter((s) => !s.hidden && s.set.image?.startsWith('/anh/')).map((s) => s.set.image.slice(5)))].map((k) => PHOTOS[k]).filter(Boolean)
  const style = useMemo(() => vars(theme) as CSSProperties, [theme])
  return <Shop.Provider value={{ shop, base, cart, setCart, preview, samples }}><div className={`sf t-${theme.preset}`} style={style}>
    {theme.notice && <p className="sf-notice">{theme.notice}</p>}
    <header className="sf-top"><div className="sf-wrap">
      <button className="ico sf-burger" aria-label={menu ? 'Đóng menu' : 'Mở menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
      <Go to="/" className="sf-name">{shop.logo ? <img src={img(shop.logo)} alt={shop.name} /> : shop.name}</Go>
      <nav className={menu ? 'open' : ''} aria-label="Menu" onClick={() => setMenu(false)}>{shop.menu.map((m: Row, i: number) => <Go key={i} to={m.link}>{m.label}</Go>)}</nav>
      <span className="sf-tools"><button className="ico" aria-label="Tìm" aria-expanded={find} onClick={() => setFind(!find)}><Search size={21} /></button><Go to="/gio" className="ico sf-bag"><ShoppingBag size={21} /><span className="sr">Giỏ hàng, {n} món</span>{n > 0 && <b aria-hidden="true">{n}</b>}</Go></span>
    </div>{find && <form className="sf-wrap sf-find" role="search" onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get('q'); setFind(false); nav(`${base}/tim?q=${encodeURIComponent(String(q))}`) }}><input name="q" type="search" aria-label="Tìm sản phẩm" placeholder="Tìm sản phẩm" autoFocus /><button className="sf-btn">Tìm</button></form>}</header>
    <main id={preview ? undefined : 'chinh'}>{children}</main>
    <footer className="sf-foot"><div className="sf-wrap"><div><b>{shop.name}</b>{shop.address && <p>{shop.address}</p>}{shop.phone && <p><a href={'tel:' + shop.phone}>{shop.phone}</a></p>}{shop.email && <p><a href={'mailto:' + shop.email}>{shop.email}</a></p>}</div>{shop.pages.length > 0 && <nav aria-label="Trang thông tin">{shop.pages.map((p: Row) => <Go key={p.handle} to={'/trang/' + p.handle}>{p.title}</Go>)}</nav>}<p className="sf-by">Web bán hàng làm bằng Treyorder{credits.map((c) => <span key={c.page}><br />Ảnh: <a href={c.page} target="_blank" rel="noreferrer">{c.by}</a>, {c.lic}</span>)}</p></div></footer>
  </div></Shop.Provider>
}

/* ---------- khối trên trang chủ ---------- */
const Card = ({ p }: { p: Row }) => { const off = p.compare > p.price ? Math.round((1 - p.price / p.compare) * 100) : 0; return <li><Go to={'/sp/' + p.handle} className="sf-card"><span className="sf-pic"><Pic src={p.images[0]} name={p.title} />{p.images[1] && <img className="two" src={img(p.images[1])} alt="" loading="lazy" />}{!p.in_stock ? <i>Hết hàng</i> : off > 0 && <i className="sale">Giảm {off}%</i>}</span><span className="sf-title">{p.title}</span><span className="sf-price">{p.price_max > p.price && 'Từ '}{vnd(p.price)}{off > 0 && <s>{vnd(p.compare)}</s>}</span></Go></li> }
const Ghost = () => <li><span className="sf-card"><span className="sf-pic"><Pic /></span><span className="sf-title">Tên sản phẩm</span><span className="sf-price">Giá bán</span></span></li>
function Products({ set }: { set: Row }) {
  const { shop, samples } = useShop(), q = useData<Row[]>(samples ? null : `/s/${shop.slug}/products${set.collection ? '?collection=' + set.collection : ''}`), l = Array.isArray(samples) ? samples : q.data ?? []
  if (!samples && q.data && !l.length) return <section className="sf-wrap sf-sec"><h2>{set.title}</h2><p className="sf-dim">Chưa có sản phẩm nào ở đây.</p></section>
  const c = shop.collections.find((x: Row) => x.id === set.collection)
  return <section className="sf-wrap sf-sec"><header><h2>{set.title}</h2>{l.length > set.count && <Go to={c ? '/bst/' + c.handle : '/tat-ca'}>Xem tất cả</Go>}</header><ul className="sf-grid">{samples === true ? [0, 1, 2, 3].map((n) => <Ghost key={n} />) : l.slice(0, set.count).map((p) => <Card key={p.id} p={p} />)}</ul></section>
}
/** Khối ảnh bìa chưa có ảnh thì ghép từ ảnh sản phẩm của shop */
function Collage() {
  const { shop, samples } = useShop(), q = useData<Row[]>(samples ? null : `/s/${shop.slug}/products`), l = (Array.isArray(samples) ? samples : q.data ?? []).filter((p) => p.images[0]).slice(0, 3)
  return l.length ? <span className={'sf-collage n' + l.length} aria-hidden="true">{l.map((p) => <img key={p.id} src={img(p.images[0])} alt="" />)}</span> : null
}
function Block({ s }: { s: Section }) {
  const { shop } = useShop(), v = s.set
  if (s.type === 'banner') return <section className={`sf-banner ${v.look} ${v.image && img(v.image) ? 'has' : ''}`}>{v.image && img(v.image) ? <img src={img(v.image)} alt="" /> : <Collage />}<div className="sf-wrap"><div><h1>{v.title}</h1>{v.text && <p>{v.text}</p>}{v.button && <Go to={v.link || '/tat-ca'} className="sf-btn">{v.button}</Go>}</div></div></section>
  if (s.type === 'products') return <Products set={v} />
  if (s.type === 'collections') return shop.collections.length ? <section className="sf-wrap sf-sec"><h2>{v.title}</h2><ul className="sf-cols">{shop.collections.map((c: Row) => <li key={c.id}><Go to={'/bst/' + c.handle}><span className="sf-pic"><Pic src={c.image} name={c.title} /></span><b>{c.title}</b></Go></li>)}</ul></section> : null
  if (s.type === 'story') return <section className={`sf-wrap sf-sec sf-story ${v.side}`}><span className="sf-pic"><Pic src={v.image} name={shop.name} /></span><div><h2>{v.title}</h2><Paras t={v.text} /></div></section>
  if (s.type === 'text') return <section className="sf-wrap sf-sec sf-text">{v.title && <h2>{v.title}</h2>}<Paras t={v.text} /></section>
  if (s.type === 'faq') return <section className="sf-wrap sf-sec sf-text"><h2>{v.title}</h2>{v.items.map((i: Row, n: number) => <details key={n}><summary>{i.q}</summary><Paras t={i.a} /></details>)}</section>
  return <section className="sf-contact"><div className="sf-wrap"><h2>{v.title}</h2><p>{v.text}</p>{shop.phone && <a className="sf-btn" href={'tel:' + shop.phone}>Gọi {shop.phone}</a>}{shop.address && <p>{shop.address}</p>}{!shop.phone && !shop.address && shop.email && <a className="sf-btn" href={'mailto:' + shop.email}>{shop.email}</a>}</div></section>
}
export const Front = ({ theme, pick, on }: { theme: Theme; pick?: (id: string) => void; on?: string }) => <>{theme.sections.filter((s) => !s.hidden).map((s) => pick ? <div key={s.id} className={on === s.id ? 'pick on' : 'pick'} data-n={SECTIONS[s.type].name} onClickCapture={(e) => { e.preventDefault(); e.stopPropagation(); pick(s.id) }}><Block s={s} /></div> : <Block key={s.id} s={s} />)}</>

/** Thu nhỏ cả trang cho vừa khung, vẫn dàn trang theo bề ngang thật của máy */
export function Mini({ width, children }: { width: number; children: ReactNode }) {
  const r = useRef<HTMLDivElement>(null), [box, set] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => { const e = r.current!, f = () => set({ w: e.clientWidth, h: e.clientHeight }); f(); const o = new ResizeObserver(f); o.observe(e); return () => o.disconnect() }, [])
  const k = box.w / width || 1
  return <div className="mini" ref={r}><div style={{ width, height: box.h / k, transform: `scale(${k})` }}>{children}</div></div>
}

/* ---------- các trang ---------- */
const sorts = [['', 'Mới nhất'], ['gia-tang', 'Giá thấp trước'], ['gia-giam', 'Giá cao trước'], ['ten', 'Tên A đến Z']]
function List({ find }: { find?: boolean }) {
  const { shop } = useShop(), { handle } = useParams(), [sp, set] = useSearchParams(), sort = sp.get('xep') ?? '', term = sp.get('q') ?? '', c = handle && shop.collections.find((x: Row) => x.handle === handle)
  const q = useData<Row[]>(`/s/${shop.slug}/products?` + new URLSearchParams({ ...(handle && { collection: handle }), ...(find && { q: term }), sort })), title = find ? `Kết quả cho "${term}"` : c ? c.title : handle ? 'Không có bộ sưu tập này' : 'Tất cả sản phẩm'
  useTitle(`${title} | ${shop.name}`)
  return <div className="sf-wrap sf-page"><h1>{title}</h1>{c?.body && <p className="sf-lead">{c.body}</p>}<div className="sf-bar"><p className="sf-dim">{q.data ? `${q.data.length} sản phẩm` : ''}</p><select aria-label="Xếp theo" value={sort} onChange={(e) => { const n = new URLSearchParams(sp); e.target.value ? n.set('xep', e.target.value) : n.delete('xep'); set(n, { replace: true }) }}>{sorts.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></div>
    <Load q={q}>{(l) => l.length ? <ul className="sf-grid">{l.map((p) => <Card key={p.id} p={p} />)}</ul> : <p className="sf-dim">{find ? 'Không có món nào khớp. Thử từ ngắn hơn.' : 'Chưa có sản phẩm nào.'}</p>}</Load></div>
}
const Qty = ({ n, max, set }: { n: number; max: number; set: (n: number) => void }) => <span className="sf-qty"><button type="button" aria-label="Bớt một" disabled={n <= 1} onClick={() => set(n - 1)}><Minus size={16} /></button><b aria-live="polite">{n}</b><button type="button" aria-label="Thêm một" disabled={n >= max} onClick={() => set(n + 1)}><Plus size={16} /></button></span>
function Product() {
  const { shop } = useShop(), { handle } = useParams(), q = useData<Row>(`/s/${shop.slug}/products/${handle}`)
  return <div className="sf-wrap sf-page"><Load q={q.stale ? { ...q, data: undefined } : q}>{(p) => <Buy key={p.id} p={p} />}</Load></div>
}
function Buy({ p }: { p: Row }) {
  const { shop, cart, setCart, base } = useShop(), nav = useNavigate(), first = p.variants.find((v: Row) => v.left) ?? p.variants[0]
  const [opts, setOpts] = useState<string[]>(first.opts), [n, setN] = useState(1), [pic, setPic] = useState(0), [added, setAdded] = useState(false), v: Row | undefined = p.variants.find((x: Row) => x.opts.join('\n') === opts.join('\n'))
  useTitle(`${p.title} | ${shop.name}`)
  const have = cart.find((l) => l.id === v?.id)?.qty ?? 0, room = v ? v.left - have : 0
  const put = () => { setCart(have ? cart.map((l) => l.id === v!.id ? { ...l, qty: l.qty + n } : l) : [...cart, { id: v!.id, qty: n }]); setN(1) }
  return <><div className="sf-product"><div className="sf-shots"><span className="sf-pic"><Pic src={p.images[pic]} name={p.title} alt={p.title} /></span>{p.images.length > 1 && <ul>{p.images.map((u: string, i: number) => <li key={u}><button aria-label={`Ảnh ${i + 1}`} aria-pressed={i === pic} onClick={() => setPic(i)}><img src={img(u)} alt="" /></button></li>)}</ul>}</div>
    <div className="sf-info">{p.status !== 'active' && <p className="sf-draft">Bản nháp, chỉ bạn thấy</p>}<h1>{p.title}</h1><p className="sf-price big">{v ? <>{vnd(v.price)}{v.compare > v.price && <s>{vnd(v.compare)}</s>}</> : 'Không có loại này'}</p>
      {p.options.map((o: Row, i: number) => <fieldset key={o.name}><legend>{o.name}</legend>{o.values.map((x: string) => { const t = p.variants.find((y: Row) => y.opts.every((z: string, j: number) => z === (j === i ? x : opts[j]))); return <label key={x} className={t?.left ? '' : 'out'}><input type="radio" name={'o' + i} checked={opts[i] === x} onChange={() => { setOpts(opts.map((y, j) => (j === i ? x : y))); setN(1); setAdded(false) }} /><span>{x}</span></label> })}</fieldset>)}
      {v && v.left > 0 && v.left <= 5 && <p className="sf-dim">Còn {v.left} món</p>}
      {v && room > 0 ? <><Qty n={Math.min(n, room)} max={room} set={setN} /><div className="sf-acts"><button className="sf-btn line" onClick={() => { put(); setAdded(true) }}>Thêm vào giỏ</button><button className="sf-btn" onClick={() => { put(); nav(base + '/thanh-toan') }}>Mua ngay</button></div></> : <p className="sf-none">{have && v?.left ? 'Trong giỏ đã có hết số còn lại.' : v ? 'Loại này đã hết hàng.' : 'Shop không bán loại này.'}</p>}
      <p role="status" className="sf-added">{added && <><Tick size={18} aria-hidden="true" />Đã thêm vào giỏ. <Go to="/gio">Xem giỏ</Go></>}</p>
      {p.body && <div className="sf-body"><Paras t={p.body} /></div>}</div></div>
    {p.more.length > 0 && <section className="sf-sec"><h2>Xem thêm</h2><ul className="sf-grid">{p.more.map((x: Row) => <Card key={x.id} p={x} />)}</ul></section>}</>
}
function useQuote(more: Row) {
  const { shop, cart } = useShop(), key = JSON.stringify({ items: cart, ...more }), [q, set] = useState<Row | null>(null), [error, setErr] = useState('')
  useEffect(() => { let live = true; if (!cart.length) { set(null); return } api(`/s/${shop.slug}/quote`, JSON.parse(key)).then((d) => { if (live) { set({ ...d, key }); setErr('') } }, (e) => live && setErr(e.message)); return () => { live = false } }, [key, shop.slug, cart.length])
  return { q, error, fresh: q?.key === key }
}
const None = () => <div className="sf-wrap sf-page"><h1>Giỏ hàng đang trống</h1><p><Go to="/tat-ca" className="sf-btn">Xem hàng</Go></p></div>
function Cart() {
  const { shop, cart, setCart } = useShop(), { q, error } = useQuote({}); useTitle(`Giỏ hàng | ${shop.name}`)
  if (!cart.length) return <None />
  return <div className="sf-wrap sf-page sf-narrow"><h1>Giỏ hàng</h1><Err>{error}</Err>{q && <><ul className="sf-lines">{q.lines.map((l: Row) => { const del = () => setCart(cart.filter((x) => x.id !== l.id)); return l.gone ? <li key={l.id}><p>Món này không còn bán</p><button className="ico" aria-label="Bỏ món không còn bán" onClick={del}><Trash2 size={18} /></button></li> : <li key={l.id}><span className="sf-pic"><Pic src={l.image} name={l.title} /></span><div><Go to={'/sp/' + l.handle}>{l.title}</Go>{l.variant && <span className="sf-dim">{l.variant}</span>}<Qty n={cart.find((x) => x.id === l.id)?.qty ?? l.qty} max={l.left} set={(n) => setCart(cart.map((x) => x.id === l.id ? { ...x, qty: n } : x))} /></div><div className="end"><b>{vnd(l.price * l.qty)}</b><button className="ico" aria-label={`Bỏ ${l.title}`} onClick={del}><Trash2 size={18} /></button></div></li> })}</ul>
    {q.issues.map((i: string) => <Err key={i}>{i}</Err>)}<p className="sf-sum"><span>Tạm tính</span><b>{vnd(q.subtotal)}</b></p><p className="sf-dim">Phí giao và mã giảm giá tính ở bước sau.</p>{q.issues.length ? null : <Go to="/thanh-toan" className="sf-btn wide">Thanh toán</Go>}</>}</div>
}
function Checkout() {
  const { shop, cart, setCart, base } = useShop(), nav = useNavigate(), req = useRef(crypto.randomUUID()), { busy, error, act } = useAct()
  const [f, setF] = useState<Row>(() => { try { return { name: '', phone: '', email: '', street: '', area: '', ...JSON.parse(localStorage.getItem('nguoi-nhan') ?? '{}'), note: '' } } catch { return { name: '', phone: '', email: '', street: '', area: '', note: '' } } })
  const [typed, setTyped] = useState(''), [code, setCode] = useState(''), [rate, setRate] = useState<number>(), [pay, setPay] = useState(shop.pay.cod ? 'cod' : 'bank'), { q, error: qe, fresh } = useQuote({ area: f.area, code, rate }); useTitle(`Thanh toán | ${shop.name}`)
  if (!cart.length && !busy) return <None />
  const in_ = (k: string, more: React.ComponentProps<'input'>) => <input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...more} />
  const send = () => act(async () => {
    const { token } = await api(`/s/${shop.slug}/orders`, { ...f, items: cart, code, rate: q!.rate?.id, pay, total: q!.total, req: req.current })
    try { localStorage.setItem('nguoi-nhan', JSON.stringify({ name: f.name, phone: f.phone, email: f.email, street: f.street, area: f.area })) } catch { /* không lưu được thì lần sau khách nhập lại */ }
    nav(`${base}/don/${token}`, { replace: true }); setCart([])
  })
  return <form className="sf-wrap sf-page sf-check" onSubmit={(e) => { e.preventDefault(); send() }}><h1>Thanh toán</h1><div>
    <section><h2>Người nhận</h2><Field label="Họ tên">{in_('name', { required: true, autoComplete: 'name', maxLength: 80 })}</Field><Field label="Số điện thoại">{in_('phone', { required: true, type: 'tel', autoComplete: 'tel', maxLength: 20 })}</Field><Field label="Email (không bắt buộc)">{in_('email', { type: 'email', autoComplete: 'email', maxLength: 120 })}</Field></section>
    <section><h2>Giao tới</h2><Field label="Tỉnh, thành phố"><select required value={f.area} onChange={(e) => { setF({ ...f, area: e.target.value }); setRate(undefined) }}><option value="">Chọn nơi nhận</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></Field><Field label="Địa chỉ">{in_('street', { required: true, autoComplete: 'street-address', placeholder: 'Số nhà, đường, phường xã', maxLength: 200 })}</Field>
      {f.area && q && (q.rates.length ? <fieldset className="sf-radio"><legend>Cách giao</legend>{q.rates.map((r: Row) => <label key={r.id}><input type="radio" name="rate" checked={q.rate?.id === r.id} onChange={() => setRate(r.id)} /><span>{r.name}</span><b>{r.price && !q.free ? vnd(r.price) : 'Miễn phí'}</b></label>)}</fieldset> : fresh && <Err>Shop chưa giao tới {f.area}.</Err>)}<Field label="Dặn shop (không bắt buộc)">{in_('note', { maxLength: 500 })}</Field></section>
    <section><h2>Trả tiền</h2><div className="sf-radio">{(['cod', 'bank'] as const).filter((k) => shop.pay[k]).map((k) => <label key={k}><input type="radio" name="pay" checked={pay === k} onChange={() => setPay(k)} /><span>{PAY[k]}</span></label>)}</div>{pay === 'bank' && <p className="sf-dim">Đặt xong bạn sẽ thấy số tài khoản của shop.</p>}</section></div>
    <aside><h2>Đơn của bạn</h2>{q && <><ul className="sf-lines small">{q.lines.filter((l: Row) => !l.gone).map((l: Row) => <li key={l.id}><span className="sf-pic"><Pic src={l.image} name={l.title} /></span><div><span>{l.title}</span><span className="sf-dim">{l.variant && l.variant + ', '}{l.qty} món</span></div><b>{vnd(l.price * l.qty)}</b></li>)}</ul>
      <div className="sf-code"><input aria-label="Mã giảm giá" placeholder="Mã giảm giá" value={typed} maxLength={20} onChange={(e) => setTyped(e.target.value.toUpperCase())} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setCode(typed) } }} /><button type="button" className="sf-btn line" onClick={() => setCode(typed)}>Dùng mã</button></div>{code && fresh && (q.code_error ? <Err>{q.code_error}</Err> : <p className="sf-dim">Đang dùng mã {q.code}. <button type="button" className="text" onClick={() => { setCode(''); setTyped('') }}>Bỏ mã</button></p>)}
      <dl><div><dt>Tạm tính</dt><dd>{vnd(q.subtotal)}</dd></div>{q.discount > 0 && <div><dt>Giảm giá</dt><dd>-{vnd(q.discount)}</dd></div>}<div><dt>Phí giao</dt><dd>{!q.rate ? 'Chọn nơi nhận' : q.ship ? vnd(q.ship) : 'Miễn phí'}</dd></div><div className="total"><dt>Tổng cộng</dt><dd>{vnd(q.total)}</dd></div></dl>{q.issues.map((i: string) => <Err key={i}>{i}. <Go to="/gio">Sửa giỏ</Go></Err>)}</>}
      <Err>{error || qe}</Err><button className="sf-btn wide" disabled={busy || !fresh || !!q?.issues.length || !shop.open}>{busy ? 'Đang đặt' : 'Đặt hàng'}</button><p className="sf-dim">Thông tin của bạn chỉ gửi cho {shop.name} để giao đơn này.</p></aside></form>
}
function Thanks() {
  const { shop } = useShop(), { token } = useParams(), q = useData<Row>(`/s/${shop.slug}/orders/${token}`); useTitle(`Đơn hàng | ${shop.name}`)
  return <div className="sf-wrap sf-page sf-narrow"><Load q={q}>{(o) => <><h1>{o.status === 'cancelled' ? 'Đơn đã huỷ' : o.step === 'new' ? 'Shop đã nhận đơn của bạn' : state(o)}</h1><p className="sf-lead">Đơn #{o.no}, đặt lúc {when(o.created_at)}. Lưu lại trang này để theo dõi đơn.</p>
    {o.status !== 'cancelled' && <ol className="sf-steps">{[['new', 'Đã đặt'], ['sent', 'Đang giao'], ['done', 'Đã giao']].map(([k, n], i) => <li key={k} className={['new', 'sent', 'done'].indexOf(o.step) >= i ? 'on' : ''}>{n}</li>)}</ol>}{o.tracking && <p>Mã vận đơn: <b>{o.tracking}</b></p>}
    {o.bank && o.status !== 'cancelled' && <section className="sf-bank"><h2>Chuyển khoản {vnd(o.total)}</h2><dl><div><dt>Ngân hàng</dt><dd>{o.bank.name}</dd></div><div><dt>Số tài khoản</dt><dd>{o.bank.no}</dd></div><div><dt>Chủ tài khoản</dt><dd>{o.bank.owner}</dd></div><div><dt>Nội dung</dt><dd>DON {o.no}</dd></div></dl></section>}
    <ul className="sf-lines small">{o.items.map((l: Row, i: number) => <li key={i}><span className="sf-pic"><Pic src={l.image} name={l.title} /></span><div><span>{l.title}</span><span className="sf-dim">{l.variant && l.variant + ', '}{l.qty} món</span></div><b>{vnd(l.price * l.qty)}</b></li>)}</ul>
    <dl className="sf-dl"><div><dt>Tạm tính</dt><dd>{vnd(o.subtotal)}</dd></div>{o.discount > 0 && <div><dt>Giảm giá ({o.code})</dt><dd>-{vnd(o.discount)}</dd></div>}<div><dt>{o.ship_name}</dt><dd>{o.ship ? vnd(o.ship) : 'Miễn phí'}</dd></div><div className="total"><dt>{o.paid ? 'Đã trả' : PAY[o.pay]}</dt><dd>{vnd(o.total)}</dd></div></dl><p>Giao tới: {o.name}, {o.phone}, {o.address}</p><p><Go to="/tat-ca" className="sf-btn line">Mua thêm</Go></p></>}</Load></div>
}
function Page() { const { shop } = useShop(), { handle } = useParams(), q = useData<Row>(`/s/${shop.slug}/pages/${handle}`); useTitle(`${q.data?.title ?? 'Trang'} | ${shop.name}`); return <div className="sf-wrap sf-page sf-text"><Load q={q}>{(p) => <><h1>{p.title}</h1><Paras t={p.body} /></>}</Load></div> }
function HomePage({ shop }: { shop: Row }) { useTitle(shop.name); return <Front theme={shop.theme} /> }

export function StoreApp({ slug }: { slug: string }) {
  const { me } = useApp(), q = useData<Row>('/s/' + slug), base = me.host ? '' : '/s/' + slug, mine = me.shop?.slug === q.data?.slug
  useEffect(() => { if (!q.data || mine) return; const k = 'xem:' + q.data.id; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1') } catch { /* vẫn đếm */ } api(`/s/${slug}/visit`, {}).catch(() => {}) }, [q.data, mine, slug])
  if (q.error) return <main className="lost"><h1>{q.error}</h1><p>Kiểm tra lại đường dẫn, hoặc hỏi shop địa chỉ mới.</p></main>
  if (!q.data) return <Load q={q}>{() => null}</Load>
  const s = q.data
  return <>{mine && !me.host && <p className="own-bar">Đang xem như khách. <Link to="/quan-tri">Về trang quản trị</Link></p>}<Frame key={s.id} shop={s} theme={s.theme} base={base}>{!s.open && <p className="sf-closed">Shop đang tạm nghỉ, chưa nhận đơn mới.</p>}<Routes><Route index element={<HomePage shop={s} />} /><Route path="tat-ca" element={<List />} /><Route path="tim" element={<List find />} /><Route path="bst/:handle" element={<List />} /><Route path="sp/:handle" element={<Product />} /><Route path="gio" element={<Cart />} /><Route path="thanh-toan" element={<Checkout />} /><Route path="don/:token" element={<Thanks />} /><Route path="trang/:handle" element={<Page />} /><Route path="*" element={<div className="sf-wrap sf-page"><h1>Không có trang này</h1><p><Go to="/" className="sf-btn">Về trang chủ</Go></p></div>} /></Routes></Frame></>
}
