// Logo của shop: chủ shop tải logo thật của mình lên
import { Upload, X } from 'lucide-react'
import { img, type Row } from './lib.ts'
import { Err, uploadImage, useAct } from './ui.tsx'

/** Ảnh máy khách chọn: thu nhỏ còn 512 điểm, bỏ luôn thông tin vị trí chụp nằm trong tệp */
async function shrink(f: File) {
  const b = await createImageBitmap(f).catch(() => { throw new Error('Không đọc được ảnh này. Chọn ảnh PNG, JPG hoặc WebP') }), k = Math.min(1, 512 / Math.max(b.width, b.height)), c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height)
  return c.toDataURL('image/png')
}
/** Logo chọn xong còn nằm trong trình duyệt, tới lúc lưu shop mới gửi lên máy chủ */
export async function saveLogo(v: Row): Promise<Row> {
  if (!v.logo?.startsWith('data:')) return v
  const bin = atob(v.logo.split(',')[1]), b = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return { ...v, logo: await uploadImage(new File([b], 'logo.png', { type: 'image/png' })) }
}
export const logoSrc = (l: string) => (l.startsWith('data:') ? l : img(l))

export function LogoField({ v, set }: { v: Row; set: (p: Row) => void }) {
  const { busy, error, act } = useAct()
  return <fieldset className="logo-field"><legend>Logo của shop</legend>
    <div className="logo-now">{v.logo && <img src={logoSrc(v.logo)} alt="Logo đang dùng" />}<div className="row">
      <label className="btn quiet"><Upload size={18} aria-hidden="true" /> {busy ? 'Đang đọc ảnh…' : v.logo ? 'Đổi logo' : 'Tải logo của shop lên'}<input className="sr" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) act(async () => { set({ logo: await shrink(f) }) }) }} /></label>
      {v.logo && <button type="button" className="link" onClick={() => set({ logo: '' })}><X size={16} aria-hidden="true" /> Bỏ logo</button>}</div></div>
    <Err>{error}</Err>
    <small>Chỉ dùng logo của bạn. Logo, nhãn hiệu của người khác sẽ bị gỡ.</small>
  </fieldset>
}
