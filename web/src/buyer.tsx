import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, ArrowRight, ArrowUp, Landmark, MapPin, Minus, Newspaper, Play, Plus, Radio, Store, TicketPercent, Trash2 } from 'lucide-react'
import { api, coverOf, date, DEMO, img, KINDS, refreshAll, useApp, useData, vnd, when, type Row } from './lib.ts'
import { Clip, playable } from './video.tsx'
import { Empty, Err, Field, Load, Pic, ProductCard, Mark, ShopFront, Sign, StarInput, StarRow, Stars, Sure, Ticket, useAct, useTitle } from './ui.tsx'
import { HomeSights, HotNews } from './trip.tsx'
import { Agree, Report } from './legal.tsx'
import CREDITS from './credits.json'

const MORE: [string, string, typeof Play][] = [['/voucher', 'Voucher', TicketPercent], ['/live', 'Live', Radio], ['/du-lich', 'Du lịch', Landmark], ['/tin-tuc', 'Tin nóng', Newspaper], ['/video', 'Video', Play], ['/ban-do', 'Bản đồ', MapPin]]
const SHORT: Record<string, string> = { food: 'Đồ ăn', fashion: 'Quần áo', grocery: 'Tạp hoá', craft: 'Thủ công' }
const KIND_PIC: Record<string, string> = { food: 'goi-cuon', fashion: 'vay-caro', grocery: 'nuoc-mam', craft: 'binh-hoa' }

