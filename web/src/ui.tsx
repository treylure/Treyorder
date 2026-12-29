import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ImagePlus, LoaderCircle, X } from 'lucide-react'
import { api, img, num } from './lib.ts'

export const Logo = () => <span className="logo"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="var(--do)" /><path d="M6 10h20v5H18.6v11h-5.2V15H6z" fill="#fff" /><path d="M6 6h20v2.6H6z" fill="#cfe8ff" /></svg>Treyorder</span>
export const Err = ({ children }: { children?: ReactNode }) => (children ? <p className="err" role="alert">{children}</p> : null)
export const Wait = () => <p className="wait" role="status"><LoaderCircle aria-hidden="true" />Đang tải</p>
export function Load<T = any>({ q, children }: { q: { data?: T; error?: string; reload: () => void }; children: (d: T) => ReactNode }) {
  if (q.error) return <div className="empty"><p>{q.error}</p><button className="btn" onClick={q.reload}>Tải lại</button></div>
  return q.data === undefined ? <Wait /> : <>{children(q.data)}</>
}
export const Field = ({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) => <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
/** Ô nhập số có dấu chấm hàng nghìn */
export function Num({ value, onChange, unit, ...rest }: { value: number; onChange: (n: number) => void; unit?: string } & Omit<React.ComponentProps<'input'>, 'value' | 'onChange'>) {
  return <span className="num-in"><input {...rest} inputMode="numeric" value={value ? num(value) : ''} placeholder="0" onChange={(e) => onChange(Math.min(999999999, Number(e.target.value.replace(/\D/g, '')) || 0))} />{unit && <i>{unit}</i>}</span>
}
export const Check = ({ on, set, children }: { on: boolean; set: (b: boolean) => void; children: ReactNode }) => <label className="check"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} /><span>{children}</span></label>
export function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const r = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = r.current!; if (!d.open) d.showModal(); return () => d.close() }, [])
  return <dialog ref={r} aria-label={title} onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => e.target === r.current && close()}><div><header><h2>{title}</h2><button type="button" className="ico" aria-label="Đóng" onClick={close}><X size={20} /></button></header>{children}</div></dialog>
}
/** Nút cho việc không lấy lại được: hỏi trong hộp thoại rồi mới làm */
export function Ask({ title, text, yes, act, children, className = 'btn' }: { title: string; text: ReactNode; yes: string; act: () => unknown; children: ReactNode; className?: string }) {
  const [on, set] = useState(false)
  return <><button type="button" className={className} onClick={() => set(true)}>{children}</button>{on && <Dialog title={title} close={() => set(false)}><p>{text}</p><p className="row end"><button type="button" className="btn" onClick={() => set(false)}>Không</button><button type="button" className="btn bad" onClick={async () => { await act(); set(false) }}>{yes}</button></p></Dialog>}</>
}
async function shrink(f: File): Promise<Blob> {
  if (!/^image\//.test(f.type) || f.type === 'image/gif') return f
  try {
    const b = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(b.width, b.height)); if (k === 1 && f.size < 6e5 && /jpeg|png|webp/.test(f.type)) return f
    const c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height)
    return (await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/webp', .86))) ?? f
  } catch { return f }
}
export const upload = async (f: File) => (await api('/admin/upload', await shrink(f))).url as string
export function ImageIn({ value, set, label = 'Tải ảnh lên', fit }: { value: string; set: (u: string) => void; label?: string; fit?: boolean }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  return <div className="image-in"><label className={fit ? 'drop fit' : 'drop'}>{value ? <img src={img(value)} alt="" /> : <span>{busy ? <LoaderCircle className="spin" /> : <ImagePlus />}{busy ? 'Đang tải' : label}</span>}<input type="file" accept="image/*" aria-label={label} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; setBusy(true); setErr(''); try { set(await upload(f)) } catch (x) { setErr((x as Error).message) } finally { setBusy(false) } }} /></label>{value && <button type="button" className="text" onClick={() => set('')}>Bỏ ảnh</button>}<Err>{err}</Err></div>
}
const ART = [<path key="a" d="M34 28 50 20q10 9 20 0l16 8 10 18-14 7v42H38V53l-14-7z" />, <><path d="M30 44h60l5 52H25z" /><path d="M44 52V36a16 16 0 0 1 32 0v16" fill="none" /></>, <><path d="M50 20h20v16l8 12v50H42V48l8-12z" /><path d="M42 62h36v20H42z" fill="var(--art2)" /></>, <><path d="M30 40h48v38a14 14 0 0 1-14 14H44a14 14 0 0 1-14-14z" /><path d="M78 48h8a10 10 0 0 1 0 24h-8" fill="none" /></>]
/** Hình thay chỗ khi chưa có ảnh */
export const Art = ({ n = 0 }: { n?: number }) => <span className="art" aria-hidden="true"><svg viewBox="0 0 120 120">{ART[n % 4]}</svg></span>
export const Pic = ({ src, n, alt = '' }: { src?: string; n?: number; alt?: string }) => (src && img(src) ? <img src={img(src)} alt={alt} loading="lazy" /> : <Art n={n} />)
