import { useEffect, useState, type CSSProperties } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { api, DEMO, img, useAct, useApp, useTitle, webOf } from './lib.ts'
import { Err, Field, Logo } from './ui.tsx'
import { Frame, Front, Mini } from './store.tsx'
import { SAMPLES } from './samples.ts'
import { PHOTOS } from '../../server/photos.ts'
import { PRESETS, SECTIONS, slugify, type PresetId, type Theme } from '../../server/theme.ts'

const store = (name: string, k: PresetId) => {
  const { name: _, note: __, ...look } = PRESETS[k], s = SAMPLES[k], b = SECTIONS
  const theme: Theme = { preset: k, ...look, notice: '', sections: [{ id: 'a', type: 'banner', set: { ...b.banner.set, title: name, text: s.text, image: `/anh/${k}-bia.webp` } }, { id: 'b', type: 'products', set: { ...b.products.set, title: 'Hàng mới' } }] }
  return { theme, items: s.items, shop: { id: 0, slug: 'mau', name, logo: '', email: '', phone: '', address: '', collections: [], pages: [], menu: [{ label: 'Trang chủ', link: '/' }, { label: 'Sản phẩm', link: '/tat-ca' }, { label: 'Liên hệ', link: '/' }] } }
}
/** Web cửa hàng thật, thu nhỏ, đổi theo tên và mẫu người xem đang chọn */
function Stage({ name, preset, url }: { name: string; preset: PresetId; url: string }) {
  const s = store(name, preset), view = <Frame shop={s.shop} theme={s.theme} base="" preview samples={s.items}><Front theme={s.theme} /></Frame>
  return <div className="stage" inert aria-hidden="true"><div className="stage-web"><p>{url}</p><Mini width={1280}>{view}</Mini></div><div className="stage-phone"><Mini width={390}>{view}</Mini></div></div>
}
export function Landing() {
  const { me } = useApp(), nav = useNavigate(), [name, setName] = useState(''), [preset, setPreset] = useState<PresetId>('pho'), slug = slugify(name) || 'ten-shop-cua-ban', shown = name.trim() || 'Tên shop của bạn'
  useTitle('Treyorder: tự mở web bán hàng')
  const go = (e: React.FormEvent) => { e.preventDefault(); nav('/dang-ky' + (name.trim() ? '?shop=' + encodeURIComponent(name.trim()) : '')) }
  return <div className="land"><header className="land-top"><Logo /><nav>{me.user ? <Link className="btn main" to="/quan-tri">Vào quản trị</Link> : <><Link to="/dang-nhap">Đăng nhập</Link><Link className="btn main" to="/dang-ky">Mở shop</Link></>}</nav></header>
    <main><section className="land-say"><h1>Web bán hàng mang tên shop của bạn</h1><div><p>Đăng hàng, chọn giao diện, nhận đơn và theo dõi giao hàng ở cùng một chỗ.</p>
      <form onSubmit={go}><label htmlFor="ten" className="sr">Tên shop</label><input id="ten" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Gõ tên shop của bạn" autoComplete="off" /><button className="btn main">Mở shop</button></form></div></section>
      <section className="land-stage" style={{ '--anh': `url(${img('/anh/san-khau.webp')})` } as CSSProperties}><Stage name={shown} preset={preset} url={webOf(me, slug)} />
        <div className="land-pick" role="group" aria-label="Thử mẫu giao diện">{(Object.keys(PRESETS) as PresetId[]).map((k) => <button key={k} aria-pressed={k === preset} onClick={() => setPreset(k)}><img src={img(`/anh/${k}-1.webp`)} alt="" /><span><b>{PRESETS[k].name}</b>{SAMPLES[k].name}</span></button>)}</div></section>
      <section className="land-row"><div><h2>Đăng một món trong vài phút</h2><p>Chụp ảnh, ghi giá, thêm size và màu. Mỗi loại có giá và số tồn riêng, bán hết thì web tự ngừng nhận đơn.</p></div><img src={img('/anh/man-san-pham.webp')} width={1200} height={860} alt="Màn hình danh sách sản phẩm trong trang quản trị" loading="lazy" /></section>
      <section className="land-row dao"><div><h2>Sửa web, thấy ngay kết quả</h2><p>Chọn mẫu, đổi màu và phông, thêm ảnh bìa, xếp lại các khối. Bản xem trước đổi theo từng lần bấm.</p></div><img src={img('/anh/man-giao-dien.webp')} width={1200} height={860} alt="Màn hình sửa giao diện web" loading="lazy" /></section>
      <section className="land-row"><div><h2>Đơn về là biết phải làm gì</h2><p>Xem đơn chờ gửi, dán mã vận đơn, ghi đã nhận tiền. Khách theo dõi đơn trên web mà không cần tài khoản.</p></div><img src={img('/anh/man-don.webp')} width={1200} height={860} alt="Màn hình một đơn hàng" loading="lazy" /></section>
      <section className="land-end" style={{ '--anh': `url(${img('/anh/ket.webp')})` } as CSSProperties}><div><h2>Shop của bạn tên gì?</h2><Link className="btn light" to="/dang-ky">Mở shop</Link></div></section></main>
    <footer><Logo /><p>{DEMO ? 'Bản xem thử: mọi thứ bạn nhập nằm trong trình duyệt này, không gửi đi đâu.' : 'Công cụ mở web bán hàng cho shop Việt Nam.'}</p><details><summary>Nguồn ảnh</summary><ul>{Object.entries(PHOTOS).map(([k, p]) => <li key={k}><a href={p.page} target="_blank" rel="noreferrer">{p.name}</a>, {p.by}, {p.lic}</li>)}</ul><p>Tên hàng và giá trong web mẫu chỉ để minh hoạ.</p></details></footer></div>
}
export function Account({ login }: { login?: boolean }) {
  const { me, reload } = useApp(), [sp] = useSearchParams(), { busy, error, act } = useAct(), [shop, setShop] = useState(sp.get('shop') ?? ''), [chk, setChk] = useState<{ slug: string; error: string }>()
  useTitle(login ? 'Đăng nhập | Treyorder' : 'Mở shop | Treyorder')
  useEffect(() => { if (login || !shop.trim()) { setChk(undefined); return } let live = true; const t = setTimeout(() => api('/slug?name=' + encodeURIComponent(shop)).then((d) => live && setChk(d), () => {}), 300); return () => { live = false; clearTimeout(t) } }, [shop, login])
  if (me.user) return <Navigate to="/quan-tri" replace />
  return <div className="acc" style={{ '--anh': `url(${img('/anh/san-khau.webp')})` } as CSSProperties}><Link to="/" aria-label="Về trang đầu"><Logo /></Link><form onSubmit={(e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); act(async () => { await api(login ? '/login' : '/register', f); await reload() }) }}>
    <h1>{login ? 'Đăng nhập' : 'Mở shop'}</h1>
    {!login && <Field label="Tên shop" hint={chk ? chk.error ? <span className="bad-t">{chk.error}</span> : <>Web của bạn: <b>{webOf(me, chk.slug)}</b></> : 'Đổi được sau này'}><input name="shop" required maxLength={60} value={shop} onChange={(e) => setShop(e.target.value)} autoFocus={!shop} /></Field>}
    <Field label="Email"><input name="email" type="email" required autoComplete="email" autoFocus={login || !!sp.get('shop')} /></Field>
    <Field label="Mật khẩu" hint={login ? undefined : 'Ít nhất 8 ký tự'}><input name="password" type="password" required minLength={login ? undefined : 8} autoComplete={login ? 'current-password' : 'new-password'} /></Field>
    <Err>{error}</Err><button className="btn main" disabled={busy}>{busy ? 'Chờ chút' : login ? 'Đăng nhập' : 'Mở shop'}</button>
    <p>{login ? <>Chưa có shop? <Link to="/dang-ky">Mở shop</Link></> : <>Đã có shop? <Link to="/dang-nhap">Đăng nhập</Link></>}</p></form></div>
}