export function Home() {
  useTitle('')
  const q = useData('/home'), clips = useData('/videos'), { ask, me } = useApp(), [text, setText] = useState('')
  const d = q.data, row = useRef<HTMLDivElement>(null), slide = (n: number) => row.current?.scrollBy({ left: n * row.current.clientWidth * 0.8, behavior: 'smooth' })
  const all = playable(clips.data), top = [...all.filter((v) => v.poster), ...all.filter((v) => !v.poster)].slice(0, 8)
  return <main className="home">
    <section className="be">
      <header className="wrap"><h1>Hôm nay mua gì?</h1><p>Đồ ăn, quần áo, đồ thủ công của hộ kinh doanh và shop nhỏ khắp Việt Nam.</p></header>
      <div className="be-row" tabIndex={0} role="group" aria-label="Món bán chạy">{d ? d.stage.map((p: Row) => <Link key={p.id} className={`be-mon k-${p.shop_kind}`} to={`/p/${p.id}`}><span className="be-pic"><Pic p={p} /></span><span className="be-tag"><span className="be-name">{p.name}</span><span className="be-price">{p.price_max > p.price && <small>từ </small>}{vnd(p.price)}</span><span className="be-shop">{p.shop_name}</span></span></Link>) : [1, 2, 3].map((n) => <span key={n} className="be-mon" aria-hidden="true" />)}</div>
    </section>

    <nav className="wrap kinds" aria-label="Ngành hàng">{Object.keys(KINDS).map((k) => <Link key={k} className={`k-${k}`} to={'/tim?kind=' + k}><img src={img(`/photos/${KIND_PIC[k]}.webp`)} alt="" /><span>{SHORT[k]}</span></Link>)}</nav>
    <nav className="go-more" aria-label="Lối tắt"><Link to="/ban-hang"><Store size={18} aria-hidden="true" />{me.shop ? 'Shop của tôi' : 'Mở shop'}</Link>{MORE.filter(([to]) => me.news || to !== '/tin-tuc').map(([to, n, I]) => <Link key={to} to={to}><I size={18} aria-hidden="true" />{n}</Link>)}</nav>

    <section className="wrap block first" id="dang-ban">
      <header className="block-head"><h2>Đang bán</h2><Link to="/tim">Xem tất cả</Link></header>{q.error && <Err>{q.error}</Err>}
      <div className="products">{(d?.products ?? []).map((p: Row) => <ProductCard key={p.id} p={p} />)}</div>
    </section>

    {top.length > 0 && <section className="block"><header className="wrap block-head"><h2>Video ngắn</h2><Link to="/video">Xem tất cả</Link></header><div className="clips">{top.map((v) => <Clip key={v.id} v={v} />)}</div></section>}

    <section className="block"><header className="wrap block-head"><h2>Shop trên Treyorder</h2><p className="arrows"><button className="icon" aria-label="Shop trước" onClick={() => slide(-1)}><ArrowLeft /></button><button className="icon" aria-label="Shop sau" onClick={() => slide(1)}><ArrowRight /></button></p></header>
      <div className="row-of-shops" ref={row} tabIndex={0} role="group" aria-label="Các shop">
        {(d?.shops ?? []).map((s: Row) => <article key={s.id}><ShopFront s={s} /><p><Stars n={s.rating} count={s.rating_count} /><span className="muted">{s.slogan}</span></p>{s.goods?.length > 0 && <ul className="shelf">{s.goods.map((g: Row) => <li key={g.id}><Link to={`/p/${g.id}`} aria-label={`${g.name}, ${vnd(g.price)}`}><Pic p={g} /><span>{vnd(g.price)}</span></Link></li>)}</ul>}</article>)}
      </div>
    </section>

    {me.news && <HotNews />}

    <section className="order-by-talk"><div className="wrap"><div>
      <h2>Nhắn một câu, trợ lý bỏ giỏ giúp</h2>
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { ask(text.trim(), 'shopping'); setText('') } }}>
        <input aria-label="Nhắn cho trợ lý" value={text} onChange={(e) => setText(e.target.value)} placeholder="Cho 2 tô phở bò tái, ít hành" /><button aria-label="Gửi cho trợ lý"><ArrowUp /></button>
      </form>
      <p className="tries">{['Mình cao 1m62, nặng 52kg mặc size gì?', 'Nước mắm dưới 100k', 'Giỏ của mình dùng mã nào lợi nhất?'].map((t) => <button key={t} onClick={() => ask(t, 'shopping')}>{t}</button>)}</p>
      <p>Trợ lý AI soạn đơn, còn đặt hay không là bạn bấm.</p></div><img src={img('/photos/pho.webp')} alt="" loading="lazy" />
    </div></section>

    <HomeSights />

    <section className="to-map"><img src={img('/photos/ban-do.webp')} alt="" loading="lazy" /><div className="wrap"><h2>Sắp đi đâu? Xem quán quanh đó</h2><p>Gần 17.000 quán thật ở 18 thành phố, từ Sa Pa, Hà Nội, Huế tới TP.HCM, Phú Quốc. Tìm nơi muốn đến, xem quán nào được chấm tốt, rồi gọi hoặc mua ngay ở quầy của họ.</p><p><Link className="btn" to="/ban-do">Mở bản đồ</Link></p></div></section>

    {!!d?.vouchers.length && <section className="wrap block"><header className="block-head"><h2>Voucher đang phát</h2><Link to="/voucher">Xem tất cả</Link></header><div className="tickets">{d.vouchers.slice(0, 4).map((v: Row) => <Ticket key={v.id} v={v} />)}</div></section>}

    <section className="wrap block last"><header className="block-head"><h2>Lịch live</h2></header><LiveList list={d?.lives ?? []} /></section>
  </main>
}

export function LiveList({ list }: { list: Row[] }) {
  if (!list.length) return <p className="muted">Chưa shop nào lên lịch. Bạn bán hàng thì vào mục Livestream trong shop để mở phiên đầu tiên.</p>
  return <ul className="lives">{list.map((l) => <li key={l.id}><Link to={`/live/${l.id}`}><span className="front-pic"><img src={coverOf(l)} alt="" loading="lazy" /></span><span><b>{l.title}</b><span className="muted">{l.shop_name}</span><span className={l.status === 'live' ? 'now' : 'muted'}>{l.status === 'live' ? 'Đang live, vào xem' : when(l.starts_at)}</span></span></Link></li>)}</ul>
}
export function Lives() { useTitle('Livestream'); const q = useData('/lives'); return <main className="wrap page"><h1>Livestream</h1><Load q={q}>{(l) => <LiveList list={l} />}</Load></main> }
export function Vouchers() { useTitle('Voucher'); const q = useData('/vouchers'); return <main className="wrap page"><h1>Voucher</h1><p className="lead">Vào giỏ hàng, mỗi shop có ô chọn voucher riêng. Mỗi mã dùng một lần cho mỗi người.</p><Load q={q}>{(l) => <div className="tickets">{l.map((v: Row) => <Ticket key={v.id} v={v} />)}</div>}</Load></main> }

