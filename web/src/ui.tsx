import { useEffect, useId, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { Package, Plus, Star } from 'lucide-react'
import { LogoField, logoSrc } from './logo.tsx'
import { api, brand, coverOf, img, KINDS, useApp, vnd, type Row } from './lib.ts'
import { shrinkPhoto } from './pic.ts'

export const Pic = ({ p }: { p: Row }) => (p.image ? <img src={img(p.image)} alt="" /> : <span className="no-pic"><Package aria-hidden="true" /></span>)

export function Stars({ n, count }: { n: number | null; count?: number }) {
  if (n == null) return <span className="muted">Chưa có đánh giá</span>
  return <span className="stars"><Star size={15} aria-hidden="true" /><span><span className="sr">Điểm </span>{n.toLocaleString('vi-VN', { minimumFractionDigits: count == null ? 0 : 1, maximumFractionDigits: 1 })}<span className="sr"> trên 5 sao</span></span>{count != null && <span className="muted">({count})</span>}</span>
}
export function StarRow({ n }: { n: number }) {
  return <span className="star-row" role="img" aria-label={`${n} trên 5 sao`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={16} className={i <= n ? 'on' : ''} />)}</span>
}
export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const id = useId()
  return <fieldset className="star-input"><legend>Bạn chấm mấy sao?</legend>{[1, 2, 3, 4, 5].map((i) => <label key={i}><input type="radio" name={id} checked={value === i} onChange={() => onChange(i)} /><Star size={28} className={i <= value ? 'on' : ''} aria-hidden="true" /><span className="sr">{i} sao</span></label>)}</fieldset>
}

/** Dấu hiệu của sàn: túi mua hàng có nút phát video */
export const Logo = () => <span className="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><path className="brand-bag" d="M6.2 10.5h19.6a1.6 1.6 0 0 1 1.6 1.45l1.35 14.2A3.5 3.5 0 0 1 25.27 30H6.73a3.5 3.5 0 0 1-3.48-3.85l1.35-14.2a1.6 1.6 0 0 1 1.6-1.45Z" /><path className="brand-handle" d="M10.8 10.5V8a5.2 5.2 0 0 1 10.4 0v2.5" /><path className="brand-play" d="M13.2 15.9a.9.9 0 0 1 1.36-.78l6.5 3.86a.9.9 0 0 1 0 1.55l-6.5 3.86a.9.9 0 0 1-1.36-.78Z" /></svg><span>treyorder</span></span>

/** Ảnh đại diện của shop: logo thật nếu có, chưa có thì hai chữ cái đầu trên màu shop chọn */
export const Mark = ({ s }: { s: Row }) => <span className={s.logo ? 'mark has-logo' : 'mark'} style={s.logo ? undefined : { background: s.sign_bg, color: s.sign_fg }} aria-hidden="true">{s.logo ? <img src={logoSrc(s.logo)} alt="" /> : String(s.name || 'Tên shop').trim().split(/\s+/).slice(-2).map((x) => x[0]).join('').toUpperCase()}</span>
export const Sign = ({ s }: { s: Row }) => <span className="sign"><Mark s={s} /><span>{s.name || 'Tên shop'}</span></span>

/** Thẻ shop: ảnh, ảnh đại diện và tên */
export function ShopFront({ s, plain }: { s: Row; plain?: boolean }) {
  const front = <><span className="front-pic"><img src={coverOf(s)} alt="" loading="lazy" />{s.live_id ? <span className="live-tag">Đang live</span> : s.is_open === 0 && <span className="live-tag idle">Đóng cửa</span>}</span><Sign s={s} /></>
  if (plain) return <div className="front">{front}</div>
  return <Link className="front" to={s.live_id ? `/live/${s.live_id}` : `/s/${s.slug}`} aria-label={s.live_id ? `${s.name}, đang live` : s.name}>{front}</Link>
}

/** Bấm + là vào giỏ ngay. Món có nhiều phân loại thì mở trang món để chọn */
export function QuickAdd({ p }: { p: Row }) {
  const { reload, toast, store } = useApp(), nav = useNavigate(), [busy, setBusy] = useState(false)
  const add = async () => {
    setBusy(true)
    try {
      const { product } = await api('/products/' + p.id)
      if (product.variants.length !== 1) return nav(`${store?.base ?? ''}/p/${p.id}`)
      await api('/cart', { variant_id: product.variants[0].id, qty: 1, note: '' }); await reload(); toast(`Đã bỏ ${p.name} vào giỏ`)
    } catch (e) { toast((e as Error).message) } finally { setBusy(false) }
  }
  return <button className="quick" disabled={busy} aria-label={`Bỏ ${p.name} vào giỏ`} onClick={add}><Plus size={20} aria-hidden="true" /></button>
}
export function ProductCard({ p }: { p: Row }) {
  const { store } = useApp()
  return <div className={`the-mon k-${p.shop_kind}`}><Link className="product" to={`${store?.base ?? ''}/p/${p.id}`}>
    <span className="pic"><Pic p={p} />{p.stock === 0 && <span className="sold-out">Hết hàng</span>}</span>
    <span className="name">{p.name}</span>
    <span className="price">{p.price_max > p.price ? 'Từ ' : ''}{vnd(p.price)}</span>
    <span className="meta"><Stars n={p.rating} count={p.rating_count} />{p.sold > 0 && <span className="muted">Đã bán {p.sold}</span>}</span>
    <span className="muted shop">{p.shop_name}</span>
  </Link>{p.stock !== 0 && !!p.shop_open && <QuickAdd p={p} />}</div>
}

