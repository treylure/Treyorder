import { useEffect, useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Star } from 'lucide-react'
import { Art } from './art.tsx'
import { api, FONTS, KINDS, useApp, vnd, type Row } from './lib.ts'

export const Pic = ({ p, bare }: { p: Row; bare?: boolean }) => (p.image ? <img className="art" src={p.image} alt="" loading="lazy" /> : <Art name={p.art} bare={bare} />)

export function Stars({ n, count }: { n: number | null; count?: number }) {
  if (n == null) return <span className="muted">Chưa có đánh giá</span>
  return <span className="stars"><Star size={15} aria-hidden="true" /><span><span className="sr">Điểm </span>{n.toLocaleString('vi-VN', { minimumFractionDigits: count == null ? 0 : 1 })}<span className="sr"> trên 5 sao</span></span>{count != null && <span className="muted">({count})</span>}</span>
}
export function StarRow({ n }: { n: number }) {
  return <span className="star-row" role="img" aria-label={`${n} trên 5 sao`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={16} className={i <= n ? 'on' : ''} />)}</span>
}
export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const id = useId()
  return <fieldset className="star-input"><legend>Bạn chấm mấy sao?</legend>{[1, 2, 3, 4, 5].map((i) => <label key={i}><input type="radio" name={id} checked={value === i} onChange={() => onChange(i)} /><Star size={28} className={i <= value ? 'on' : ''} aria-hidden="true" /><span className="sr">{i} sao</span></label>)}</fieldset>
}

export const Sign = ({ s }: { s: Row }) => <span className={`sign f-${s.sign_font}`} style={{ background: s.sign_bg, color: s.sign_fg }}><span style={{ '--n': Math.max(8, String(s.name).length) } as any}>{s.name || 'Tên shop'}</span></span>

/** Mặt tiền shop: biển hiệu, mái hiên, quầy hàng sau cửa cuốn */
export function ShopFront({ s, goods, i = 0, plain }: { s: Row; goods: Row[]; i?: number; plain?: boolean }) {
  const stripe = s.sign_bg.toLowerCase() === '#ffffff' ? s.sign_fg : s.sign_bg
  const front = <>
    <Sign s={s} />
    <span className="awning" style={{ '--s': stripe } as any} />
    <span className="bay" style={{ '--s': stripe, '--i': i } as any}>
      <span className="shelf">{goods.slice(0, 3).map((g, k) => <Pic key={k} p={g} bare />)}</span>
      <span className={`shutter ${s.is_open === 0 ? 'down' : ''}`}>{s.is_open === 0 && <b>Đóng cửa</b>}</span>
      {s.live_id && <span className="live-tag">Đang live</span>}
    </span>
  </>
  if (plain) return <div className="front">{front}</div>
  return <Link className="front" to={s.live_id ? `/live/${s.live_id}` : `/s/${s.slug}`} aria-label={s.live_id ? `${s.name}, đang live` : s.name}>{front}</Link>
}

export function ProductCard({ p }: { p: Row }) {
  return <Link className="product" to={`/p/${p.id}`}>
    <span className="pic"><Pic p={p} />{p.stock === 0 && <span className="sold-out">Hết hàng</span>}</span>
    <span className="name">{p.name}</span>
    <span className="price">{p.price_max > p.price ? 'Từ ' : ''}{vnd(p.price)}</span>
    <span className="meta"><Stars n={p.rating} count={p.rating_count} />{p.sold > 0 && <span className="muted">Đã bán {p.sold}</span>}</span>
    <span className="muted shop">{p.shop_name}</span>
  </Link>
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
export function useTitle(t: string) { useEffect(() => { document.title = t ? `${t} | Treyorder` : 'Treyorder: mở quầy online cho shop nhỏ' }, [t]) }

/** Chạy một việc gửi lên máy chủ, khoá nút khi đang chạy, giữ lại lỗi để hiện */
export function useAct() {
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const act = async (fn: () => Promise<unknown>) => { setBusy(true); setError(''); try { await fn() } catch (e) { setError(e instanceof Error ? e.message : 'Có lỗi xảy ra') } finally { setBusy(false) } }
  return { busy, error, act, setError }
}

export const PALETTES = [['#c8281c', '#FFE98A'], ['#1d3f8f', '#ffffff'], ['#ffffff', '#c8281c'], ['#17606b', '#f7f1d5'], ['#ffd021', '#1b1b1b'], ['#1f7a4d', '#fff27a'], ['#8c2f5e', '#ffe3c9'], ['#20242b', '#ffc62b']]
export function SignFields({ v, set }: { v: Row; set: (p: Row) => void }) {
  const id = useId()
  return <>
    <Field label="Tên trên biển"><input value={v.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} placeholder="Ví dụ: Chè Bà Tám" required /></Field>
    <fieldset className="swatches"><legend>Màu biển</legend>{PALETTES.map(([bg, fg], i) => <label key={bg}><input type="radio" name={id + 'c'} checked={v.sign_bg === bg} onChange={() => set({ sign_bg: bg, sign_fg: fg })} /><span style={{ background: bg, color: fg }} aria-hidden="true">Aa</span><span className="sr">Màu {i + 1}</span></label>)}</fieldset>
    <fieldset className="fonts"><legend>Kiểu chữ</legend>{Object.entries(FONTS).map(([k, n]) => <label key={k}><input type="radio" name={id + 'f'} checked={v.sign_font === k} onChange={() => set({ sign_font: k })} /><span className={`f-${k}`}>{n}</span></label>)}</fieldset>
    <Field label="Ngành hàng"><select value={v.kind} onChange={(e) => set({ kind: e.target.value })}>{Object.entries(KINDS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></Field>
  </>
}
export const DEMO_GOODS: Record<string, string[]> = { food: ['pho', 'banh-mi', 'ca-phe'], fashion: ['ao-thun', 'vay', 'so-mi'], grocery: ['nuoc-mam', 'gao', 'non-la'], craft: ['am-tra', 'binh-hoa', 'to-gom'] }
export const uploadImage = async (f: File) => (await api('/shop/upload', f)).url as string