export function Search() {
  const [sp, set] = useSearchParams(), q = useData('/search?' + sp), term = sp.get('q') ?? ''
  useTitle(term || 'Tìm hàng')
  const put = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); set(n) }
  return <main className="wrap page"><h1>{term ? `Kết quả cho "${term}"` : KINDS[sp.get('kind') ?? ''] ?? 'Tất cả hàng'}</h1>
    <p className="chips kind-chips" role="group" aria-label="Ngành hàng"><button aria-pressed={!sp.get('kind')} onClick={() => put('kind', '')}>Tất cả</button>{Object.keys(KINDS).map((k) => <button key={k} className={`k-${k}`} aria-pressed={sp.get('kind') === k} onClick={() => put('kind', k)}>{SHORT[k]}</button>)}</p>
    <div className="filters">
      <select aria-label="Giá" value={sp.get('max') ?? ''} onChange={(e) => put('max', e.target.value)}><option value="">Mọi giá</option>{[50000, 100000, 200000, 300000].map((n) => <option key={n} value={n}>Dưới {vnd(n)}</option>)}</select>
      <select aria-label="Xếp theo" value={sp.get('sort') ?? ''} onChange={(e) => put('sort', e.target.value)}><option value="">Phù hợp nhất</option><option value="sold">Bán chạy</option><option value="rating">Đánh giá cao</option><option value="price">Giá thấp trước</option></select>
    </div>
    <Load q={q}>{(l) => l.length ? <div className="products">{l.map((p: Row) => <ProductCard key={p.id} p={p} />)}</div> : <Empty title="Không có món nào khớp"><p>Thử từ ngắn hơn, như "phở" hay "áo", hoặc bỏ bớt bộ lọc.</p><Link className="btn" to="/tim">Xem tất cả hàng</Link></Empty>}</Load>
  </main>
}

export function Shop() {
  const { slug } = useParams(), q = useData('/shops/' + slug)
  useTitle(q.data?.shop.name ?? 'Shop')
  return <Load q={q}>{({ shop: s, products, vouchers, lives }) => {
    // Shop ít hàng thì bày chung một kệ, nhiều hàng mới chia nhóm
    const groups = products.length > 8 ? ([...new Set(products.map((p: Row) => p.category))] as string[]) : ['']
    return <main className="shop-page">
      <div className="shop-top"><img src={coverOf(s)} alt="" /><div className="wrap"><Mark s={s} /><div><h1>{s.name}</h1><p>{s.slogan}</p></div></div></div>
      <div className="wrap page">
        <dl className="facts"><div><dt>Đánh giá</dt><dd><Stars n={s.rating} count={s.rating_count} /></dd></div>{s.hours && <div><dt>{s.is_open ? 'Đang mở' : 'Đang đóng cửa'}</dt><dd>{s.hours}</dd></div>}{s.address && <div><dt>Địa chỉ</dt><dd>{s.address}</dd></div>}<div><dt>Phí giao</dt><dd>{vnd(s.ship_fee)}{s.free_ship_min ? `, miễn phí từ ${vnd(s.free_ship_min)}` : ''}</dd></div><div><dt>Thời gian giao</dt><dd>{s.lead || 'Shop báo khi nhận đơn'}</dd></div></dl>
        {!!lives.length && <LiveList list={lives} />}
        {!!vouchers.length && <div className="tickets">{vouchers.map((v: Row) => <Ticket key={v.id} v={v} />)}</div>}
        {!products.length && <Empty title="Shop đang bày hàng"><p>Chưa có món nào lên kệ. Bạn ghé lại sau nhé.</p></Empty>}
        {groups.map((g) => <section key={g} className="group">{g && <h2>{g}</h2>}<div className="products">{products.filter((p: Row) => !g || p.category === g).map((p: Row) => <ProductCard key={p.id} p={p} />)}</div></section>)}
        <section className="seller-info"><h2>Người bán</h2><p>{s.legal_name || 'Người bán chưa khai tên đăng ký'}{s.legal_address && `, ${s.legal_address}`}{s.tax_code && `. Mã số thuế ${s.tax_code}`}</p><Report kind="shop" target={s.id} label={s.name} text="Phản ánh shop này" /></section>
      </div>
    </main>
  }}</Load>
}

