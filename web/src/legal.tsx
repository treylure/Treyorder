// Quy chế, chính sách, phản ánh, tài khoản. Nội dung bám Nghị định 248/2026 và Luật Bảo vệ dữ liệu cá nhân 2025, xem PHAP-LY.md
import { useState, type ReactNode } from 'react'
import { Link, NavLink, useNavigate, useParams, useSearchParams } from 'react-router'
import { Download, Flag } from 'lucide-react'
import { api, DEMO, refreshAll, useApp, useData, when, type Row } from './lib.ts'
import { Empty, Err, Field, Load, useAct, useTitle } from './ui.tsx'

const no = <em className="unset">Chủ sàn chưa khai</em>
const Mail = ({ o }: { o: Row }) => <>{o.phone && <>, điện thoại {o.phone}</>}{o.email && <>, email <a href={'mailto:' + o.email}>{o.email}</a></>}</>
const H = ({ children }: { children: ReactNode }) => <h2>{children}</h2>
const L = ({ children }: { children: ReactNode[] }) => <ul>{children.map((x, i) => <li key={i}>{x}</li>)}</ul>

type Page = { name: string; body: (o: Row) => ReactNode }
export const POLICIES: Record<string, Page> = {
  'chu-san': { name: 'Thông tin chủ sàn', body: (o) => <>
    <dl className="facts-list">{([['Tên', o.name], ['Địa chỉ', o.address], ['Người đại diện', o.head], ['Giấy đăng ký kinh doanh, mã số thuế', o.licence], ['Điện thoại', o.phone], ['Email', o.email], ['Đăng ký với Bộ Công Thương', o.register], ...(o.news ? [['Giấy phép tổng hợp tin tức', o.news]] : [])] as [string, string][]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || no}</dd></div>)}</dl>
    {DEMO && <p>Đây là bản xem thử. Shop, khách, đơn hàng ở đây là dữ liệu mẫu, không có giao dịch thật.</p>}</> },
  'quyen-nghia-vu': { name: 'Quyền và nghĩa vụ', body: () => <>
    <H>Treyorder</H><L>{['Cung cấp quầy online, giỏ hàng, bản đồ, livestream và trợ lý AI cho người bán và người mua. Treyorder không phải bên bán hàng trong các shop.', 'Xem lại hàng mới trước khi cho hiện, gỡ hàng cấm, hàng giả, hàng vi phạm nhãn hiệu khi phát hiện hoặc khi có phản ánh đúng.', 'Có yêu cầu của cơ quan nhà nước thì gỡ nội dung hoặc khoá tài khoản trong 24 giờ.', 'Muốn khoá hay hạn chế shop vì lý do khác thì báo cho shop trước ít nhất 5 ngày, kèm lý do.', 'Giữ thông tin hàng hoá ít nhất 1 năm, thông tin đơn hàng ít nhất 3 năm.']}</L>
    <H>Người bán</H><L>{['Khai đúng tên, địa chỉ theo giấy đăng ký kinh doanh. Thông tin này hiện công khai ở quầy.', 'Chỉ bán hàng có nguồn gốc rõ ràng. Hàng phải có giấy phép thì gửi giấy cho Treyorder trước khi bán.', 'Ghi đúng giá, chất lượng, xuất xứ và thông tin bắt buộc trên nhãn hàng.', 'Tự nộp thuế theo quy định. Giữ kín thông tin người mua, chỉ dùng để giao đơn.', 'Chỉ dùng logo, ảnh của mình hoặc đã được phép dùng.', 'Được tải về dữ liệu hàng hoá, đơn hàng của mình bất cứ lúc nào ở mục Biển hiệu, cài đặt.']}</L>
    <H>Người mua</H><L>{['Được xem đủ thông tin người bán, hàng, giá, phí giao và cách trả tiền trước khi đặt.', 'Được đánh giá món đã nhận. Đánh giá chỉ bị gỡ khi vi phạm pháp luật hoặc xúc phạm người khác.', 'Khai đúng tên, số điện thoại, địa chỉ nhận hàng và nhận đơn đã đặt.', 'Người dưới 15 tuổi cần cha mẹ hoặc người giám hộ đồng ý khi mở tài khoản và đặt hàng.']}</L>
    <H>Khi nào tài khoản bị khoá</H><p>Bán hàng cấm, hàng giả; lừa đảo; mạo danh quán hoặc nhãn hiệu của người khác; tự tạo đánh giá; tái phạm sau khi đã bị nhắc.</p></> },
  'bao-mat': { name: 'Chính sách bảo mật', body: (o) => <>
    <H>Treyorder giữ dữ liệu gì, để làm gì</H>
    <div className="scroll"><table><thead><tr><th>Dữ liệu</th><th>Dùng để</th><th>Giữ bao lâu</th></tr></thead><tbody>
      {[['Tên, số điện thoại, mật khẩu đã mã hoá', 'Đăng nhập, liên hệ về đơn', 'Tới khi bạn xoá tài khoản'], ['Địa chỉ nhận hàng', 'Shop giao đơn, điền sẵn lần sau', 'Tới khi bạn sửa hoặc xoá tài khoản'], ['Đơn hàng', 'Giao hàng, đổi trả, giải quyết tranh chấp', '3 năm. Xoá tài khoản thì đơn không còn tên, số điện thoại, địa chỉ'], ['Đánh giá, ảnh bạn gửi', 'Hiện cho người khác xem, tên chỉ hiện chữ cuối', 'Tới khi bạn xoá tài khoản'], ['Tên, địa chỉ đăng ký, mã số thuế của người bán', 'Công khai ở quầy theo Luật Thương mại điện tử', 'Tới khi đóng shop'], ['Phản ánh, khiếu nại', 'Xử lý và trả lời bạn', 'Tới khi bạn xoá tài khoản']].map((r) => <tr key={r[0]}>{r.map((c) => <td key={c}>{c}</td>)}</tr>)}</tbody></table></div>
    <H>Ai xem được</H><L>{['Shop bạn đặt hàng thấy tên, số điện thoại, địa chỉ của đơn đó.', 'Quản trị sàn xem khi xử lý phản ánh.', 'Cơ quan nhà nước khi có yêu cầu đúng luật.', 'Treyorder không bán dữ liệu, không gắn mã theo dõi hay quảng cáo của bên khác.']}</L>
    <H>Vị trí</H><p>Khi bạn bấm nút tìm quanh chỗ đang đứng, trình duyệt sẽ hỏi trước. Vị trí được dùng ngay trên máy bạn để tìm quán và đường đi, không gửi về máy chủ. Mở Google Maps từ trang này thì Google nhận điểm đi và điểm đến.</p>
    <H>Trợ lý AI</H><p>{o.llm ? <>Tin nhắn cho trợ lý, thông tin giỏ hàng và shop cần để trả lời được gửi tới nhà cung cấp mô hình {o.llm}, máy chủ của họ có thể ở nước ngoài. Đừng nhắn mật khẩu hay số thẻ cho trợ lý.</> : 'Trợ lý đang chạy bằng câu lệnh có sẵn. Tin nhắn không gửi cho bên nào khác.'}</p>
    <H>Cookie</H><p>Một cookie giữ đăng nhập và giỏ hàng, hết hạn sau 30 ngày. Không có cookie theo dõi. Chặn cookie này thì không đăng nhập được.</p>
    <H>Video từ nền tảng khác</H><p>Video TikTok, YouTube, Facebook, Instagram chạy bằng trình phát của họ và chỉ nạp sau khi bạn bấm phát. Từ lúc đó họ nhận địa chỉ mạng của bạn và có thể đặt cookie theo chính sách của họ. Trình duyệt nhớ lựa chọn này; xoá dữ liệu trang để đặt lại.</p>
    <H>Bảo vệ dữ liệu</H><p>Mật khẩu lưu ở dạng băm có muối. Cookie đăng nhập mã trên trang không đọc được. Lộ dữ liệu có thể gây hại cho bạn thì Treyorder báo cơ quan chuyên trách trong 72 giờ và báo cho bạn.</p>
    <H>Quyền của bạn</H><p>Xem, sửa, tải về, xoá dữ liệu ngay ở trang <Link to="/tai-khoan">Tài khoản</Link>. Muốn rút lại đồng ý, hạn chế hoặc phản đối việc dùng dữ liệu, <Link to="/phan-anh?loai=data">gửi yêu cầu tại đây</Link>. Treyorder trả lời trong 72 giờ. Bạn cũng có quyền khiếu nại tới Bộ Công an.</p></> },
  'khieu-nai': { name: 'Phản ánh, khiếu nại', body: (o) => <>
    <p><Link className="btn" to="/phan-anh">Gửi phản ánh</Link></p>
    <H>Gửi ở đâu</H><p>Gửi trên trang này là nhanh nhất, không cần tài khoản{(o.phone || o.email) && <>. Hoặc liên hệ chủ sàn<Mail o={o} /></>}.</p>
    <H>Các bước</H><ol><li>Bạn gửi nội dung và nhận ngay một mã theo dõi.</li><li>Quản trị sàn xem, hỏi lại bên bị phản ánh nếu cần.</li><li>Treyorder trả lời kèm cách xử lý. Bạn xem bằng mã theo dõi hoặc trong tài khoản.</li><li>Không đồng ý với kết quả, bạn gửi lại kèm mã cũ, hoặc nhờ cơ quan bảo vệ người tiêu dùng, trọng tài, toà án.</li></ol>
    <H>Thời hạn</H><div className="scroll"><table><thead><tr><th>Việc</th><th>Trả lời lần đầu</th><th>Giải quyết xong</th></tr></thead><tbody>{[['Hàng cấm, hàng giả, vi phạm nhãn hiệu', '24 giờ', '3 ngày'], ['Đổi trả, hoàn tiền', '24 giờ', '7 ngày'], ['Dữ liệu cá nhân', '24 giờ', '72 giờ'], ['Việc khác', '2 ngày', '7 ngày']].map((r) => <tr key={r[0]}>{r.map((c) => <td key={c}>{c}</td>)}</tr>)}</tbody></table></div>
    <H>Người xử lý</H><p>Mọi phản ánh do người thật xem và quyết định, không giao cho máy.</p></> },
  'gia-thanh-toan': { name: 'Giá và thanh toán', body: () => <>
    <H>Giá</H><p>Giá trên quầy do shop đặt, phải là giá đã gồm thuế. Phí giao tính riêng và hiện trong giỏ hàng trước khi đặt. Không có khoản nào khác.</p>
    <H>Voucher</H><p>Mỗi mã dùng một lần cho mỗi người. Mức giảm không quá 50% tiền hàng. Đơn tối thiểu, số lượt và hạn dùng ghi ngay trên voucher.</p>
    <H>Thanh toán</H><p>Trả tiền khi nhận hàng, hoặc chuyển khoản thẳng cho shop. Treyorder không giữ tiền của bạn. Shop chỉ được nhận tiền qua tài khoản của chính mình; ai xưng là Treyorder để xin mã OTP hay mật khẩu đều là lừa đảo.</p>
    <H>Phí cho người bán</H><p>Mở quầy, nhận đơn, livestream hiện không mất phí. Nếu có thay đổi, Treyorder báo trên trang này trước ít nhất 20 ngày.</p>
    <H>Giới hạn</H><p>Shop nhận đơn khi đang mở cửa. Mỗi món mua tối đa bằng số còn trong kho. Nơi giao tới được do shop quyết định và báo khi nhận đơn.</p></> },
  'giao-hang': { name: 'Giao hàng, đổi trả', body: () => <>
    <H>Giao hàng</H><p>Shop tự giao hoặc nhờ bên vận chuyển. Thời gian giao và phí ghi ở quầy, trong giỏ và trong đơn. Shop chưa nhận đơn thì bạn huỷ được miễn phí. Trễ hơn thời gian đã hẹn, bạn có quyền không nhận.</p>
    <H>Được đổi trả, hoàn tiền khi</H><L>{['Giao sai món, sai loại, thiếu số lượng.', 'Hàng hỏng, vỡ, hết hạn, hoặc không đúng mô tả, hình ảnh.', 'Hàng giả, hàng cấm.']}</L>
    <H>Thời hạn</H><p>Đồ ăn, đồ tươi: báo trong 24 giờ từ lúc nhận. Hàng khác: báo trong 7 ngày từ lúc nhận.</p>
    <H>Cách làm</H><ol><li>Vào Đơn của tôi, bấm "Khiếu nại, đổi trả" ở đơn đó, tả lỗi.</li><li>Shop hoặc Treyorder liên hệ lại trong 24 giờ.</li><li>Shop đổi hàng mới, hoặc hoàn tiền mặt hay chuyển khoản trong 7 ngày.</li></ol>
    <H>Ai trả phí</H><p>Lỗi của shop thì shop trả phí gửi lại và hoàn cả phí giao. Shop đồng ý đổi vì bạn đổi ý thì bạn trả phí gửi.</p></> },
  'hien-thi': { name: 'Thứ tự hiển thị', body: () => <>
    <p>Không ai trả tiền để được đứng trước. Thứ tự tính như sau:</p>
    <L>{['Trang chủ, hàng đang bán: món bán được nhiều đứng trước.', 'Trang chủ, shop trên phố: shop đang live, rồi shop đang mở cửa, rồi shop mở quầy trước.', 'Tìm hàng: từ khoá khớp tên món tính cao nhất, sau đó tới nhóm hàng, tên shop, mô tả. Bạn đổi được sang bán chạy, đánh giá cao, giá thấp ở ô Xếp theo.', 'Bản đồ: điểm sao có tính số người chấm, bằng nhau thì quán gần hơn đứng trước. Bạn đổi được sang gần trước.', 'Tin tức: tin được nhiều báo cùng đăng đứng trước, sau đó tới tin mới.', 'Trợ lý AI gợi ý hàng theo đúng cách tìm hàng ở trên.']}</L></> },
  livestream: { name: 'Quy chế livestream', body: () => <>
    <H>Ai được live</H><p>Chủ shop đã khai thông tin người bán. Theo luật, người live bán hàng phải xác thực danh tính điện tử (VNeID) trước khi phát từ ngày 1/1/2027. Mở live: vào Shop của tôi, mục Livestream, đặt tên phiên rồi bật camera.</p>
    <H>Người live phải</H><L>{['Nói đúng công dụng, xuất xứ, chất lượng, giá và khuyến mại.', 'Có đủ giấy tờ của hàng đang bán. Hàng phải duyệt quảng cáo như thực phẩm chức năng, mỹ phẩm, thuốc thì có giấy xác nhận trước khi live.', 'Hàng có thể gây hại cho người dùng thì ghi cảnh báo ở ô "Cảnh báo an toàn" khi tạo phiên. Dòng này hiện suốt buổi live.', 'Không dùng lời nói, hình ảnh, trang phục phản cảm.']}</L>
    <H>Phiên live bị tắt khi</H><p>Bán hàng cấm, hàng giả; quảng cáo sai; nội dung phản cảm; hoặc có yêu cầu của cơ quan nhà nước.</p>
    <H>Người xem phản ánh</H><p>Bấm "Phản ánh phiên live" ngay trong phòng live, lúc đang phát hoặc sau khi tắt. Treyorder trả lời theo <Link to="/quy-che/khieu-nai">quy trình khiếu nại</Link>.</p></> },
  'ban-quyen': { name: 'Logo, ảnh, bản quyền', body: () => <>
    <p>Logo và tên quán thuộc về chủ của chúng, hiện ở đây chỉ để bạn nhận ra quán. Có tên trên bản đồ không có nghĩa là quán hợp tác với Treyorder.</p>
    <p>Danh sách quán lấy từ nguồn dữ liệu mở. Bạn là chủ quán và muốn sửa hoặc gỡ, mở quán trên bản đồ rồi bấm "Báo sai, yêu cầu gỡ".</p>
    <p>Video của nền tảng khác thuộc về người đăng, Treyorder chỉ dẫn đường và phát bằng trình phát chính thức. Người đăng xoá hoặc tắt nhúng ở nền tảng gốc thì ở đây cũng không xem được nữa. Muốn gỡ khỏi Treyorder, bấm hình lá cờ cạnh video.</p>
    <p>Thấy ảnh, logo, bài viết của mình bị dùng khi chưa cho phép, <Link to="/phan-anh?loai=other&ly-do=nhan-hieu">báo tại đây</Link>. Nguồn ảnh và giấy phép ghi ở trang <Link to="/nguon-anh">Nguồn ảnh</Link>.</p></> },
}
export function Policy() {
  const { muc = 'chu-san' } = useParams(), p = POLICIES[muc], q = useData('/legal')
  useTitle(p?.name ?? 'Quy chế')
  return <main className="wrap page policy"><nav aria-label="Quy chế và chính sách">{Object.entries(POLICIES).map(([k, x]) => <NavLink key={k} to={'/quy-che/' + k} className={k === muc ? 'active' : ''}>{x.name}</NavLink>)}</nav>
    {p ? <article><h1>{p.name}</h1><Load q={q}>{(o) => <div className="policy-text">{p.body(o)}</div>}</Load></article> : <Empty title="Không có mục này"><Link className="btn" to="/quy-che/chu-san">Xem các mục khác</Link></Empty>}</main>
}