export function Ticket({ v }: { v: Row }) {
  const { toast } = useApp()
  const copy = async () => {
    try { await navigator.clipboard.writeText(v.code); toast(`Đã chép mã ${v.code}`) } catch { toast(`Mã của bạn: ${v.code}`) }
  }
  return <div className={`ticket ${v.shop_id ? '' : 'wide-use'}`}>
    <div><strong>{v.kind === 'ship' ? 'Freeship' : v.kind === 'percent' ? `Giảm ${v.value}%` : `Giảm ${v.value / 1000}k`}</strong><span>{v.min_spend ? `Đơn từ ${vnd(v.min_spend)}` : 'Mọi đơn'}{v.max_discount ? `, tối đa ${vnd(v.max_discount)}` : ''}</span>
      <span>{v.live_only ? 'Chỉ dùng khi shop đang live' : v.shop_name ?? 'Dùng cho mọi shop'}</span></div>
    <button onClick={copy}><b>{v.code}</b><span>Chép mã</span></button>
  </div>
}

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
}
export const Err = ({ children }: { children?: ReactNode }) => (children ? <p className="error" role="alert">{children}</p> : null)
export const Empty = ({ title, children }: { title: string; children?: ReactNode }) => <div className="empty"><h2>{title}</h2>{children}</div>
export function Load({ q, children }: { q: { data?: any; error?: string; reload: () => void }; children: (d: any) => ReactNode }) {
  if (q.error) return <div className="empty" role="alert"><h2>{q.error}</h2><button className="btn" onClick={q.reload}>Tải lại</button></div>
  if (q.data === undefined) return <div className="loading" role="status">Đang tải…</div>
  return <>{children(q.data)}</>
}
export function useTitle(t: string) { useEffect(() => { document.title = brand.name !== 'Treyorder' ? (t && t !== brand.name ? `${t} | ${brand.name}` : brand.name) : t ? `${t} | Treyorder` : 'Treyorder: cửa hàng online riêng cho shop nhỏ' }, [t]) }

/** Chạy một việc gửi lên máy chủ, khoá nút khi đang chạy, giữ lại lỗi để hiện */
export function useAct() {
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const act = async (fn: () => Promise<unknown>) => { setBusy(true); setError(''); try { await fn() } catch (e) { setError(e instanceof Error ? e.message : 'Có lỗi xảy ra') } finally { setBusy(false) } }
  return { busy, error, act, setError }
}

export const PALETTES = [['#2637f5', '#ffffff'], ['#14151c', '#ffffff'], ['#d9381e', '#ffffff'], ['#0b7a5b', '#ffffff'], ['#8a2be2', '#ffffff'], ['#c2186a', '#ffffff'], ['#ffd021', '#14151c'], ['#0f6f8f', '#ffffff']]
export function SignFields({ v, set }: { v: Row; set: (p: Row) => void }) {
  const id = useId()
  return <>
    <Field label="Tên shop"><input value={v.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} placeholder="Ví dụ: Chè Bà Tám" required /></Field>
    <fieldset className="swatches"><legend>Màu đại diện, dùng khi chưa có logo</legend>{PALETTES.map(([bg, fg], i) => <label key={bg}><input type="radio" name={id + 'c'} checked={v.sign_bg === bg} onChange={() => set({ sign_bg: bg, sign_fg: fg })} /><span style={{ background: bg, color: fg }} aria-hidden="true">Aa</span><span className="sr">Màu {i + 1}</span></label>)}</fieldset>
    <Field label="Ngành hàng"><select value={v.kind} onChange={(e) => set({ kind: e.target.value })}>{Object.entries(KINDS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></Field>
    <LogoField v={v} set={set} />
  </>
}
/** Việc khó quay lại thì phải bấm hai lần, lần hai trong vòng 4 giây */
export function Sure({ children, onSure, ...rest }: { children: string; onSure: () => void } & Omit<React.ComponentProps<'button'>, 'onClick' | 'children'>) {
  const [armed, arm] = useState(false)
  useEffect(() => { if (!armed) return; const t = setTimeout(() => arm(false), 4000); return () => clearTimeout(t) }, [armed])
  return <button {...rest} type="button" data-page-agent-not-interactive onClick={() => { if (armed) onSure(); arm(!armed) }}>{armed ? `Bấm lần nữa để ${children.toLowerCase()}` : children}</button>
}
export const uploadImage = async (f: File) => (await api('/upload', f.type === 'image/png' && f.size < 5e5 ? f : await shrinkPhoto(f))).url as string