export function BuyBox({ p, liveId, onDone }: { p: Row; liveId?: number; onDone?: () => void }) {
  const { reload, toast } = useApp(), nav = useNavigate(), { busy, error, act, setError } = useAct()
  const [vid, setVid] = useState<number | null>(p.variants.length === 1 ? p.variants[0].id : null), [qty, setQty] = useState(1), [note, setNote] = useState('')
  const v = p.variants.find((x: Row) => x.id === vid), pick = useRef<HTMLFieldSetElement>(null)
  const add = (go: boolean) => {
    if (!v) { pick.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return setError('Bạn chọn phân loại trước nhé') }
    act(async () => { await api('/cart', { variant_id: v.id, qty, note, live_id: liveId }); await reload(); if (go) nav('/gio'); else toast(`Đã bỏ ${qty} ${p.name} vào giỏ`); onDone?.() })
  }
  return <div className="buy">
    <p className="price big">{v ? vnd(v.price) : `${p.price_max > p.price ? 'Từ ' : ''}${vnd(p.price)}`}</p>
    {p.variants.length > 1 && <fieldset className="variants" ref={pick}><legend>Phân loại</legend>{p.variants.map((x: Row) => <label key={x.id}><input type="radio" name={'v' + p.id} checked={vid === x.id} disabled={!x.stock} onChange={() => { setVid(x.id); setError(''); setQty(Math.min(qty, x.stock)) }} /><span>{x.name}{!x.stock && ' (hết)'}</span></label>)}</fieldset>}
    <Err>{error}</Err>
    <div className="qty-row"><Qty n={qty} max={v?.stock ?? 99} set={setQty} />{v && <span className="muted">Còn {v.stock}</span>}</div>
    <Field label="Dặn shop"><input value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} placeholder={p.shop_kind === 'food' ? 'Ít hành, không cay' : 'Gói quà, gọi trước khi giao'} /></Field>
    <p className="row buy-bar"><button className="btn" disabled={busy || !p.stock || !p.shop_open} onClick={() => add(true)}>{!p.shop_open ? 'Shop đang đóng cửa' : p.stock ? v ? `Mua ngay ${vnd(v.price * qty)}` : 'Mua ngay' : 'Hết hàng'}</button><button className="btn quiet" disabled={busy || !p.stock || !p.shop_open} onClick={() => add(false)}>Bỏ vào giỏ</button></p>
  </div>
}
const Qty = ({ n, max, set, min = 1 }: { n: number; max: number; min?: number; set: (n: number) => void }) => <span className="qty"><button type="button" aria-label="Bớt một" disabled={n <= min} onClick={() => set(n - 1)}><Minus size={18} /></button><output aria-label="Số lượng">{n}</output><button type="button" aria-label="Thêm một" disabled={n >= max} onClick={() => set(n + 1)}><Plus size={18} /></button></span>

