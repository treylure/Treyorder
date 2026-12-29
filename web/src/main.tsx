import '@fontsource/be-vietnam-pro/vietnamese-400.css'; import '@fontsource/be-vietnam-pro/latin-400.css'
import '@fontsource/be-vietnam-pro/vietnamese-600.css'; import '@fontsource/be-vietnam-pro/latin-600.css'
import '@fontsource/be-vietnam-pro/vietnamese-800.css'; import '@fontsource/be-vietnam-pro/latin-800.css'
import '@fontsource-variable/lexend/wght.css'
import './styles.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router'
import { CircleUserRound, House, MapPin, Play, ReceiptText, Search as Glass, ShoppingBag } from 'lucide-react'
import { api, App, brand, DEMO, useData, type Me, type Store } from './lib.ts'
import { Empty, Load, Logo } from './ui.tsx'
import { Cart, Credits, Home, Lives, Login, Orders, Product, Search, Vouchers } from './buyer.tsx'
import { Live } from './live.tsx'
import { Approve, Explore } from './map.tsx'
import { StoreApp } from './store.tsx'
import { Account, Policy, POLICIES, Reports } from './legal.tsx'
import { Videos } from './video.tsx'
import { Seller } from './seller.tsx'
import { Agent } from './agent.tsx'
import { SmoothRouter } from './router.tsx'

