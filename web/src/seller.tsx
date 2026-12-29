import { useState, type ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router'
import { ClipboardList, ImagePlus, LayoutDashboard, MapPin, Package, Radio, Settings as Gear, Star, Store, TicketPercent, Trash2 } from 'lucide-react'
import { api, coverOf, date, refreshAll, storeHref, useApp, useData, vnd, when, type Row } from './lib.ts'
import { Empty, Err, Field, Load, Mark, Pic, ShopFront, SignFields, StarRow, Stars, Sure, uploadImage, useAct, useTitle } from './ui.tsx'
import { Studio, Todo } from './studio.tsx'
import { SlugField } from './store.tsx'
import { saveLogo } from './logo.tsx'
import { saveFile } from './legal.tsx'
import { ShopPin } from './map.tsx'

const TABS = [['', 'Hôm nay', LayoutDashboard], ['cua-hang', 'Cửa hàng riêng', Store], ['don', 'Đơn hàng', ClipboardList], ['hang', 'Sản phẩm', Package], ['voucher', 'Voucher', TicketPercent], ['danh-gia', 'Đánh giá', Star], ['live', 'Livestream', Radio], ['ban-do', 'Vị trí bản đồ', MapPin], ['bien-hieu', 'Cài đặt shop', Gear]] as const
export function Seller() {
  const { me } = useApp(), [sp] = useSearchParams(), ve = encodeURIComponent('/ban-hang' + (sp.get('ten') ? '?ten=' + encodeURIComponent(sp.get('ten')!) : ''))
  const nav = useNavigate()
  if (!me.user) return <main className="wrap page"><Empty title={sp.get('ten') ? `Mở cửa hàng ${sp.get('ten')}` : 'Mở cửa hàng riêng'}><p>Tạo tài khoản bằng số điện thoại, đặt tên shop là có cửa hàng trên tên miền phụ của bạn.</p><p className="row"><Link className="btn" to={`/dang-nhap?moi&ve=${ve}`}>Tạo tài khoản</Link><Link className="btn quiet" to={`/dang-nhap?ve=${ve}`}>Đăng nhập</Link></p></Empty></main>
  if (!me.shop) return <OpenShop />
  return <div className="seller"><nav aria-label="Quản lý shop"><a className="to-shop" href={storeHref(me, me.shop.slug)} onClick={(e) => { const h = storeHref(me, me.shop!.slug); if (h.startsWith('/')) { e.preventDefault(); nav(h) } }}><Mark s={me.shop} /><span>{me.shop.name}<small>Xem như khách</small></span></a>{TABS.map(([p, n, I]) => <NavLink key={p} end={!p} to={p ? `/ban-hang/${p}` : '/ban-hang'}><I size={20} aria-hidden="true" />{n}</NavLink>)}</nav>
    <main><Routes><Route index element={<Today />} /><Route path="cua-hang" element={<Studio />} /><Route path="don" element={<ShopOrders />} /><Route path="hang" element={<Goods />} /><Route path="hang/:id" element={<EditGood />} /><Route path="voucher" element={<ShopVouchers />} /><Route path="danh-gia" element={<ShopReviews />} /><Route path="live" element={<ShopLives />} /><Route path="ban-do" element={<ShopPin />} /><Route path="bien-hieu" element={<Settings />} /></Routes></main></div>
}
function Head({ t, children }: { t: string; children?: ReactNode }) { useTitle(t); return <header className="seller-head"><h1>{t}</h1>{children}</header> }

const BLANK = { name: '', kind: 'food', sign_bg: '#2637f5', sign_fg: '#ffffff', sign_font: 'bungee', slogan: '', address: '', hours: '', ship_fee: 15000, free_ship_min: 0, cover: '', logo: '' }
function ShopFields({ v, set, canUpload }: { v: Row; set: (p: Row) => void; canUpload?: boolean }) {
  const { busy, error, act } = useAct()
  return <><SignFields v={v} set={set} />
    {canUpload && <><label className="upload cover"><img src={coverOf(v)} alt="" /><span>{busy ? 'Đang tải ảnh…' : 'Đổi ảnh bìa'}</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { const f = e.target.files?.[0]; if (f) act(async () => set({ cover: await uploadImage(f) })) }} /></label><Err>{error}</Err></>}
    <Field label="Câu giới thiệu"><input maxLength={90} value={v.slogan} onChange={(e) => set({ slogan: e.target.value })} placeholder="Shop bán gì, ngon hay bền ở chỗ nào" /></Field>
    <Field label="Địa chỉ"><input maxLength={160} value={v.address} onChange={(e) => set({ address: e.target.value })} /></Field>
    <Field label="Giờ mở cửa"><input maxLength={40} value={v.hours} onChange={(e) => set({ hours: e.target.value })} placeholder="7:00 đến 21:00" /></Field>
    <Field label="Giao trong bao lâu" hint="Khách thấy trước khi đặt"><input required maxLength={60} value={v.lead ?? ''} onChange={(e) => set({ lead: e.target.value })} placeholder="30 đến 60 phút, 2 đến 4 ngày" /></Field>
    <fieldset className="legal-fields"><legend>Thông tin người bán</legend><p className="muted">Luật buộc công khai ở quầy để khách biết mua của ai.</p><Field label="Tên hộ kinh doanh, công ty hoặc họ tên bạn" hint="Ghi đúng theo giấy đăng ký, chưa đăng ký thì ghi họ tên"><input required maxLength={120} value={v.legal_name ?? ''} onChange={(e) => set({ legal_name: e.target.value })} /></Field><Field label="Địa chỉ đăng ký"><input required maxLength={200} value={v.legal_address ?? ''} onChange={(e) => set({ legal_address: e.target.value })} /></Field><Field label="Mã số thuế" hint="Chưa có thì để trống"><input inputMode="numeric" maxLength={14} value={v.tax_code ?? ''} onChange={(e) => set({ tax_code: e.target.value })} /></Field></fieldset>
    <div className="two"><Field label="Phí giao (đồng)"><input type="number" min={0} step={1000} value={v.ship_fee} onChange={(e) => set({ ship_fee: e.target.value })} /></Field><Field label="Miễn phí giao từ (đồng)" hint="Để 0 nếu không áp dụng"><input type="number" min={0} step={1000} value={v.free_ship_min} onChange={(e) => set({ free_ship_min: e.target.value })} /></Field></div></>
}
function OpenShop() {
  useTitle('Mở cửa hàng')
  const [sp] = useSearchParams(), [slug, setSlug] = useState(sp.get('ten') ?? ''), [v, setV] = useState<Row>({ ...BLANK, name: (sp.get('ten') ?? '').slice(0, 40) }), { reload } = useApp(), { busy, error, act } = useAct(), nav = useNavigate()
  return <main className="wrap page open-shop"><div><h1>Mở cửa hàng</h1><form onSubmit={(e) => { e.preventDefault(); act(async () => { await api('/shop', { ...(await saveLogo(v)), slug }); await reload(); nav('/ban-hang/cua-hang') }) }}><SlugField value={slug} set={setSlug} /><ShopFields v={v} set={(p) => setV((o) => ({ ...o, ...p }))} /><Err>{error}</Err><button className="btn" disabled={busy}>Mở cửa hàng</button></form></div><div className="stage"><ShopFront plain s={v} /></div></main>
}