export function Product() {
  const { id } = useParams(), q = useData('/products/' + id), { ask } = useApp()
  useTitle(q.data?.product.name ?? 'Sản phẩm')
  return <Load q={q}>{({ product: p, shop: s, reviews, vouchers }) => <main className="wrap page product-page">
    <div className="pic"><Pic p={p} /></div>
    <div className="info"><h1>{p.name}</h1><p className="meta"><Stars n={p.rating} count={p.rating_count} />{p.sold > 0 && <span className="muted">Đã bán {p.sold}</span>}</p>
      <BuyBox key={p.id} p={p} />
      <p className="desc">{p.description}</p>
      <p className="muted">Người bán: {s.legal_name || s.name}. Giao trong: {s.lead || 'shop báo khi nhận đơn'}. <Link to="/quy-che/giao-hang">Đổi trả</Link></p>
      <Report kind="product" target={p.id} label={p.name} text="Phản ánh sản phẩm này" />
      {s.kind === 'fashion' && <button className="link" onClick={() => ask('Mình cần tư vấn size', 'stylist')}>Hỏi trợ lý nên mặc size nào</button>}
      <Link className="from-shop" to={`/s/${s.slug}`}><Sign s={s} /><span><Stars n={s.rating} count={s.rating_count} /><span className="muted">{s.address}</span></span></Link>
    </div>
    <section className="reviews"><h2>Đánh giá của người mua</h2>
      {reviews.length ? <><div className="score"><p><b>{p.rating.toLocaleString('vi-VN', { minimumFractionDigits: 1 })}</b> trên 5</p><ul>{[5, 4, 3, 2, 1].map((n) => { const c = reviews.filter((r: Row) => r.stars === n).length; return <li key={n}><span>{n} sao</span><meter min={0} max={reviews.length} value={c} aria-label={`${n} sao`} /><span>{c}</span></li> })}</ul></div>
        <ul className="review-list">{reviews.map((r: Row) => <li key={r.id}><p className="meta"><b>{r.name}</b><StarRow n={r.stars} /><span className="muted">{date(r.created_at)}, {r.variant_name}</span></p>{r.body && <p>{r.body}</p>}{r.reply && <p className="reply"><b>{s.name} trả lời:</b> {r.reply}</p>}{r.body && <Report kind="review" target={r.id} label={`Đánh giá của ${r.name}`} />}</li>)}</ul></>
        : <p className="muted">Chưa ai đánh giá món này. Người đã nhận hàng mới đánh giá được.</p>}</section>
    {!!vouchers.length && <section className="reviews"><h2>Voucher dùng được</h2><div className="tickets">{vouchers.slice(0, 4).map((v: Row) => <Ticket key={v.id} v={v} />)}</div></section>}
  </main>}</Load>
}

