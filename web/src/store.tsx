// Cửa hàng riêng của từng shop. Cùng một giao diện chạy ở tên miền phụ, ở /s/<tên> và trong khung xem trước của trang chỉnh.
import { useDeferredValue, useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router'
import { ArrowRight, Check, Phone, ReceiptText, ShoppingBag } from 'lucide-react'
import { BLOCKS, palette, siteOf, type Site } from '../../server/site.ts'
import { api, coverOf, date, img, mainHref, storeHref, storeWeb, useApp, useData, vnd, type Row } from './lib.ts'
import { Empty, Load, Mark, Pic, ProductCard, QuickAdd, StarRow, Stars, Ticket, useTitle } from './ui.tsx'
import { Cart, LiveList, Login, Orders, Product } from './buyer.tsx'
import { Account, Policy, Report, Reports } from './legal.tsx'
import { Live } from './live.tsx'

type Data = { shop: Row; products: Row[]; vouchers: Row[]; lives: Row[]; reviews: Row[] }

export function Frame({ s, site, cart, children }: { s: Row; site: Site; cart: number; children: ReactNode }) {
  const { me, store } = useApp(), base = store?.base ?? ''
  return <div className={`store l-${site.layout} t-${site.tone}`} style={palette(site) as CSSProperties}>
    {site.notice && <p className="store-notice">{site.notice}</p>}
    <header className="store-top"><Link className="store-name" to={base || '/'}><Mark s={s} /><span>{s.name}</span></Link>
      <nav aria-label="Cửa hàng">{me.host && me.user && <Link className="icon-link" to="/don"><ReceiptText size={20} aria-hidden="true" /><span>Đơn của tôi</span></Link>}{me.host && !me.user && <Link className="icon-link" to="/dang-nhap">Đăng nhập</Link>}
        <Link className="store-cart" to={`${base}/gio`} aria-label={`Giỏ hàng, ${cart} món`}><ShoppingBag size={20} aria-hidden="true" /><span>Giỏ{cart > 0 && ` (${cart})`}</span></Link></nav></header>
    <div className="store-body">{children}</div>
    <footer className="store-foot"><div><b>{s.legal_name || s.name}</b><p>{s.legal_address || s.address || 'Người bán chưa khai địa chỉ đăng ký'}{s.tax_code && `. Mã số thuế ${s.tax_code}`}</p></div>
      <div><Link to="/quy-che/giao-hang">Giao hàng, đổi trả</Link><Link to="/quy-che/bao-mat">Bảo mật</Link><Report kind="shop" target={s.id} label={s.name} text="Phản ánh shop này" /></div>
      <a className="made" href={me.host ? mainHref(me) : undefined}>{me.host ? 'Mở cửa hàng của bạn trên Treyorder' : 'Chạy trên Treyorder'}</a></footer>
  </div>
}

/** Ảnh lớn đầu trang: ảnh bìa, rồi tới ảnh món của shop, cuối cùng mới là ảnh minh hoạ và phải ghi rõ */
const heroOf = (s: Row, products: Row[]) => { const p = products.find((x) => x.image); return s.cover ? { src: coverOf(s), stock: false } : p ? { src: img(p.image), stock: false } : { src: coverOf(s), stock: true } }

export function Front({ s, site, products, vouchers, lives, reviews }: Data & { s: Row; site: Site }) {
  const { store } = useApp(), base = store?.base ?? '', cats = [...new Set(products.map((p) => p.category))] as string[], [cat, setCat] = useState(''), on = cats.includes(cat) ? cat : ''
  const hero = heroOf(s, products), shown = on ? [on] : site.layout === 'thucdon' || products.length > 12 ? cats : ['']
  const part: Record<string, () => ReactNode> = {
    hang: () => <section className="store-goods" id="hang">{cats.length > 1 && <p className="store-cats" role="group" aria-label="Nhóm hàng"><button aria-pressed={!on} onClick={() => setCat('')}>Tất cả</button>{cats.map((c) => <button key={c} aria-pressed={on === c} onClick={() => setCat(on === c ? '' : c)}>{c}</button>)}</p>}
      {!products.length && <Empty title="Shop đang bày hàng"><p>Chưa có món nào lên kệ. Bạn ghé lại sau nhé.</p></Empty>}
      {shown.map((g) => { const l = products.filter((p) => !g || p.category === g); return l.length > 0 && <div key={g} className="store-group">{g && !on && <h2>{g}</h2>}{site.layout === 'thucdon' ? <ul className="menu">{l.map((p) => <li key={p.id}><Link to={`${base}/p/${p.id}`}><span><b>{p.name}</b>{p.description && <span className="menu-note">{p.description}</span>}<span className="price">{p.price_max > p.price && 'Từ '}{vnd(p.price)}{p.stock === 0 && ', hết hàng'}</span></span>{p.image && <span className="pic"><Pic p={p} /></span>}</Link>{p.stock !== 0 && !!p.shop_open && <QuickAdd p={p} />}</li>)}</ul> : <div className="products">{l.map((p) => <ProductCard key={p.id} p={p} />)}</div>}</div> })}</section>,
    voucher: () => vouchers.length > 0 && <section><h2>Mã giảm giá</h2><div className="tickets">{vouchers.map((v) => <Ticket key={v.id} v={v} />)}</div></section>,
    live: () => lives.length > 0 && <section><h2>Lịch live</h2><LiveList list={lives} /></section>,
    'danh-gia': () => reviews.length > 0 && <section><h2>Khách đã mua nói gì</h2><ul className="store-reviews">{reviews.map((r) => <li key={r.id}><StarRow n={r.stars} /><p>{r.body}</p><span className="muted">{r.name}, {r.product_name}, {date(r.created_at)}</span>{r.reply && <p className="reply"><b>{s.name}:</b> {r.reply}</p>}</li>)}</ul></section>,
    'gioi-thieu': () => site.about && <section className="store-about"><h2>Về {s.name}</h2><p>{site.about}</p></section>,
    'lien-he': () => (site.phone || s.address || s.hours) && <section className="store-contact"><h2>Ghé hoặc gọi cho shop</h2><dl>{s.address && <div><dt>Địa chỉ</dt><dd>{s.address}</dd></div>}{s.hours && <div><dt>Giờ mở cửa</dt><dd>{s.hours}</dd></div>}<div><dt>Giao trong</dt><dd>{s.lead || 'Shop báo khi nhận đơn'}</dd></div></dl>{site.phone && <p className="row"><a className="btn" href={`tel:${site.phone}`}><Phone size={18} aria-hidden="true" /> {site.phone}</a><a className="btn quiet" href={`https://zalo.me/${site.phone}`} target="_blank" rel="noreferrer">Nhắn Zalo</a></p>}</section>,
  }
  return <main className="store-front">
    <section className="store-hero"><div className="store-hello"><h1>{site.headline || s.slogan || s.name}</h1><p className="store-facts">{s.rating_count > 0 && <Stars n={s.rating} count={s.rating_count} />}<span className={s.is_open ? 'open' : 'shut'}>{s.is_open ? 'Đang nhận đơn' : 'Đang đóng cửa'}</span><span>{s.ship_fee ? `Phí giao ${vnd(s.ship_fee)}` : 'Miễn phí giao'}{s.free_ship_min > 0 && `, miễn phí từ ${vnd(s.free_ship_min)}`}</span></p>{products.length > 0 && <a className="btn" href="#hang" onClick={(e) => { e.preventDefault(); e.currentTarget.closest('.store')?.querySelector('.store-goods')?.scrollIntoView({ behavior: 'smooth' }) }}>{s.kind === 'food' ? 'Xem thực đơn' : 'Xem hàng'}</a>}</div>
      <figure className="store-pic"><img src={hero.src} alt="" />{hero.stock && <figcaption>Ảnh minh hoạ</figcaption>}</figure></section>
    {site.blocks.filter((b) => part[b] && BLOCKS[b]).map((b) => <div key={b} className={`store-part p-${b}`}>{part[b]()}</div>)}
  </main>
}

/** Cả cửa hàng: ở /s/<tên>/* trên trang chính, hoặc mọi đường dẫn khi đang đứng ở tên miền phụ */
export function StoreApp({ slug }: { slug: string }) {
  const { me } = useApp(), q = useData<Data>('/shops/' + slug), loc = useLocation(), nav = useNavigate()
  const away = me.host && loc.pathname.startsWith('/ban-hang')
  useEffect(() => { if (away) location.replace(mainHref(me, loc.pathname + loc.search)) }, [away])
  // Đổi tên miền phụ rồi thì đường dẫn cũ chuyển sang tên mới
  useEffect(() => { const now = q.data?.shop.slug; if (now && now !== slug && !me.host) nav(loc.pathname.replace(`/s/${slug}`, `/s/${now}`) + loc.search, { replace: true }) }, [q.data])
  if (away) return null
  if (q.error && !q.data) return <main className="wrap page"><Empty title={me.host ? 'Chưa có cửa hàng ở địa chỉ này' : q.error}><p>Bạn xem lại đường dẫn giúp mình nhé.</p><a className="btn" href={mainHref(me)}>Về Treyorder</a></Empty></main>
  return <Load q={q}>{(d: Data) => { const s = d.shop, site = siteOf(s); return <Frame s={s} site={site} cart={me.cart}><Routes>
    <Route index element={<StoreHome d={d} site={site} />} /><Route path="p/:id" element={<Product />} /><Route path="gio" element={<Cart />} />
    {me.host && <><Route path="don" element={<Orders />} /><Route path="dang-nhap" element={<Login />} /><Route path="tai-khoan" element={<Account />} /><Route path="phan-anh" element={<Reports />} /><Route path="quy-che/:muc?" element={<Policy />} /><Route path="live/:id" element={<Live />} /></>}
    <Route path="*" element={<main className="wrap page"><Empty title="Không có trang này"><Link className="btn" to={me.host ? '/' : `/s/${s.slug}`}>Về cửa hàng</Link></Empty></main>} /></Routes></Frame> }}</Load>
}
function StoreHome({ d, site }: { d: Data; site: Site }) { useTitle(d.shop.name); return <Front {...d} s={d.shop} site={site} /> }

/** Bản thu nhỏ của một cửa hàng thật, chỉ để nhìn */
export function Mini({ s, products, site, width, children }: { s: Row; products: Row[]; site: Site; width: number; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), [k, setK] = useState(0)
  useEffect(() => { const r = new ResizeObserver(([e]) => setK(e.contentRect.width / width)); r.observe(box.current!); return () => r.disconnect() }, [width])
  return <div className="mini" ref={box}>{k > 0 && <div className="mini-page" inert style={{ width, height: `${100 / k}%`, transform: `scale(${k})` }}>{children ?? <Frame s={s} site={site} cart={0}><Front s={s} shop={s} site={site} products={products} vouchers={[]} lives={[]} reviews={[]} /></Frame>}</div>}</div>
}

/** Ô đặt tên cửa hàng, báo ngay tên miền phụ còn trống không */
export function SlugField({ value, set, label = 'Tên miền của cửa hàng', skip }: { value: string; set: (v: string) => void; label?: string; skip?: string }) {
  const { me } = useApp(), late = useDeferredValue(value), [r, setR] = useState<Row | null>(null)
  useEffect(() => { if (!late.trim() || late === skip) return setR(null); let on = true; const t = setTimeout(() => api('/slug?ten=' + encodeURIComponent(late)).then((x) => on && setR(x), () => {}), 250); return () => { on = false; clearTimeout(t) } }, [late, skip])
  return <div className="slug"><label className="field"><span>{label}</span><span className="slug-box"><input value={value} maxLength={60} autoComplete="off" autoCapitalize="none" spellCheck={false} onChange={(e) => set(e.target.value)} placeholder="ten-cua-hang" />{me.root && <span>.{me.root}</span>}</span></label>
    <p className="slug-say" role="status">{r && (r.problem ? <><span className="error">{r.problem}.</span>{r.others.map((o: string) => <button key={o} type="button" className="link" onClick={() => set(o)}>{o}</button>)}</> : <span className="good"><Check size={16} aria-hidden="true" /> {r.web} còn trống</span>)}</p></div>
}

export function CreateStore({ shops }: { shops: Row[] }) {
  const { me } = useApp(), nav = useNavigate(), [name, setName] = useState(''), typed = useDeferredValue(name.trim())
  // Ba cửa hàng mẫu, mỗi cửa hàng một kiểu trang
  const seen = new Set<string>(), three = shops.filter((s) => s.goods?.length && !seen.has(siteOf(s).layout) && seen.add(siteOf(s).layout)).slice(0, 3)
  const go = (e: FormEvent) => { e.preventDefault(); nav('/ban-hang' + (name.trim() ? '?ten=' + encodeURIComponent(name.trim()) : '')) }
  return <section className="create"><div className="wrap">
    <div className="create-say">{me.shop ? <><h1>{me.shop.name} đang mở ở</h1><p className="create-web"><a href={storeHref(me, me.shop.slug)}>{storeWeb(me, me.shop.slug)}</a></p><p className="row"><Link className="btn" to="/ban-hang/cua-hang">Sửa cửa hàng</Link><Link className="btn quiet" to="/ban-hang">Xem đơn hôm nay</Link></p></>
      : <><h1>Cửa hàng online mang tên bạn</h1><p>Đặt tên, nhắn trợ lý kiểu trang bạn thích, rồi gửi đường dẫn cho khách.</p>
        <form onSubmit={go}><SlugField value={name} set={setName} label="Đặt tên cửa hàng" /><button className="btn">Mở cửa hàng <ArrowRight size={18} aria-hidden="true" /></button></form></>}</div>
    <ul className="create-show" aria-label="Vài cửa hàng đang mở">{three.map((s, i) => { const v = i === 0 && typed && !me.shop ? { ...s, name: typed.slice(0, 40), logo: '' } : s, site = siteOf(s); return <li key={s.id}><Mini s={v} site={site} products={s.goods} width={390} /><Link to={`/s/${s.slug}`} aria-label={`Xem cửa hàng ${s.name}`} /></li> })}</ul>
  </div></section>
}