/** Ô đồng ý, luôn để trống sẵn */
export const Agree = ({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: ReactNode }) => <label className="check agree"><input type="checkbox" required checked={on} onChange={(e) => set(e.target.checked)} /><span>{children}</span></label>

/* ---------- phản ánh ---------- */
const KIND: Record<string, string> = { product: 'Sản phẩm', shop: 'Shop, logo', review: 'Đánh giá', place: 'Quán trên bản đồ', photo: 'Ảnh hoặc nhận xét ở quán', video: 'Video ngắn', live: 'Phiên livestream', order: 'Đơn hàng', data: 'Dữ liệu cá nhân của tôi', other: 'Việc khác' }
const REASON: Record<string, string> = { 'hang-cam': 'Hàng cấm, hàng giả', 'nhan-hieu': 'Dùng logo, ảnh, nhãn hiệu trái phép', 'sai-su-that': 'Thông tin sai', 'doi-tra': 'Đổi trả, hoàn tiền', 'du-lieu': 'Lộ hoặc dùng sai dữ liệu cá nhân', 'noi-dung': 'Nội dung phản cảm, xúc phạm', khac: 'Lý do khác' }
const FIRST: Record<string, string> = { order: 'doi-tra', data: 'du-lieu', place: 'sai-su-that', review: 'noi-dung', photo: 'noi-dung' }
export function ReportForm({ kind: k0, target = '', label = '', reason: r0, done }: { kind?: string; target?: string; label?: string; reason?: string; done?: () => void }) {
  const { me } = useApp(), { busy, error, act } = useAct(), [kind, setKind] = useState(KIND[k0 ?? ''] ? k0! : 'other'), [reason, setReason] = useState(REASON[r0 ?? ''] ? r0! : FIRST[k0 ?? ''] ?? 'hang-cam'), [body, setBody] = useState(''), [contact, setContact] = useState(''), [code, setCode] = useState('')
  if (code) return <div className="claim" role="status"><p><b>Đã nhận phản ánh.</b> Mã theo dõi: <b className="code">{code}</b></p><p>Giữ mã này để xem trả lời ở trang <Link to={'/phan-anh?ma=' + code}>Phản ánh</Link>.</p>{done && <button className="link" onClick={done}>Đóng</button>}</div>
  return <form className="report-form" onSubmit={(e) => { e.preventDefault(); act(async () => { setCode((await api('/reports', { kind, target, label, reason, body, contact })).code); refreshAll() }) }}>
    {target ? <p>Về: <b>{label || KIND[kind]}</b></p> : <Field label="Về việc gì"><select value={kind} onChange={(e) => setKind(e.target.value)}>{Object.entries(KIND).filter(([k]) => k !== 'order').map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></Field>}
    <Field label="Lý do"><select value={reason} onChange={(e) => setReason(e.target.value)}>{Object.entries(REASON).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></Field>
    <Field label="Nội dung"><textarea required rows={4} maxLength={1500} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Chuyện gì xảy ra, bạn muốn xử lý thế nào" /></Field>
    {!me.user && <Field label="Số điện thoại hoặc email" hint="Chỉ dùng để trả lời phản ánh này"><input required maxLength={120} value={contact} onChange={(e) => setContact(e.target.value)} /></Field>}
    <Err>{error}</Err><p className="row"><button className="btn" disabled={busy}>Gửi phản ánh</button>{done && <button type="button" className="link" onClick={done}>Thôi</button>}</p></form>
}
/** Nút phản ánh gắn cạnh nội dung, mở mẫu ngay tại chỗ */
export function Report({ kind, target, label, text = 'Phản ánh' }: { kind: string; target: string | number; label: string; text?: string }) {
  const [open, setOpen] = useState(false)
  return open ? <ReportForm kind={kind} target={String(target)} label={label} done={() => setOpen(false)} /> : <button type="button" className="link report" onClick={() => setOpen(true)}><Flag size={15} aria-hidden="true" /> {text}</button>
}
const One = ({ r }: { r: Row }) => <li><header><b>{r.label || KIND[r.kind]}</b><span className={`status s-${r.status === 'done' ? 'done' : 'new'}`}>{r.status === 'done' ? 'Đã trả lời' : 'Đang xử lý'}</span></header><p className="muted">Mã {r.code}, {REASON[r.reason]}, gửi {when(r.created_at)}</p>{r.body && <p>{r.body}</p>}{r.reply && <p className="reply"><b>Treyorder trả lời:</b> {r.reply}</p>}</li>
export function Reports() {
  useTitle('Phản ánh, khiếu nại')
  const { me } = useApp(), [sp, set] = useSearchParams(), ma = sp.get('ma') ?? '', [code, setCode] = useState(ma), mine = useData(me.user ? '/reports' : null), one = useData(ma ? '/reports/' + encodeURIComponent(ma) : null)
  return <main className="wrap page narrow"><h1>Phản ánh, khiếu nại</h1><p className="lead">Người thật đọc và trả lời, chậm nhất 2 ngày. <Link to="/quy-che/khieu-nai">Xem cách xử lý</Link></p>
    <ReportForm key={sp.get('loai') ?? ''} kind={sp.get('loai') ?? undefined} reason={sp.get('ly-do') ?? undefined} />
    <h2>Xem trả lời bằng mã</h2><form className="reply-form" onSubmit={(e) => { e.preventDefault(); set({ ma: code.trim() }) }}><input aria-label="Mã theo dõi" required maxLength={20} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Mã theo dõi" /><button className="btn quiet">Xem</button></form>
    {ma && <Load q={one}>{(r) => <ul className="orders"><One r={r} /></ul>}</Load>}
    {me.user && !!mine.data?.length && <><h2>Phản ánh của tôi</h2><ul className="orders">{mine.data.map((r: Row) => <One key={r.code} r={r} />)}</ul></>}</main>
}

/* ---------- tài khoản ---------- */
export async function saveFile(path: string, name: string) {
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify(await api(path), null, 2)], { type: 'application/json' }))
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1e4)
}
export function Account() {
  useTitle('Tài khoản')
  const { me, reload, toast } = useApp(), nav = useNavigate(), { busy, error, act } = useAct(), del = useAct(), [f, setF] = useState({ name: me.user?.name ?? '', address: me.user?.address ?? '' }), [password, setPassword] = useState(''), [open, setOpen] = useState(false)
  if (!me.user) return <main className="wrap page"><Empty title="Đăng nhập để xem tài khoản"><Link className="btn" to="/dang-nhap?ve=/tai-khoan">Đăng nhập</Link></Empty></main>
  return <main className="wrap page narrow account"><h1>Tài khoản</h1>
    <p className="row account-links"><Link className="btn quiet" to="/don">Đơn của tôi</Link><Link className="btn quiet" to="/ban-hang">{me.shop ? 'Shop của tôi' : 'Mở shop'}</Link><button className="btn quiet" onClick={async () => { await api('/logout', {}); await reload(); nav('/') }}>Đăng xuất</button></p>
    <form onSubmit={(e) => { e.preventDefault(); act(async () => { await api('/account', f, 'PUT'); await reload(); toast('Đã lưu') }) }}><Field label="Tên của bạn"><input required maxLength={60} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field><Field label="Địa chỉ nhận hàng"><textarea rows={2} maxLength={200} autoComplete="street-address" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field><p className="muted">Số điện thoại đăng nhập: {me.user.phone}</p><Err>{error}</Err><button className="btn" disabled={busy}>Lưu</button></form>
    <section><h2>Dữ liệu của tôi</h2><p>Gồm thông tin tài khoản, đơn hàng, đánh giá, phản ánh và shop nếu có.</p><p className="row"><button className="btn quiet" onClick={() => act(() => saveFile('/account/data', 'treyorder-du-lieu-cua-toi.json'))}><Download size={18} aria-hidden="true" /> Tải dữ liệu về máy</button><Link to="/quy-che/bao-mat">Chính sách bảo mật</Link></p></section>
    <section><h2>Xoá tài khoản</h2><p>Tên, số điện thoại, địa chỉ, nhận xét và ảnh bạn gửi bị xoá hẳn. Shop của bạn đóng lại. Đơn cũ còn được giữ 3 năm theo luật nhưng không còn thông tin nhận ra bạn.</p>
      {open ? <form onSubmit={(e) => { e.preventDefault(); del.act(async () => { await api('/account/delete', { password }); await reload(); toast('Đã xoá tài khoản'); nav('/') }) }}><Field label="Nhập mật khẩu để xoá"><input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field><Err>{del.error}</Err><p className="row"><button className="btn danger" data-page-agent-not-interactive disabled={del.busy}>Xoá hẳn tài khoản</button><button type="button" className="link" onClick={() => setOpen(false)}>Thôi</button></p></form> : <button className="btn quiet" onClick={() => setOpen(true)}>Xoá tài khoản</button>}</section></main>
}