export function Cart() {
  useTitle('Giỏ hàng')
  const { me, reload, toast } = useApp(), nav = useNavigate(), { busy, error, act } = useAct()
  const [q, setQ] = useState<Row | null>(null), [codes, setCodes] = useState<Record<string, string> | null>(null)
  const [f, setF] = useState({ name: me.user?.name ?? '', phone: me.user?.phone ?? '', address: me.user?.address ?? '', pay: 'cod' }), [agree, setAgree] = useState(false), [loadErr, setLoadErr] = useState('')
  const load = async (c: Record<string, string> | null) => {
    try {
      let r = await api('/quote', { vouchers: c ?? {} })
      if (!c) { // lần đầu: chọn sẵn voucher lợi nhất
        const pick: Record<string, string> = {}, used = new Set<string>()
        for (const g of r.groups) { const b = g.options.filter((o: Row) => o.ok && !used.has(o.code)).sort((a: Row, b: Row) => b.discount - a.discount || Number(!!b.shop_id) - Number(!!a.shop_id))[0]; if (b) { pick[g.shop_id] = b.code; if (!b.shop_id) used.add(b.code) } }
        setCodes(pick); if (Object.keys(pick).length) r = await api('/quote', { vouchers: pick })
      }
      setQ(r); setLoadErr('')
    } catch (e) { setLoadErr((e as Error).message) }
  }
  useEffect(() => { load(null); const h = () => load(null); addEventListener('trey:refresh', h); return () => removeEventListener('trey:refresh', h) }, [])
  const choose = (shop: number, code: string) => { const c = { ...codes, [shop]: code }; setCodes(c); load(c) }
  const change = (id: number, qty: number) => act(async () => { await api('/cart/' + id, { qty }); await load(codes); await reload() })
  const submit = (e: FormEvent) => { e.preventDefault(); act(async () => { try { const r = await api('/orders', { ...f, agree, vouchers: codes, expected_total: q!.total }); await reload(); toast(`Đã đặt ${r.ids.length} đơn, tổng ${vnd(r.total)}`); nav('/don') } catch (x) { await load(codes); throw x } }) }
  if (loadErr && !q) return <main className="wrap page"><Err>{loadErr}</Err></main>
  if (!q) return <main className="wrap page"><div className="loading" role="status">Đang tải…</div></main>
  if (!q.groups.length) return <main className="wrap page"><Empty title="Giỏ đang trống"><p>Chọn món ở các shop, hoặc nhắn trợ lý món bạn muốn mua.</p><Link className="btn" to="/tim">Xem hàng</Link></Empty></main>
  const sum = (k: string) => q.groups.reduce((t: number, g: Row) => t + g[k], 0)
  return <main className="wrap page cart-page"><h1>Giỏ hàng</h1>
    <div>{q.groups.map((g: Row) => <section key={g.shop_id} className="cart-shop"><h2><Link to={`/s/${g.shop_slug}`}>{g.shop_name}</Link></h2><Err>{g.problem}</Err>
      <ul>{g.items.map((i: Row) => <li key={i.id}><Link className="thumb" to={`/p/${i.product_id}`} tabIndex={-1} aria-hidden="true"><Pic p={i} /></Link><div><Link to={`/p/${i.product_id}`}><b>{i.product_name}</b></Link><span className="muted">{i.variant_name}{i.note && `. Dặn: ${i.note}`}</span><span className="qty-row"><Qty n={i.qty} max={i.stock} set={(n) => change(i.id, n)} /><button className="icon" aria-label={`Bỏ ${i.product_name}`} onClick={() => change(i.id, 0)}><Trash2 size={18} /></button></span></div><span className="num">{vnd(i.price * i.qty)}</span></li>)}</ul>
      <Field label="Voucher" hint={g.voucherError && <span className="error">{g.voucherError}</span>}><select value={codes?.[g.shop_id] ?? ''} onChange={(e) => choose(g.shop_id, e.target.value)}><option value="">Không dùng</option>{g.options.map((o: Row) => <option key={o.id} value={o.code} disabled={!o.ok}>{o.code}: {o.text}{o.ok ? ` (bớt ${vnd(o.discount)})` : `. ${o.reason}`}</option>)}</select></Field>
      <p className="muted">Người bán: {g.legal_name || g.shop_name}. Giao trong: {g.lead || 'shop báo khi nhận đơn'}.</p>
      <dl className="sum"><div><dt>Tiền hàng</dt><dd>{vnd(g.subtotal)}</dd></div><div><dt>Phí giao</dt><dd>{g.ship ? vnd(g.ship) : 'Miễn phí'}</dd></div>{g.discount > 0 && <div><dt>Voucher</dt><dd>-{vnd(g.discount)}</dd></div>}<div><dt>Shop này</dt><dd><b>{vnd(g.total)}</b></dd></div></dl></section>)}</div>
    <form className="checkout" onSubmit={submit}><h2>Giao tới đâu?</h2>
      <Field label="Người nhận"><input required maxLength={60} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="Số điện thoại"><input required inputMode="tel" autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
      <Field label="Địa chỉ"><textarea required rows={2} maxLength={200} autoComplete="street-address" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
      <fieldset className="pay"><legend>Thanh toán</legend><label><input type="radio" name="pay" checked={f.pay === 'cod'} onChange={() => setF({ ...f, pay: 'cod' })} />Trả tiền khi nhận</label><label><input type="radio" name="pay" checked={f.pay === 'transfer'} onChange={() => setF({ ...f, pay: 'transfer' })} />Chuyển khoản, shop sẽ gọi báo số tài khoản</label></fieldset>
      <dl className="sum"><div><dt>Tiền hàng</dt><dd>{vnd(sum('subtotal'))}</dd></div><div><dt>Phí giao</dt><dd>{vnd(sum('ship'))}</dd></div>{sum('discount') > 0 && <div><dt>Voucher</dt><dd>-{vnd(sum('discount'))}</dd></div>}<div className="total"><dt>Tổng, đã gồm thuế</dt><dd>{vnd(q.total)}</dd></div></dl>
      {me.user && <Agree on={agree} set={setAgree}>Tôi đã xem lại món, số lượng, giá, phí giao, cách trả tiền và đồng ý với <Link to="/quy-che/gia-thanh-toan">điều kiện mua bán</Link>, <Link to="/quy-che/giao-hang">giao hàng, đổi trả</Link>.</Agree>}
      <Err>{error}</Err>
      {me.user ? <button className="btn full" data-page-agent-not-interactive disabled={busy || q.groups.some((g: Row) => g.problem || g.voucherError)}>Đặt hàng, {vnd(q.total)}</button> : <Link className="btn full" to="/dang-nhap?ve=/gio">Đăng nhập để đặt hàng</Link>}
    </form></main>
}