function Today() {
  const q = useData('/shop/stats'), { ask, me } = useApp()
  return <><Head t="Hôm nay" /><Load q={q}>{(s) => { const max = Math.max(1, ...s.daily.map((d: Row) => d.revenue)); return <>
    <ul className="tiles">
      <li><div className="tile-main"><span>Doanh thu hôm nay</span><b>{vnd(s.today.revenue)}<small>từ {s.today.orders} đơn</small></b></div></li>
      <li><Link to="don"><span>Đơn chờ nhận</span><b>{s.pending}<small>{s.pending ? 'Khách đang đợi' : 'Không có đơn chờ'}</small></b></Link></li>
      <li><Link to="danh-gia"><span>Đánh giá chưa trả lời</span><b>{s.unanswered}<small>{s.unanswered ? 'Xem và trả lời' : 'Đã trả lời hết'}</small></b></Link></li>
      <li><Link to="hang"><span>Phân loại sắp hết</span><b>{s.low.length}<small>{s.low.length ? `${s.low[0].product_name} còn ${s.low[0].stock}` : 'Kho còn đủ'}</small></b></Link></li>
    </ul>
    <Todo />
    <section className="panel"><h2>Doanh thu 7 ngày: {vnd(s.revenue)}, {s.orders} đơn{s.live_orders > 0 && `, ${s.live_orders} đơn từ live`}</h2>
      <ol className="bars">{s.daily.map((d: Row, i: number) => <li key={d.day} className={i === 6 ? 'now' : ''}><span className="num">{d.revenue ? `${Math.round(d.revenue / 1000).toLocaleString('vi-VN')}k` : '0'}</span><i style={{ height: (d.revenue / max) * 160 }} /><span>{i === 6 ? 'Hôm nay' : new Date(d.day).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' })}</span></li>)}</ol></section>
    {!!s.top.length && <section className="panel"><h2>Bán chạy trong tuần</h2><table><thead><tr><th>Món</th><th>Số lượng</th><th>Tiền hàng</th></tr></thead><tbody>{s.top.map((t: Row) => <tr key={t.name}><td>{t.name}</td><td className="num">{t.qty}</td><td className="num">{vnd(t.revenue)}</td></tr>)}</tbody></table></section>}
    <section><h2>Giao bớt việc cho trợ lý</h2><ul className="helpers">{me.agents.filter((a) => a.side === 'seller').map((a) => <li key={a.id}><span><b>{a.name}</b><span className="muted">{a.job}</span></span><button className="btn quiet" onClick={() => ask(a.try[0], a.id)}>{a.try[0]}</button></li>)}</ul></section></> }}</Load></>
}

const NEXT: Record<string, [string, string][]> = { new: [['confirmed', 'Nhận đơn'], ['cancelled', 'Từ chối']], confirmed: [['shipping', 'Giao hàng'], ['cancelled', 'Huỷ đơn']], shipping: [['done', 'Khách đã nhận']] }
function ShopOrders() {
  const q = useData('/shop/orders'), { busy, error, act } = useAct(), [f, setF] = useState('')
  const FILTER = [['', 'Tất cả'], ['new', 'Chờ xác nhận'], ['confirmed', 'Đang chuẩn bị'], ['shipping', 'Đang giao'], ['done', 'Đã nhận'], ['cancelled', 'Đã huỷ']]
  return <><Head t="Đơn hàng" /><div className="chips" role="group" aria-label="Lọc đơn">{FILTER.map(([k, n]) => <button key={k} aria-pressed={f === k} onClick={() => setF(k)}>{n}{q.data && k && ` ${q.data.filter((o: Row) => o.status === k).length}`}</button>)}</div><Err>{error}</Err>
    <Load q={q}>{(all) => { const l = all.filter((o: Row) => !f || o.status === f); return l.length ? <ul className="orders">{l.map((o: Row) => <li key={o.id}><header><b>#{o.id}, {o.name}</b><span className={`status s-${o.status}`}>{o.status_text}</span></header><p className="muted">{when(o.created_at)}. <a href={`tel:${o.phone}`}>{o.phone}</a>. {o.address}{o.live_id && '. Chốt trong live'}</p><ul className="lines">{o.items.map((i: Row) => <li key={i.id}><div><span><b>{i.qty}</b> {i.product_name}, {i.variant_name}</span>{i.note && <span className="note">Dặn: {i.note}</span>}</div><span className="num">{vnd(i.price * i.qty)}</span></li>)}</ul><footer><span>{o.pay === 'cod' ? 'Thu khi giao' : 'Chuyển khoản'} <b className="num">{vnd(o.total)}</b></span><span className="row">{(NEXT[o.status] ?? []).map(([to, n]) => { const go = () => act(async () => { await api('/shop/orders/' + o.id, { status: to }); refreshAll() }); return to === 'cancelled' ? <Sure key={to} className="btn quiet" disabled={busy} onSure={go}>{n}</Sure> : <button key={to} className="btn" disabled={busy} onClick={go}>{n}</button> })}</span></footer></li>)}</ul> : <Empty title={f ? 'Không có đơn ở mục này' : 'Chưa có đơn nào'}>{!f && <p>Gửi đường dẫn shop cho khách quen để có đơn đầu tiên.</p>}</Empty> }}</Load></>
}

function Goods() {
  const q = useData('/shop/products')
  return <><Head t="Sản phẩm"><Link className="btn" to="moi">Thêm sản phẩm</Link></Head><Load q={q}>{(l) => l.length ? <ul className="goods">{l.map((p: Row) => <li key={p.id}><Link to={String(p.id)}><span className="thumb"><Pic p={p} /></span><span><b>{p.name}</b><span className="muted">{p.category}{!p.active && '. Đang ẩn'}{p.review === 'wait' && '. Chờ duyệt'}{p.review === 'no' && <span className="error">. Bị gỡ, sửa lại rồi lưu để duyệt lại</span>}</span></span><span className="num">{vnd(p.price)}</span><span className={`num ${p.stock <= 5 ? 'error' : ''}`}>Còn {p.stock}</span><Stars n={p.rating} count={p.rating_count} /></Link></li>)}</ul> : <Empty title="Kệ hàng còn trống"><Link className="btn" to="moi">Thêm sản phẩm đầu tiên</Link></Empty>}</Load></>
}
function EditGood() {
  const { id } = useParams(), isNew = id === 'moi', q = useData(isNew ? null : '/shop/products'), p = q.data?.find((x: Row) => String(x.id) === id)
  if (isNew) return <GoodForm p={{ name: '', category: '', description: '', image: '', active: 1, variants: [{ name: '', price: '', stock: '' }] }} />
  return <Load q={q}>{() => p ? <GoodForm key={p.id} p={p} /> : <Empty title="Không tìm thấy sản phẩm" />}</Load>
}
function GoodForm({ p }: { p: Row }) {
  const [v, setV] = useState<Row>(p), [sure, setSure] = useState(!!p.id), { busy, error, act } = useAct(), nav = useNavigate(), { toast } = useApp()
  const set = (x: Row) => setV((o) => ({ ...o, ...x })), vs = v.variants as Row[], setVar = (i: number, x: Row) => set({ variants: vs.map((o, k) => (k === i ? { ...o, ...x } : o)) })
  return <><Head t={p.id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'} /><form className="good-form" onSubmit={(e) => { e.preventDefault(); act(async () => { await api('/shop/products' + (p.id ? '/' + p.id : ''), { ...v, active: !!v.active }, p.id ? 'PUT' : 'POST'); toast(p.review === 'ok' ? 'Đã lưu sản phẩm' : 'Đã lưu. Sàn xem qua rồi hàng sẽ hiện'); nav('/ban-hang/hang') }) }}>
    <label className="upload">{v.image ? <Pic p={v} /> : <span><ImagePlus />Thêm ảnh</span>}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { const f = e.target.files?.[0]; if (f) act(async () => set({ image: await uploadImage(f) })) }} /><span className="sr">Chọn ảnh sản phẩm</span></label>
    <div><Field label="Tên sản phẩm"><input required maxLength={80} value={v.name} onChange={(e) => set({ name: e.target.value })} /></Field><Field label="Nhóm hàng" hint="Khách thấy hàng xếp theo nhóm này"><input required maxLength={40} value={v.category} onChange={(e) => set({ category: e.target.value })} placeholder="Chè, Áo, Gia vị" /></Field><Field label="Mô tả"><textarea rows={4} maxLength={1500} value={v.description} onChange={(e) => set({ description: e.target.value })} /></Field>
      <fieldset className="variant-edit"><legend>Phân loại, giá và tồn kho</legend>{vs.map((x, i) => <div key={i}><Field label="Tên"><input maxLength={40} value={x.name} onChange={(e) => setVar(i, { name: e.target.value })} placeholder={vs.length > 1 ? 'Size M, đỏ' : 'Mặc định'} /></Field><Field label="Giá (đồng)"><input required type="number" min={1000} value={x.price} onChange={(e) => setVar(i, { price: e.target.value })} /></Field><Field label="Tồn kho"><input required type="number" min={0} value={x.stock} onChange={(e) => setVar(i, { stock: e.target.value })} /></Field><button type="button" className="icon" aria-label={`Bỏ phân loại ${x.name || i + 1}`} disabled={vs.length === 1} onClick={() => set({ variants: vs.filter((_, k) => k !== i) })}><Trash2 size={18} /></button></div>)}<button type="button" className="btn quiet" onClick={() => set({ variants: [...vs, { name: '', price: vs.at(-1)?.price ?? '', stock: '' }] })}>Thêm phân loại</button></fieldset>
      <label className="check"><input type="checkbox" required checked={sure} onChange={(e) => setSure(e.target.checked)} />Hàng có nguồn gốc rõ ràng, tôi được phép bán và dùng ảnh này</label>{p.id && <label className="check"><input type="checkbox" checked={!!v.active} onChange={(e) => set({ active: e.target.checked })} />Đang bày bán</label>}<Err>{error}</Err><button className="btn" disabled={busy}>Lưu sản phẩm</button></div></form></>
}

function ShopVouchers() {
  const q = useData('/shop/vouchers'), [v, setV] = useState<Row>({ code: '', kind: 'percent', value: 10, max_discount: 0, min_spend: 0, quantity: 50, days: 7, live_only: false }), { busy, error, act } = useAct(), { toast } = useApp()
  const set = (x: Row) => setV({ ...v, ...x }), num = (k: string, l: string, hint?: string) => <Field label={l} hint={hint}><input type="number" min={0} required value={v[k]} onChange={(e) => set({ [k]: e.target.value })} /></Field>
  return <><Head t="Voucher" /><form className="voucher-form" onSubmit={(e) => { e.preventDefault(); act(async () => { await api('/shop/vouchers', v); toast(`Đã tạo voucher ${v.code.toUpperCase()}`); set({ code: '' }); refreshAll() }) }}><h2>Tạo voucher</h2><div className="grid"><Field label="Mã" hint="4 đến 16 chữ không dấu hoặc số"><input required maxLength={16} value={v.code} onChange={(e) => set({ code: e.target.value.toUpperCase() })} /></Field><Field label="Kiểu giảm"><select value={v.kind} onChange={(e) => set({ kind: e.target.value, value: e.target.value === 'percent' ? 10 : 20000 })}><option value="percent">Theo phần trăm</option><option value="amount">Số tiền cố định</option><option value="ship">Miễn phí giao</option></select></Field>{v.kind !== 'ship' && num('value', v.kind === 'percent' ? 'Giảm (%)' : 'Giảm (đồng)', 'Tối đa nửa tiền hàng')}{v.kind === 'percent' && num('max_discount', 'Tối đa (đồng)', 'Để 0 nếu không giới hạn')}{num('min_spend', 'Đơn từ (đồng)')}{num('quantity', 'Số lượt')}{num('days', 'Chạy mấy ngày')}</div><label className="check"><input type="checkbox" checked={v.live_only} onChange={(e) => set({ live_only: e.target.checked })} />Chỉ dùng được khi đang live</label><Err>{error}</Err><button className="btn" disabled={busy}>Tạo voucher</button></form>
    <Load q={q}>{(l) => l.length ? <div className="scroll"><table><thead><tr><th>Mã</th><th>Ưu đãi</th><th>Đơn từ</th><th>Còn</th><th>Hết hạn</th><th><span className="sr">Thao tác</span></th></tr></thead><tbody>{l.map((x: Row) => <tr key={x.id} className={x.active ? '' : 'off'}><td><b>{x.code}</b></td><td>{x.text}{!!x.live_only && ' (live)'}</td><td className="num">{vnd(x.min_spend)}</td><td className="num">{x.left}/{x.quantity}</td><td>{date(x.ends_at)}</td><td>{x.active ? <button className="link" data-page-agent-not-interactive onClick={() => act(async () => { await api(`/shop/vouchers/${x.id}/stop`, {}); refreshAll() })}>Ngừng</button> : 'Đã ngừng'}</td></tr>)}</tbody></table></div> : <p className="muted">Shop chưa có voucher nào.</p>}</Load></>
}

function ShopReviews() {
  const q = useData('/shop/reviews'), { ask } = useApp()
  return <><Head t="Đánh giá"><button className="btn quiet" onClick={() => ask('Trả lời các đánh giá chưa phản hồi', 'care')}>Nhờ trợ lý soạn trả lời</button></Head><Load q={q}>{(l) => l.length ? <ul className="review-list">{l.map((r: Row) => <li key={r.id}><p className="meta"><b>{r.name}</b><StarRow n={r.stars} /><span className="muted">{r.product_name}, {date(r.created_at)}</span></p>{r.body && <p>{r.body}</p>}{r.reply ? <p className="reply"><b>Shop trả lời:</b> {r.reply}</p> : <Reply id={r.id} />}</li>)}</ul> : <Empty title="Chưa có đánh giá"><p>Khách nhận hàng xong sẽ chấm sao cho từng món.</p></Empty>}</Load></>
}
function Reply({ id }: { id: number }) {
  const [t, setT] = useState(''), { busy, error, act } = useAct()
  return <form className="reply-form" onSubmit={(e) => { e.preventDefault(); act(async () => { await api('/shop/reviews/' + id, { reply: t }); refreshAll() }) }}><input aria-label="Trả lời đánh giá" maxLength={500} required value={t} onChange={(e) => setT(e.target.value)} placeholder="Viết trả lời" /><button className="btn quiet" disabled={busy}>Trả lời</button><Err>{error}</Err></form>
}

function ShopLives() {
  const q = useData('/shop/lives'), [title, setTitle] = useState(''), [at, setAt] = useState(''), [warning, setWarning] = useState(''), { busy, error, act } = useAct(), nav = useNavigate(), { ask } = useApp()
  return <><Head t="Livestream"><button className="btn quiet" onClick={() => ask('Soạn kịch bản live 30 phút', 'host')}>Nhờ trợ lý soạn kịch bản</button></Head>
    <form className="live-form" onSubmit={(e) => { e.preventDefault(); act(async () => { const r = await api('/shop/lives', { title, warning, starts_at: at ? new Date(at).getTime() : Date.now() }); if (at) { setTitle(''); setAt(''); refreshAll() } else nav('/live/' + r.id) }) }}><Field label="Tên phiên live"><input required maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Hàng mới về, chốt giá trong live" /></Field><Field label="Cảnh báo an toàn" hint="Hàng dễ vỡ, dễ cháy, gây dị ứng thì ghi ở đây"><input maxLength={200} value={warning} onChange={(e) => setWarning(e.target.value)} placeholder="Để trống nếu không cần" /></Field><Field label="Hẹn giờ" hint="Để trống nếu live ngay"><input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} /></Field><p className="muted">Bấm vào phòng live là bạn đồng ý <Link to="/quy-che/livestream">quy chế livestream</Link>.</p><Err>{error}</Err><button className="btn" disabled={busy}>{at ? 'Lên lịch' : 'Vào phòng live'}</button></form>
    <Load q={q}>{(l) => l.length ? <div className="scroll"><table><thead><tr><th>Phiên</th><th>Giờ</th><th>Người xem cao nhất</th><th>Đơn chốt</th><th><span className="sr">Mở</span></th></tr></thead><tbody>{l.map((x: Row) => <tr key={x.id}><td>{x.title}</td><td>{when(x.starts_at)}</td><td className="num">{x.peak}</td><td className="num">{x.orders}</td><td>{x.status === 'ended' ? 'Đã tắt' : <Link to={`/live/${x.id}`}>{x.status === 'live' ? 'Đang phát, mở lại' : 'Vào phòng live'}</Link>}</td></tr>)}</tbody></table></div> : <p className="muted">Chưa có phiên nào.</p>}</Load></>
}

function Settings() {
  const { me, reload, toast } = useApp(), [v, setV] = useState<Row>({ ...me.shop }), { busy, error, act } = useAct()
  return <><Head t="Cài đặt shop" /><div className="settings"><form onSubmit={(e) => { e.preventDefault(); act(async () => { const l = await saveLogo(v); setV(l); await api('/shop', l, 'PUT'); await reload(); toast('Đã lưu cài đặt shop') }) }}><ShopFields canUpload v={v} set={(p) => setV((o) => ({ ...o, ...p }))} /><label className="check"><input type="checkbox" checked={!!v.is_open} onChange={(e) => setV({ ...v, is_open: e.target.checked ? 1 : 0 })} />Đang mở cửa nhận đơn</label><Err>{error}</Err><p className="row"><button className="btn" disabled={busy}>Lưu</button><button type="button" className="btn quiet" onClick={() => act(() => saveFile('/shop/data', 'treyorder-shop.json'))}>Tải dữ liệu shop</button></p></form><div className="stage"><ShopFront plain s={v} /></div></div></>
}