function Root() {
  const [me, setMe] = useState<Me | null>(null), [err, setErr] = useState(''), [note, setNote] = useState(''), [req, setReq] = useState<{ text: string; agent?: string } | null>(null)
  const loc = useLocation(), timer = useRef(0), seller = loc.pathname.startsWith('/ban-hang')
  // Cửa hàng riêng: cả trang ở tên miền phụ, hoặc phần /s/<tên> ở trang chính
  const slug = me?.host ?? loc.pathname.match(/^\/s\/([^/]+)/)?.[1] ?? null, shopQ = useData(slug ? '/shops/' + slug : null)
  const store: Store | null = slug ? { slug, base: me?.host ? '' : `/s/${shopQ.data?.shop.slug ?? slug}`, shop: shopQ.data?.shop ?? null } : null
  brand.name = store?.shop?.name ?? 'Treyorder'; brand.host = me?.host ?? null
  const reload = useCallback(async () => { try { setMe(await api('/me' + (slug ? '?store=' + slug : ''))); setErr('') } catch (e) { setErr((e as Error).message) } }, [slug])
  useEffect(() => { reload() }, [reload])
  const toast = useCallback((t: string) => { setNote(t); clearTimeout(timer.current); timer.current = window.setTimeout(() => setNote(''), 4000) }, [])
  const ask = useCallback((text: string, agent?: string) => setReq({ text, agent }), [])
  if (!me) return <Load q={{ data: undefined, error: err || undefined, reload }}>{() => null}</Load>
  return <App.Provider value={{ me, reload, toast, ask, store }}>
    <a className="skip" href="#noi-dung">Tới nội dung chính</a>
    {store ? <div id="noi-dung" tabIndex={-1}><Routes><Route path={me.host ? '/*' : '/s/:slug/*'} element={<StoreApp slug={slug!} />} /></Routes></div> : <>
    <header className="top"><div className="wrap"><Link className="logo" to="/" aria-label="Treyorder, về trang chủ"><Logo /></Link><SearchBox key={loc.pathname === '/tim' ? loc.search : ''} />
      <nav aria-label="Chính"><NavLink to="/video">Video</NavLink><NavLink to="/ban-do">Bản đồ</NavLink><NavLink to="/live">Live</NavLink><NavLink to="/voucher">Voucher</NavLink><NavLink to="/don"><span>Đơn<span className="wide"> của tôi</span></span></NavLink><NavLink to="/ban-hang">{me.shop ? 'Cửa hàng của tôi' : 'Mở cửa hàng'}</NavLink>{me.user ? <NavLink to="/tai-khoan">Tài khoản</NavLink> : <NavLink to="/dang-nhap">Đăng nhập</NavLink>}</nav>
      <Link className="basket" to="/gio" aria-label={`Giỏ hàng, ${me.cart} món`}><ShoppingBag size={22} />{me.cart > 0 && <span>{me.cart}</span>}</Link></div></header>
    {me.demo && loc.pathname === '/' && <p className="sample">{DEMO ? 'Bản xem thử: shop, khách, đánh giá là dữ liệu mẫu. Tải lại trang thì mọi thứ về như cũ.' : 'Bản chạy thử: shop, khách và đánh giá là dữ liệu mẫu.'}</p>}
    <div id="noi-dung" tabIndex={-1}><Routes><Route path="/" element={<Home />} /><Route path="/tim" element={<Search />} /><Route path="/p/:id" element={<Product />} /><Route path="/gio" element={<Cart />} /><Route path="/don" element={<Orders />} /><Route path="/live" element={<Lives />} /><Route path="/live/:id" element={<Live />} /><Route path="/video" element={<Videos />} /><Route path="/voucher" element={<Vouchers />} /><Route path="/quy-che/:muc?" element={<Policy />} /><Route path="/phan-anh" element={<Reports />} /><Route path="/tai-khoan" element={<Account />} /><Route path="/ban-do" element={<Explore />} /><Route path="/duyet-quan" element={<Approve />} /><Route path="/nguon-anh" element={<Credits />} /><Route path="/dang-nhap" element={<Login />} /><Route path="/ban-hang/*" element={<Seller />} /><Route path="*" element={<main className="wrap page"><Empty title="Không có trang này"><Link className="btn" to="/">Về trang chủ</Link></Empty></main>} /></Routes></div>
    {!seller && loc.pathname !== '/video' && loc.pathname !== '/ban-do' && !loc.pathname.startsWith('/live/') && <footer className="foot"><div className="wrap"><p className="logo"><Logo /></p><p>Cửa hàng online riêng cho hộ kinh doanh và shop nhỏ.</p><nav aria-label="Cuối trang"><Link to="/ban-hang">Mở cửa hàng</Link><Link to="/tim">Tất cả hàng</Link><Link to="/voucher">Voucher</Link><Link to="/video">Video</Link><Link to="/live">Livestream</Link>{me.admin && <Link to="/duyet-quan">Quản trị sàn</Link>}<Link to="/nguon-anh">Nguồn ảnh</Link></nav><nav className="foot-law" aria-label="Quy chế và chính sách">{Object.entries(POLICIES).map(([k, p]) => <Link key={k} to={'/quy-che/' + k}>{p.name}</Link>)}</nav></div></footer>}
    {!loc.pathname.startsWith('/live/') && <nav className="tabs" aria-label="Mục chính"><NavLink to="/" end><House size={22} aria-hidden="true" />Trang chủ</NavLink><NavLink to="/video"><Play size={22} aria-hidden="true" />Video</NavLink><NavLink to="/ban-do"><MapPin size={22} aria-hidden="true" />Bản đồ</NavLink><NavLink to="/don"><ReceiptText size={22} aria-hidden="true" />Đơn</NavLink><NavLink to={me.user ? '/tai-khoan' : '/dang-nhap'}><CircleUserRound size={22} aria-hidden="true" />{me.user ? 'Tôi' : 'Đăng nhập'}</NavLink></nav>}
    </>}
    <Agent key={store ? 'store' : seller && me.shop ? 'seller' : 'buyer'} side={seller && me.shop ? 'seller' : 'buyer'} req={req} clear={() => setReq(null)} />
    <div className="toast" role="status">{note && <p>{note}</p>}</div>
  </App.Provider>
}
function SearchBox() {
  const [sp] = useSearchParams(), [q, setQ] = useState(sp.get('q') ?? ''), nav = useNavigate()
  return <form className="find" role="search" onSubmit={(e) => { e.preventDefault(); nav('/tim?q=' + encodeURIComponent(q.trim())) }}><Glass size={18} aria-hidden="true" /><input type="search" aria-label="Tìm món, áo quần, shop" placeholder="Tìm món, shop" value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} /></form>
}
createRoot(document.getElementById('root')!).render(<SmoothRouter><Root /></SmoothRouter>)
