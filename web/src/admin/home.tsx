import { useState } from 'react'
import { Link } from 'react-router'
import { Check, ChevronRight } from 'lucide-react'
import { num, useApp, useData, vnd, type Row } from '../lib.ts'
import { Load } from '../ui.tsx'
import { Head, SeeWeb } from './index.tsx'

const dm = (d: string) => d.slice(8) + '/' + d.slice(5, 7)
export function Bars({ data }: { data: Row[] }) {
  const [on, set] = useState(-1), top = Math.max(1, ...data.map((d) => d.revenue)), pick = data[on]
  return <figure className="bars"><figcaption>{pick ? <><b>{dm(pick.day)}</b> {vnd(pick.revenue)}, {pick.orders} đơn, {num(pick.visits)} lượt vào web</> : <>Doanh thu từng ngày. Chạm vào cột để xem số.</>}</figcaption>
    <div onMouseLeave={() => set(-1)}>{data.map((d, i) => <button key={d.day} aria-label={`${dm(d.day)}: ${vnd(d.revenue)}, ${d.orders} đơn`} className={i === on ? 'on' : ''} onMouseEnter={() => set(i)} onFocus={() => set(i)} onClick={() => set(i)}><i style={{ height: d.revenue ? `max(4px, ${(d.revenue / top) * 100}%)` : 1 }} /></button>)}</div>
    <p aria-hidden="true"><span>{dm(data[0].day)}</span><span>{dm(data.at(-1)!.day)}</span></p></figure>
}
const Diff = ({ now, was }: { now: number; was: number }) => (was ? <small>{now >= was ? 'Tăng' : 'Giảm'} {Math.abs(Math.round(((now - was) / was) * 100))}% so với kỳ trước</small> : null)
export function Home() {
  const { me } = useApp(), q = useData<Row>('/admin/home')
  return <><Head title={me.shop!.name}><SeeWeb>Xem web</SeeWeb></Head><Load q={q}>{(h) => {
    const steps: [string, string, string, string, string][] = [['product', 'Đăng sản phẩm đầu tiên', 'Ảnh, giá và số lượng là đủ để bắt đầu.', 'san-pham/moi', 'Thêm sản phẩm'], ['theme', 'Chọn giao diện', 'Lấy một mẫu gần với shop của bạn rồi đổi màu, chữ, ảnh bìa.', 'giao-dien', 'Sửa giao diện'], ['info', 'Điền số điện thoại và địa chỉ', 'Khách cần biết gọi ai khi có việc.', 'cai-dat', 'Điền thông tin'], ['ship', 'Đặt phí giao hàng', 'Đang tạm để 30.000đ cho cả nước. Sửa lại cho đúng với shop.', 'cai-dat?muc=giao', 'Đặt phí giao'], ['order', 'Đặt thử một đơn', 'Vào web như khách, mua một món, rồi quay lại đây xử lý. Xong thì huỷ để trả kho.', '', 'Mở web']]
    const left = steps.filter(([k]) => !h.setup[k]), now = left[0]?.[0], todo: [number, string, string][] = [[h.todo.new, 'đơn chờ gửi', 'don-hang?loc=cho-gui'], [h.todo.unpaid, 'đơn đã gửi, chưa thu tiền', 'don-hang?loc=chua-thu'], [h.todo.out, 'loại hàng đã hết', 'san-pham?loc=het']]
    return <>{left.length > 0 && <section className="card guide"><header><h2>Chuẩn bị mở bán</h2><p>Xong {steps.length - left.length} trên {steps.length} việc</p><progress max={steps.length} value={steps.length - left.length} aria-label="Tiến độ" /></header><ol>{steps.map(([k, t, d, to, b]) => <li key={k} className={h.setup[k] ? 'done' : k === now ? 'now' : ''}><i aria-hidden="true">{h.setup[k] && <Check size={14} />}</i><div><h3>{t}{h.setup[k] && <span className="sr"> (đã xong)</span>}</h3>{!h.setup[k] && k === now && <><p>{d}</p>{to ? <Link className="btn main" to={'/quan-tri/' + to}>{b}</Link> : <SeeWeb className="btn main">{b}</SeeWeb>}</>}</div>{!h.setup[k] && k !== now && to && <Link to={'/quan-tri/' + to}>{b}</Link>}</li>)}</ol></section>}
      {todo.some(([n]) => n > 0) && <section className="card list"><h2>Cần làm</h2>{todo.filter(([n]) => n).map(([n, t, to]) => <Link key={to} to={'/quan-tri/' + to}><span><b>{n}</b> {t}</span><ChevronRight size={18} aria-hidden="true" /></Link>)}</section>}
      <section className="card"><header className="split"><h2>Hôm nay</h2><Link to="/quan-tri/so-lieu">Xem số liệu</Link></header><dl className="kpi"><div><dt>Doanh thu</dt><dd>{vnd(h.today.revenue)}</dd></div><div><dt>Đơn hàng</dt><dd>{num(h.today.orders)}</dd></div><div><dt>Lượt vào web</dt><dd>{num(h.today.visits)}</dd></div></dl>{h.stats.orders > 0 && <Bars data={h.stats.daily} />}</section></>
  }}</Load></>
}
export function Stats() {
  const [days, setDays] = useState(30), q = useData<Row>('/admin/stats?days=' + days)
  return <><Head title="Số liệu"><span className="seg" role="group" aria-label="Khoảng thời gian">{[7, 30, 90].map((d) => <button key={d} aria-pressed={d === days} onClick={() => setDays(d)}>{d} ngày</button>)}</span></Head><Load q={q}>{(s) => <><section className="card"><dl className="kpi"><div><dt>Doanh thu</dt><dd>{vnd(s.revenue)}</dd><Diff now={s.revenue} was={s.before.revenue} /></div><div><dt>Đơn hàng</dt><dd>{num(s.orders)}</dd><Diff now={s.orders} was={s.before.orders} /></div><div><dt>Trung bình mỗi đơn</dt><dd>{vnd(s.orders ? Math.round(s.revenue / s.orders) : 0)}</dd></div><div><dt>Lượt vào web</dt><dd>{num(s.visits)}</dd>{s.visits >= 20 && <small>{((s.orders / s.visits) * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}% lượt có đặt đơn</small>}</div></dl><Bars data={s.daily} /></section>
    <section className="card"><h2>Bán chạy</h2>{s.top.length ? <table><thead><tr><th>Sản phẩm</th><th className="n">Đã bán</th><th className="n">Tiền hàng</th></tr></thead><tbody>{s.top.map((t: Row, i: number) => <tr key={i}><td>{t.title}</td><td className="n">{num(t.qty)}</td><td className="n">{vnd(t.revenue)}</td></tr>)}</tbody></table> : <p className="dim">Chưa có đơn nào trong {days} ngày qua.</p>}</section><p className="dim">Doanh thu gồm tiền hàng và phí giao, đã trừ giảm giá, không tính đơn huỷ. Lượt vào web đếm một lần cho mỗi lần khách mở trình duyệt.</p></>}</Load></>
}
