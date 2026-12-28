import '@fontsource/be-vietnam-pro/vietnamese-400.css'; import '@fontsource/be-vietnam-pro/latin-400.css'
import '@fontsource/be-vietnam-pro/vietnamese-600.css'; import '@fontsource/be-vietnam-pro/latin-600.css'
import '@fontsource/be-vietnam-pro/vietnamese-800.css'; import '@fontsource/be-vietnam-pro/latin-800.css'
import '@fontsource/bungee/vietnamese.css'; import '@fontsource/bungee/latin.css'
import '@fontsource/pacifico/vietnamese.css'; import '@fontsource/pacifico/latin.css'
import '@fontsource/paytone-one/vietnamese.css'; import '@fontsource/paytone-one/latin.css'
import '@fontsource/lobster/vietnamese.css'; import '@fontsource/lobster/latin.css'
import '@fontsource/phudu/vietnamese-700.css'; import '@fontsource/phudu/latin-700.css'
import './styles.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router'
import { Search as Glass, ShoppingBasket } from 'lucide-react'
import { api, App, DEMO, img, type Me } from './lib.ts'
import { Empty, Load } from './ui.tsx'
import { Cart, Credits, Home, Lives, Login, Orders, Product, Search, Shop, Vouchers } from './buyer.tsx'
import { Live } from './live.tsx'
import { Approve, Explore } from './map.tsx'
import { News, Sight, Sights } from './trip.tsx'
import { Account, Policy, POLICIES, Reports } from './legal.tsx'
import { Seller } from './seller.tsx'
import { Agent } from './agent.tsx'
import { SmoothRouter } from './router.tsx'

function Root() {
  const [me, setMe] = useState<Me | null>(null), [err, setErr] = useState(''), [note, setNote] = useState(''), [req, setReq] = useState<{ text: string; agent?: string } | null>(null)
  const loc = useLocation(), nav = useNavigate(), timer = useRef(0), seller = loc.pathname.startsWith('/ban-hang')
  const reload = useCallback(async () => { try { setMe(await api('/me')); setErr('') } catch (e) { setErr((e as Error).message) } }, [])
  useEffect(() => { reload() }, [reload])
  const toast = useCallback((t: string) => { setNote(t); clearTimeout(timer.current); timer.current = window.setTimeout(() => setNote(''), 4000) }, [])
  const ask = useCallback((text: string, agent?: string) => setReq({ text, agent }), [])
  if (!me) return <Load q={{ data: undefined, error: err || undefined, reload }}>{() => null}</Load>
  return <App.Provider value={{ me, reload, toast, ask }}>
    <a className="skip" href="#noi-dung">Tới nội dung chính</a>
    <header className="top"><div className="wrap"><Link className="logo" to="/"><img src={img('/logo.webp')} alt="Treyorder" width="640" height="181" /></Link><SearchBox key={loc.pathname === '/tim' ? loc.search : ''} />
      <nav aria-label="Chính"><NavLink to="/ban-do">Bản đồ</NavLink><NavLink to="/du-lich">Du lịch</NavLink>{me.news && <NavLink to="/tin-tuc">Tin nóng</NavLink>}<NavLink to="/live">Live</NavLink><NavLink to="/voucher">Voucher</NavLink><NavLink to="/don"><span>Đơn<span className="wide"> của tôi</span></span></NavLink><NavLink to="/ban-hang">{me.shop ? 'Shop của tôi' : 'Bán hàng'}</NavLink>{me.user && <NavLink to="/tai-khoan">Tài khoản</NavLink>}{me.user ? <button onClick={async () => { await api('/logout', {}); await reload(); nav('/') }}>Đăng xuất</button> : <NavLink to="/dang-nhap">Đăng nhập</NavLink>}</nav>
      <Link className="basket" to="/gio" aria-label={`Giỏ hàng, ${me.cart} món`}><ShoppingBasket size={22} />{me.cart > 0 && <span>{me.cart}</span>}</Link></div></header>
    {me.demo && loc.pathname === '/' && <p className="sample">{DEMO ? 'Bản xem thử: shop, khách, đánh giá là dữ liệu mẫu. Tải lại trang thì mọi thứ về như cũ.' : 'Bản chạy thử: shop, khách và đánh giá là dữ liệu mẫu.'}</p>}
    <div id="noi-dung" tabIndex={-1}><Routes><Route path="/" element={<Home />} /><Route path="/tim" element={<Search />} /><Route path="/s/:slug" element={<Shop />} /><Route path="/p/:id" element={<Product />} /><Route path="/gio" element={<Cart />} /><Route path="/don" element={<Orders />} /><Route path="/live" element={<Lives />} /><Route path="/live/:id" element={<Live />} /><Route path="/voucher" element={<Vouchers />} /><Route path="/du-lich" element={<Sights />} /><Route path="/du-lich/:slug" element={<Sight />} /><Route path="/tin-tuc" element={<News />} /><Route path="/quy-che/:muc?" element={<Policy />} /><Route path="/phan-anh" element={<Reports />} /><Route path="/tai-khoan" element={<Account />} /><Route path="/ban-do" element={<Explore />} /><Route path="/duyet-quan" element={<Approve />} /><Route path="/nguon-anh" element={<Credits />} /><Route path="/dang-nhap" element={<Login />} /><Route path="/ban-hang/*" element={<Seller />} /><Route path="*" element={<main className="wrap page"><Empty title="Không có trang này"><Link className="btn" to="/">Về trang chủ</Link></Empty></main>} /></Routes></div>
    {!seller && loc.pathname !== '/ban-do' && !loc.pathname.startsWith('/live/') && <footer className="foot"><div className="wrap"><p className="logo"><img src={img('/logo.webp')} alt="Treyorder" width="640" height="181" /></p><p>Quầy online cho hộ kinh doanh và shop nhỏ.</p><nav aria-label="Cuối trang"><Link to="/ban-hang">Mở shop</Link><Link to="/tim">Tất cả hàng</Link><Link to="/voucher">Voucher</Link><Link to="/live">Livestream</Link>{me.admin && <Link to="/duyet-quan">Quản trị sàn</Link>}<Link to="/nguon-anh">Nguồn ảnh</Link></nav><nav className="foot-law" aria-label="Quy chế và chính sách">{Object.entries(POLICIES).map(([k, p]) => <Link key={k} to={'/quy-che/' + k}>{p.name}</Link>)}</nav></div></footer>}
    <Agent key={seller && me.shop ? 'seller' : 'buyer'} side={seller && me.shop ? 'seller' : 'buyer'} req={req} clear={() => setReq(null)} />
    <div className="toast" role="status">{note && <p>{note}</p>}</div>
  </App.Provider>
}
function SearchBox() {
  const [sp] = useSearchParams(), [q, setQ] = useState(sp.get('q') ?? ''), nav = useNavigate()
  return <form className="find" role="search" onSubmit={(e) => { e.preventDefault(); nav('/tim?q=' + encodeURIComponent(q.trim())) }}><Glass size={18} aria-hidden="true" /><input type="search" aria-label="Tìm món, áo quần, shop" placeholder="Tìm món, shop" value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} /></form>
}
createRoot(document.getElementById('root')!).render(<SmoothRouter><Root /></SmoothRouter>)
