import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useBlocker, useLocation, useNavigate } from 'react-router'
import { ChartColumn, ExternalLink, FileText, House, LogOut, Menu, Package, Palette, Settings, ShoppingBag, Tags, TicketPercent, Users, X } from 'lucide-react'
import { api, DEMO, storeUrl, useApp, useTitle, webOf } from '../lib.ts'
import { Dialog, Logo } from '../ui.tsx'
import { Home, Stats } from './home.tsx'
import { CustomerPage, Customers, OrderPage, Orders } from './orders.tsx'
import { CollectionPage, Collections, ProductPage, Products } from './products.tsx'
import { DiscountPage, Discounts, PagePage, Pages } from './more.tsx'
import { Settings as SettingsPage } from './settings.tsx'
import { Design } from './design.tsx'

const NAV: [string, string, typeof House][] = [['', 'Trang chủ', House], ['don-hang', 'Đơn hàng', ShoppingBag], ['san-pham', 'Sản phẩm', Package], ['bo-suu-tap', 'Bộ sưu tập', Tags], ['khach-hang', 'Khách hàng', Users], ['giam-gia', 'Mã giảm giá', TicketPercent], ['so-lieu', 'Số liệu', ChartColumn]]
const WEB: typeof NAV = [['giao-dien', 'Giao diện', Palette], ['trang', 'Trang và menu', FileText]]
export const SeeWeb = ({ children, className = 'btn' }: { children: ReactNode; className?: string }) => { const { me } = useApp(), u = storeUrl(me, me.shop!.slug); return DEMO || u.startsWith('/') ? <Link className={className} to={u}>{children}</Link> : <a className={className} href={u} target="_blank" rel="noreferrer">{children}</a> }
export function Head({ title, back, children }: { title: string; back?: string; children?: ReactNode }) { useTitle(`${title} | Quản trị`); return <header className="ad-head">{back && <Link to={back} className="back">Quay lại</Link>}<div><h1>{title}</h1>{children && <span className="row">{children}</span>}</div></header> }

export default function Admin() {
  const { me, reload, dirty } = useApp(), [open, setOpen] = useState(false), { pathname } = useLocation(), nav = useNavigate()
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => { const f = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault() }; addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f) }, [dirty])
  const stay = useBlocker(({ currentLocation: a, nextLocation: b }) => dirty.current && a.pathname + a.search !== b.pathname + b.search)
  const leave = stay.state === 'blocked' && <Dialog title="Bỏ thay đổi chưa lưu?" close={() => stay.reset()}><p>Rời trang này thì phần vừa sửa sẽ mất.</p><p className="row end"><button className="btn bad" onClick={() => stay.proceed()}>Bỏ thay đổi</button><button className="btn main" onClick={() => stay.reset()}>Ở lại</button></p></Dialog>
  if (!me.shop) return <Navigate to="/dang-nhap" replace />
  if (pathname.endsWith('/giao-dien')) return <>{leave}<Design /></>
  const item = ([to, name, Icon]: (typeof NAV)[number]) => <NavLink key={to} to={'/quan-tri' + (to && '/' + to)} end={!to}><Icon size={19} aria-hidden="true" />{name}</NavLink>
  return <div className="ad">{leave}<header className="ad-top"><button className="ico" aria-label={open ? 'Đóng menu' : 'Mở menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button><Logo /></header>
    <aside className={open ? 'open' : ''}><Logo /><div className="ad-shop"><b>{me.shop.name}</b><small>{webOf(me, me.shop.slug)}</small><SeeWeb className="btn small">Xem web<ExternalLink size={14} aria-hidden="true" /></SeeWeb></div>
      <nav aria-label="Quản trị">{NAV.map(item)}<p>Web bán hàng</p>{WEB.map(item)}<hr />{item(['cai-dat', 'Cài đặt', Settings])}<button onClick={async () => { await api('/logout', {}); nav('/'); await reload() }}><LogOut size={19} aria-hidden="true" />Đăng xuất</button></nav></aside>
    <main><Routes><Route index element={<Home />} /><Route path="don-hang" element={<Orders />} /><Route path="don-hang/:id" element={<OrderPage />} /><Route path="san-pham" element={<Products />} /><Route path="san-pham/:id" element={<ProductPage key={pathname} />} /><Route path="bo-suu-tap" element={<Collections />} /><Route path="bo-suu-tap/:id" element={<CollectionPage key={pathname} />} /><Route path="khach-hang" element={<Customers />} /><Route path="khach-hang/:id" element={<CustomerPage />} /><Route path="giam-gia" element={<Discounts />} /><Route path="giam-gia/:id" element={<DiscountPage key={pathname} />} /><Route path="so-lieu" element={<Stats />} /><Route path="trang" element={<Pages />} /><Route path="trang/:id" element={<PagePage key={pathname} />} /><Route path="cai-dat" element={<SettingsPage />} /><Route path="*" element={<Navigate to="/quan-tri" replace />} /></Routes></main></div>
}