/* ---------- quản trị ---------- */
export function AdminReports() {
  const q = useData('/admin/reports')
  return <Load q={q}>{(l) => l.length ? <ul className="orders">{l.map((r: Row) => <AdminReport key={r.id} r={r} />)}</ul> : <Empty title="Chưa có phản ánh nào" />}</Load>
}
const WHERE: Record<string, (t: string) => string> = { product: (t) => '/p/' + t, live: (t) => '/live/' + t }
const REMOVE: Record<string, string> = { product: 'Gỡ sản phẩm', shop: 'Gỡ logo và ảnh bìa', review: 'Gỡ lời nhận xét', place: 'Gỡ quán khỏi bản đồ', photo: 'Gỡ ảnh và nhận xét', video: 'Gỡ video', live: 'Tắt phiên live' }
function AdminReport({ r }: { r: Row }) {
  const [reply, setReply] = useState(''), [remove, setRemove] = useState(false), { busy, error, act } = useAct()
  return <li><header><b>{KIND[r.kind]}{r.label && ': ' + r.label}</b><span className={`status s-${r.status === 'done' ? 'done' : 'new'}`}>{r.status === 'done' ? 'Đã trả lời' : 'Chờ xử lý'}</span></header>
    <p className="muted">Mã {r.code}, {REASON[r.reason]}, {when(r.created_at)}. Liên hệ: {r.contact || 'đã xoá'}{r.kind === 'order' && `. Đơn #${r.target}`}{WHERE[r.kind] && r.target && <>. <Link to={WHERE[r.kind](r.target)}>Xem</Link></>}</p><p>{r.body}</p>
    {r.status === 'done' ? <p className="reply"><b>Đã trả lời:</b> {r.reply}</p> : <form className="report-form" onSubmit={(e) => { e.preventDefault(); act(async () => { await api('/admin/reports/' + r.id, { reply, remove }); refreshAll() }) }}><Field label="Trả lời người gửi"><textarea required rows={2} maxLength={1000} value={reply} onChange={(e) => setReply(e.target.value)} /></Field>{REMOVE[r.kind] && r.target && <label className="check"><input type="checkbox" checked={remove} onChange={(e) => setRemove(e.target.checked)} />{REMOVE[r.kind]}</label>}<Err>{error}</Err><button className="btn" data-page-agent-not-interactive disabled={busy}>Gửi trả lời</button></form>}</li>
}