export function Orders() {
  useTitle('Đơn của tôi')
  const { me } = useApp(), q = useData(me.user ? '/orders' : null), { busy, error, act } = useAct()
  if (!me.user) return <main className="wrap page"><Empty title="Đăng nhập để xem đơn"><Link className="btn" to="/dang-nhap?ve=/don">Đăng nhập</Link></Empty></main>
  const move = (id: number, status: string) => act(async () => { await api('/orders/' + id, { status }); refreshAll() })
  return <main className="wrap page narrow"><h1>Đơn của tôi</h1><Err>{error}</Err><Load q={q}>{(l) => !l.length ? <Empty title="Chưa có đơn nào"><Link className="btn" to="/tim">Xem hàng</Link></Empty> : <ul className="orders">{l.map((o: Row) => <li key={o.id}>
    <header><b><Link to={`/s/${o.shop_slug}`}>{o.shop_name}</Link></b><span className={`status s-${o.status}`}>{o.status_text}</span></header><p className="muted">Đơn #{o.id}, đặt {when(o.created_at)}</p>
    {o.address && <p className="muted">Giao tới {o.name}, {o.phone}, {o.address}. {o.lead && `Giao trong: ${o.lead}. `}{o.pay === 'cod' ? 'Trả tiền khi nhận' : 'Chuyển khoản'}.</p>}
    <ul className="lines">{o.items.map((i: Row) => <li key={i.id}><span className="thumb"><Pic p={i} /></span><div><span>{i.qty} {i.product_name}</span><span className="muted">{i.variant_name}{i.note && `. Dặn: ${i.note}`}</span>{o.status === 'done' && (i.stars ? <StarRow n={i.stars} /> : <ReviewForm item={i} />)}</div><span className="num">{vnd(i.price * i.qty)}</span></li>)}</ul>
    <footer><span>Tổng <b className="num">{vnd(o.total)}</b>{o.discount > 0 && <span className="muted"> (đã giảm {vnd(o.discount)})</span>}<span className="muted"> gồm phí giao {vnd(o.ship)}</span></span>{o.status === 'new' && <Sure className="btn quiet" disabled={busy} onSure={() => move(o.id, 'cancelled')}>Huỷ đơn</Sure>}{o.status === 'shipping' && <button className="btn" disabled={busy} onClick={() => move(o.id, 'done')}>Đã nhận hàng</button>}</footer>{o.status !== 'cancelled' && <Report kind="order" target={o.id} label={`Đơn #${o.id}, ${o.shop_name}`} text="Khiếu nại, đổi trả" />}</li>)}</ul>}</Load></main>
}
function ReviewForm({ item }: { item: Row }) {
  const [open, setOpen] = useState(false), [stars, setStars] = useState(5), [body, setBody] = useState(''), { busy, error, act } = useAct(), { toast } = useApp()
  if (!open) return <button className="link" onClick={() => setOpen(true)}>Đánh giá món này</button>
  return <form className="review-form" onSubmit={(e) => { e.preventDefault(); act(async () => { await api('/reviews', { order_item_id: item.id, stars, body }); toast('Đã gửi đánh giá'); refreshAll() }) }}><StarInput value={stars} onChange={setStars} /><Field label="Nhận xét"><textarea rows={3} maxLength={600} value={body} onChange={(e) => setBody(e.target.value)} /></Field><Err>{error}</Err><button className="btn" disabled={busy}>Gửi đánh giá</button></form>
}

