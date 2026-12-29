import { useEffect, useState, type CSSProperties } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { api, DEMO, useAct, useApp, useTitle, webOf } from './lib.ts'
import { Art, Err, Field, Logo } from './ui.tsx'
import { FONTS, PRESETS, slugify, type PresetId } from '../../server/theme.ts'

/** Web mẫu thu nhỏ, đổi theo tên và mẫu người xem đang chọn */
function Sample({ name, preset }: { name: string; preset: PresetId }) {
  const p = PRESETS[preset]
  return <div className="mock" style={{ '--bg': p.bg, '--ink': p.ink, '--acc': p.accent, '--on': preset === 'dem' ? '#111' : '#fff', fontFamily: FONTS[p.font].css } as CSSProperties} aria-hidden="true">
    <div className="mock-bar"><b>{name}</b><span>Trang chủ</span><span>Sản phẩm</span></div>
    <div className="mock-hero"><div><strong>{name}</strong><span>Cửa hàng vừa mở</span><em>Xem hàng</em></div><Art n={0} /></div>
    <div className="mock-grid">{[0, 1, 3].map((n) => <div key={n}><Art n={n} /><i /><i /></div>)}</div>
  </div>
}
export function Landing() {
  const { me } = useApp(), nav = useNavigate(), [name, setName] = useState(''), [preset, setPreset] = useState<PresetId>('pho'), slug = slugify(name) || 'ten-shop-cua-ban', shown = name.trim() || 'Tên shop của bạn'
  useTitle('Treyorder: tự mở web bán hàng')
  const go = (e: React.FormEvent) => { e.preventDefault(); nav('/dang-ky' + (name.trim() ? '?shop=' + encodeURIComponent(name.trim()) : '')) }
  return <div className="land">
    <div className="land-hero"><header><Logo /><nav>{me.user ? <Link className="btn light" to="/quan-tri">Vào quản trị</Link> : <><Link to="/dang-nhap">Đăng nhập</Link><Link className="btn light" to="/dang-ky">Mở shop</Link></>}</nav></header>
      <main><div className="land-say"><h1>Đặt tên shop, có ngay web bán hàng</h1><p>Đăng sản phẩm, chọn giao diện, nhận đơn và theo dõi giao hàng ở cùng một chỗ. Khách đặt mua không cần tạo tài khoản.</p>
        <form onSubmit={go}><label htmlFor="ten">Tên shop</label><div><input id="ten" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Tiệm Nhà Mây" autoComplete="off" /><button className="btn dark">Mở shop</button></div></form></div>
        <div className="land-show"><p className="land-url">{webOf(me, slug)}</p><Sample name={shown} preset={preset} /><div className="land-pick" role="group" aria-label="Thử mẫu giao diện">{(Object.keys(PRESETS) as PresetId[]).map((k) => <button key={k} aria-pressed={k === preset} onClick={() => setPreset(k)}><i style={{ background: `linear-gradient(135deg, ${PRESETS[k].bg} 50%, ${PRESETS[k].accent} 50%)` }} />{PRESETS[k].name}</button>)}</div></div></main></div>
    <section className="land-how"><h2>Từ tên shop tới đơn đầu tiên</h2><ol>
      <li><h3>Đăng hàng</h3><p>Chụp ảnh, ghi giá, thêm size và màu. Mỗi loại có giá, mã và số tồn riêng.</p></li>
      <li><h3>Dựng web</h3><p>Chọn một trong bốn mẫu, đổi màu và phông, kéo thêm khối. Bạn thấy kết quả ngay bên cạnh.</p></li>
      <li><h3>Nhận đơn</h3><p>Đặt phí giao theo tỉnh, nhận tiền mặt khi giao hoặc chuyển khoản. Đơn về thì kho tự trừ.</p></li></ol></section>
    <section className="land-list"><h2>Những việc bạn làm được trong trang quản trị</h2><dl>
      <div><dt>Đơn hàng</dt><dd>Lọc đơn chờ gửi, ghi đã nhận tiền, dán mã vận đơn, huỷ và trả hàng về kho.</dd></div>
      <div><dt>Sản phẩm</dt><dd>Nhiều ảnh, tới ba thuộc tính, giá gạch, bản nháp, nhóm thành bộ sưu tập.</dd></div>
      <div><dt>Khách hàng</dt><dd>Danh sách tự có từ đơn đặt, kèm số lần mua và ghi chú riêng.</dd></div>
      <div><dt>Mã giảm giá</dt><dd>Giảm phần trăm, giảm tiền hoặc miễn phí giao, có hạn và số lượt.</dd></div>
      <div><dt>Số liệu</dt><dd>Doanh thu, số đơn, lượt vào web và món bán chạy theo 7, 30 hoặc 90 ngày.</dd></div>
      <div><dt>Trang và menu</dt><dd>Viết trang giới thiệu, đổi trả, liên hệ rồi xếp vào menu.</dd></div></dl><Link className="btn dark" to="/dang-ky">Mở shop</Link></section>
    <footer><Logo /><p>{DEMO ? 'Bản xem thử: mọi thứ bạn nhập nằm trong trình duyệt này, không gửi đi đâu.' : 'Công cụ mở web bán hàng cho shop Việt Nam.'}</p></footer></div>
}
export function Account({ login }: { login?: boolean }) {
  const { me, reload } = useApp(), [sp] = useSearchParams(), { busy, error, act } = useAct(), [shop, setShop] = useState(sp.get('shop') ?? ''), [chk, setChk] = useState<{ slug: string; error: string }>()
  useTitle(login ? 'Đăng nhập | Treyorder' : 'Mở shop | Treyorder')
  useEffect(() => { if (login || !shop.trim()) { setChk(undefined); return } let live = true; const t = setTimeout(() => api('/slug?name=' + encodeURIComponent(shop)).then((d) => live && setChk(d), () => {}), 300); return () => { live = false; clearTimeout(t) } }, [shop, login])
  if (me.user) return <Navigate to="/quan-tri" replace />
  return <div className="acc"><Link to="/" aria-label="Về trang đầu"><Logo /></Link><form onSubmit={(e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); act(async () => { await api(login ? '/login' : '/register', f); await reload() }) }}>
    <h1>{login ? 'Đăng nhập' : 'Mở shop'}</h1>
    {!login && <Field label="Tên shop" hint={chk ? chk.error ? <span className="bad-t">{chk.error}</span> : <>Web của bạn: <b>{webOf(me, chk.slug)}</b></> : 'Đổi được sau này'}><input name="shop" required maxLength={60} value={shop} onChange={(e) => setShop(e.target.value)} autoFocus={!shop} /></Field>}
    <Field label="Email"><input name="email" type="email" required autoComplete="email" autoFocus={login || !!sp.get('shop')} /></Field>
    <Field label="Mật khẩu" hint={login ? undefined : 'Ít nhất 8 ký tự'}><input name="password" type="password" required minLength={login ? undefined : 8} autoComplete={login ? 'current-password' : 'new-password'} /></Field>
    <Err>{error}</Err><button className="btn main" disabled={busy}>{busy ? 'Chờ chút' : login ? 'Đăng nhập' : 'Mở shop'}</button>
    <p>{login ? <>Chưa có shop? <Link to="/dang-ky">Mở shop</Link></> : <>Đã có shop? <Link to="/dang-nhap">Đăng nhập</Link></>}</p></form></div>
}