export function Login() {
  const [sp] = useSearchParams(), [isNew, setNew] = useState(sp.has('moi')), { me, reload } = useApp(), nav = useNavigate(), { busy, error, act, setError } = useAct()
  const [f, setF] = useState({ name: '', phone: '', password: '', agree: false })
  useTitle(isNew ? 'Tạo tài khoản' : 'Đăng nhập')
  const back = /^\/(?!\/)/.test(sp.get('ve') ?? '') ? sp.get('ve')! : '/'
  const go = (b: Row) => act(async () => { await api(isNew && b === f ? '/register' : '/login', b); await reload(); nav(back) })
  return <main className="wrap page login"><h1>{isNew ? 'Tạo tài khoản' : 'Đăng nhập'}</h1>
    <form onSubmit={(e) => { e.preventDefault(); go(f) }}>{isNew && <Field label="Tên của bạn"><input required maxLength={60} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>}
      <Field label="Số điện thoại"><input required inputMode="tel" autoComplete="username" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
      <Field label="Mật khẩu" hint={isNew && 'Ít nhất 8 ký tự'}><input required type="password" autoComplete={isNew ? 'new-password' : 'current-password'} minLength={isNew ? 8 : undefined} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
      {isNew && <Agree on={f.agree} set={(agree) => setF({ ...f, agree })}>Tôi đã đọc và đồng ý với <Link to="/quy-che/quyen-nghia-vu">quy chế</Link>, <Link to="/quy-che/bao-mat">chính sách bảo mật</Link>. Treyorder dùng tên, số điện thoại của tôi để đăng nhập và xử lý đơn hàng.</Agree>}
      <Err>{error}</Err><button className="btn full" disabled={busy}>{isNew ? 'Tạo tài khoản' : 'Đăng nhập'}</button></form>
    <button className="link" onClick={() => { setNew(!isNew); setError('') }}>{isNew ? 'Đã có tài khoản, đăng nhập' : 'Chưa có tài khoản, tạo mới'}</button>
    {me.demo && !isNew && <section className="demo"><h2>Vào thử bằng tài khoản mẫu</h2><p className="row"><button className="btn quiet" onClick={() => go({ phone: '0911000001', password: 'treyorder' })}>Khách mua</button><button className="btn quiet" onClick={() => go({ phone: '0900000001', password: 'treyorder' })}>Chủ quán ăn</button><button className="btn quiet" onClick={() => go({ phone: '0900000002', password: 'treyorder' })}>Chủ shop quần áo</button>{DEMO && <button className="btn quiet" onClick={() => go({ phone: '0900000009', password: 'treyorder' })}>Quản trị sàn</button>}</p></section>}
  </main>
}

export function Credits() {
  useTitle('Nguồn ảnh')
  return <main className="wrap page narrow credits"><h1>Nguồn ảnh</h1><p className="lead">Ảnh món và ảnh shop mẫu trên Treyorder là ảnh chụp thật, chia sẻ theo giấy phép <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">CC BY 2.0</a>. Một số ảnh đã được cắt cúp. Người chụp không liên quan tới các shop mẫu.</p><p className="lead">Bản đồ: đường phố © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">người đóng góp OpenStreetMap</a>, danh sách quán từ <a href="https://docs.overturemaps.org/attribution/" target="_blank" rel="noreferrer">Overture Maps Foundation</a> (CDLA Permissive 2.0, gồm dữ liệu của Meta, Microsoft và Foursquare).</p><p className="lead">Ảnh và bài về di tích: <a href="https://vi.wikipedia.org" target="_blank" rel="noreferrer">Wikipedia tiếng Việt</a> và <a href="https://commons.wikimedia.org" target="_blank" rel="noreferrer">Wikimedia Commons</a>, tác giả và giấy phép ghi ở từng trang. Tin tức: tiêu đề và đường dẫn từ RSS của Tuổi Trẻ, Thanh Niên. Logo các chuỗi quán thuộc về chủ nhãn hiệu, xem <Link to="/quy-che/ban-quyen">quy định về logo</Link>.</p>
    <ul>{CREDITS.map((c) => <li key={c.file}><img src={img(`/photos/${c.file}.webp`)} alt="" loading="lazy" /><span><a href={c.url} target="_blank" rel="noreferrer">{c.title}</a><span className="muted">{c.author}</span></span></li>)}</ul></main>
}
