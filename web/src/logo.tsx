// Làm logo cho shop: chọn hình, chọn kiểu, máy vẽ bằng canvas. Hình là Fluent Emoji của Microsoft (giấy phép MIT).
import { Upload, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { img, type Row } from './lib.ts'
import { Err, uploadImage, useAct } from './ui.tsx'

const ICONS: Record<string, [string, string][]> = {
  food: [['steaming-bowl', 'Món nước'], ['pot-of-food', 'Nồi, lẩu'], ['bento-box', 'Cơm hộp'], ['baguette-bread', 'Bánh mì'], ['cooked-rice', 'Cơm'], ['curry-rice', 'Cà ri'], ['shrimp', 'Tôm'], ['crab', 'Cua'], ['fish', 'Cá'], ['cut-of-meat', 'Thịt'], ['poultry-leg', 'Đùi gà'], ['fire', 'Ngọn lửa'], ['hot-beverage', 'Cà phê'], ['bubble-tea', 'Trà sữa'], ['teacup-without-handle', 'Trà'], ['shaved-ice', 'Chè, đá bào'], ['ice-cream', 'Kem'], ['shortcake', 'Bánh kem'], ['cookie', 'Bánh quy']],
  fashion: [['dress', 'Váy'], ['t-shirt', 'Áo thun'], ['womans-clothes', 'Áo kiểu'], ['jeans', 'Quần'], ['running-shoe', 'Giày'], ['handbag', 'Túi xách'], ['backpack', 'Balo'], ['ring', 'Nhẫn'], ['glasses', 'Kính'], ['thread', 'Chỉ may'], ['scissors', 'Kéo']],
  grocery: [['egg', 'Trứng'], ['honey-pot', 'Mật ong'], ['mango', 'Xoài'], ['watermelon', 'Dưa hấu'], ['leafy-green', 'Rau']],
  craft: [['amphora', 'Bình gốm'], ['potted-plant', 'Chậu cây'], ['bouquet', 'Bó hoa'], ['books', 'Sách'], ['teddy-bear', 'Gấu bông'], ['red-paper-lantern', 'Đèn lồng']],
  all: [['lotus', 'Sen'], ['hibiscus', 'Dâm bụt'], ['sunflower', 'Hướng dương'], ['rooster', 'Gà trống'], ['cat-face', 'Mèo'], ['crown', 'Vương miện']],
}
const STYLES = [['dau', 'Con dấu'], ['nang', 'Tia nắng'], ['bang', 'Băng tên'], ['gach', 'Gạch bông'], ['chu', 'Chữ cái'], ['tron', 'Chỉ hình']] as const
type Style = (typeof STYLES)[number][0]
const FACE: Record<string, string> = { bungee: 'Bungee', pacifico: 'Pacifico', paytone: '"Paytone One"', lobster: 'Lobster' }
const N = 512, C = N / 2

let pack: Promise<Record<string, string>> | null = null
/** Cả bộ hình nằm trong một tệp, chỉ tải khi mở phần làm logo */
const icons = () => (pack ??= fetch(img('/hinh.json')).then((r) => r.json()).then((d) => Object.fromEntries(Object.entries(d as Record<string, string>).map(([k, v]) => [k, 'data:image/svg+xml,' + encodeURIComponent(v)]))).catch((e) => { pack = null; throw e }))
const picture = async (name: string) => { const i = new Image(); i.src = (await icons())[name]; await i.decode(); return i }
const mix = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')

async function draw(cv: HTMLCanvasElement, style: Style, icon: string, s: Row) {
  const face = FACE[s.sign_font] ?? FACE.paytone, name = (String(s.name).trim() || 'Tên shop').normalize('NFC')
  const [pic] = await Promise.all([picture(icon), document.fonts.load(`60px ${face}`, name), document.fonts.load('60px "Paytone One"', name)])
  const g = cv.getContext('2d')!, bg = s.sign_bg as string, fg = s.sign_fg as string, deep = mix(bg, '#000000', 0.24), lift = mix(bg, '#ffffff', 0.16)
  const disc = (r: number, fill: string) => { g.beginPath(); g.arc(C, C, r, 0, 7); g.fillStyle = fill; g.fill() }
  const ring = (r: number, w: number, color: string) => { g.beginPath(); g.arc(C, C, r, 0, 7); g.lineWidth = w; g.strokeStyle = color; g.stroke() }
  const shade = () => { const x = g.createRadialGradient(C, C * 0.7, 20, C, C, C); x.addColorStop(0, lift); x.addColorStop(1, bg); return x as unknown as string }
  const place = (x: number, y: number, w: number) => { g.save(); g.shadowColor = '#0006'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.drawImage(pic, x - w / 2, y - w / 2, w, w); g.restore() }
  /** Chữ vừa bề rộng w, tối đa hai dòng */
  const write = (y: number, w: number, max: number, color: string, f = face) => {
    const words = name.split(/\s+/), wide = (l: string[]) => { g.font = `100px ${f}`; return Math.max(...l.map((t) => g.measureText(t).width)) }
    let lines = [name]
    for (let i = 1; i < words.length; i++) { const l = [words.slice(0, i).join(' '), words.slice(i).join(' ')]; if ((w / wide([name])) * 100 < max * 0.62 && wide(l) < wide(lines)) lines = l }
    const size = Math.min(max / (lines.length > 1 ? 1.35 : 1), (w / wide(lines)) * 100)
    g.font = `${size}px ${f}`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'
    lines.forEach((t, i) => g.fillText(t, C, y + (i - (lines.length - 1) / 2) * size * 1.12))
  }
  /** Chữ in hoa uốn theo vòng tròn */
  const arc = (text: string, r: number, max: number, spread: number, color: string) => {
    let size = max
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color
    const w = () => { g.font = `${size}px "Paytone One"`; return [...text].map((c) => g.measureText(c).width + size * 0.06) }
    while (size > 16 && w().reduce((a, b) => a + b, 0) / r > spread) size -= 1
    const l = w(); let a = -l.reduce((x, y) => x + y, 0) / r / 2
    ;[...text].forEach((c, i) => { a += l[i] / r / 2; g.save(); g.translate(C, C); g.rotate(a); g.fillText(c, 0, -r); g.restore(); a += l[i] / r / 2 })
  }
  g.clearRect(0, 0, N, N)
  if (style === 'dau') {
    disc(252, fg); disc(240, shade()); disc(147, '#fffaf0'); ring(149, 6, fg); arc(name.toUpperCase(), 194, 62, 4.3, fg); place(C, C, 220)
    for (const x of [-0.34, 0, 0.34]) { g.beginPath(); g.arc(C + 195 * Math.sin(x), C + 195 * Math.cos(x), x ? 7 : 11, 0, 7); g.fillStyle = fg; g.fill() }
  } else if (style === 'nang') {
    g.save(); g.beginPath(); g.arc(C, C, 250, 0, 7); g.clip(); g.fillStyle = bg; g.fillRect(0, 0, N, N); g.fillStyle = mix(bg, fg, 0.2)
    for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(C, 215); g.arc(C, 215, 520, (i * Math.PI) / 8, ((i + 0.5) * Math.PI) / 8); g.fill() }
    g.fillStyle = deep; g.beginPath(); g.ellipse(C, 560, 420, 245, 0, 0, 7); g.fill(); g.restore(); ring(244, 11, fg); place(C, 184, 236); write(396, 330, 82, fg)
  } else if (style === 'bang') {
    disc(238, shade()); ring(222, 4, fg); place(C, 196, 246); const y = 300, h = 122
    g.fillStyle = mix(fg, '#000000', 0.35); for (const k of [-1, 1]) { g.beginPath(); g.moveTo(C + k * 196, y + 24); g.lineTo(C + k * 256, y + 24); g.lineTo(C + k * 236, y + 24 + h / 2); g.lineTo(C + k * 256, y + 24 + h); g.lineTo(C + k * 196, y + 24 + h); g.fill() }
    g.save(); g.shadowColor = '#0007'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = fg; g.fillRect(C - 226, y, 452, h); g.restore(); write(y + h / 2 + 3, 404, 84, bg)
  } else if (style === 'gach') {
    g.save(); g.beginPath(); g.roundRect(6, 6, 500, 500, 92); g.clip(); g.fillStyle = shade(); g.fillRect(0, 0, N, N); g.strokeStyle = mix(bg, fg, 0.26); g.lineWidth = 6
    for (let x = 0; x <= 8; x++) for (let y = 0; y <= 8; y++) { g.beginPath(); g.arc(x * 64, y * 64, 44, 0, 7); g.stroke() }
    g.fillStyle = bg; g.beginPath(); g.roundRect(44, 44, 424, 424, 62); g.fill(); g.strokeStyle = fg; g.lineWidth = 6; g.stroke(); g.restore(); place(C, 194, 228); write(382, 366, 84, fg)
  } else if (style === 'chu') {
    disc(250, fg); disc(234, shade()); const w = name.split(/\s+/), t = (w.length > 1 ? w.at(-2)![0] + w.at(-1)![0] : w[0].slice(0, 1)).toUpperCase()
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let z = 260; do { z -= 6; g.font = `${z}px ${face}` } while (g.measureText(t).width > 330); g.save(); g.shadowColor = deep; g.shadowOffsetY = 9; g.fillText(t, C, C + 6); g.restore(); place(388, 384, 178)
  } else { disc(250, fg); disc(232, shade()); disc(196, '#fffaf0'); place(C, C, 300) }
}

/** Ảnh máy khách chọn: thu nhỏ còn 512 điểm, bỏ luôn thông tin vị trí chụp nằm trong tệp */
async function shrink(f: File) {
  const b = await createImageBitmap(f).catch(() => { throw new Error('Không đọc được ảnh này. Chọn ảnh PNG, JPG hoặc WebP') }), k = Math.min(1, N / Math.max(b.width, b.height)), c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height)
  return c.toDataURL('image/png')
}
/** Logo vừa làm còn nằm trong trình duyệt, tới lúc lưu shop mới gửi lên máy chủ */
export async function saveLogo(v: Row): Promise<Row> {
  if (!v.logo?.startsWith('data:')) return v
  const bin = atob(v.logo.split(',')[1]), b = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return { ...v, logo: await uploadImage(new File([b], 'logo.png', { type: 'image/png' })) }
}
export const logoSrc = (l: string) => (l.startsWith('data:') ? l : img(l))

function Option({ style, name, icon, v, on, pick }: { style: Style; name: string; icon: string; v: Row; on: boolean; pick: (png: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), { name: shop, sign_bg, sign_fg, sign_font } = v
  useEffect(() => {
    let ok = true
    const t = setTimeout(async () => { const c = document.createElement('canvas'); c.width = c.height = N; await draw(c, style, icon, { name: shop, sign_bg, sign_fg, sign_font }).catch(() => {}); if (!ok || !ref.current) return; const g = ref.current.getContext('2d')!; g.clearRect(0, 0, N, N); g.drawImage(c, 0, 0); if (on) pick(ref.current.toDataURL('image/png')) }, 120)
    return () => { ok = false; clearTimeout(t) }
  }, [style, icon, shop, sign_bg, sign_fg, sign_font, on])
  return <button type="button" aria-pressed={on} onClick={() => pick('')}><canvas ref={ref} width={N} height={N} aria-hidden="true" /><span>{name}</span></button>
}
export function LogoField({ v, set }: { v: Row; set: (p: Row) => void }) {
  const list = [...(ICONS[v.kind] ?? []), ...ICONS.all], [icon, setIcon] = useState(''), [style, setStyle] = useState<Style | ''>(''), [open, setOpen] = useState(false), { busy, error, act } = useAct()
  const [pics, setPics] = useState<Record<string, string>>({})
  useEffect(() => { if (open) icons().then(setPics, () => {}) }, [open])
  const now = list.some(([k]) => k === icon) ? icon : list[0][0]
  return <fieldset className="logo-field"><legend>Logo của shop</legend>
    <div className="logo-now">{v.logo && <img src={logoSrc(v.logo)} alt="Logo đang dùng" />}<div className="row">
      <label className="btn quiet"><Upload size={18} aria-hidden="true" /> {busy ? 'Đang đọc ảnh…' : 'Tải logo có sẵn'}<input className="sr" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) act(async () => { const logo = await shrink(f); setStyle(''); set({ logo }) }) }} /></label>
      <button type="button" className="btn quiet" aria-expanded={open} onClick={() => { setOpen(!open); if (!open && !v.logo) setStyle('dau') }}>{open ? 'Đóng phần làm logo' : 'Làm logo mới'}</button>
      {v.logo && <button type="button" className="link" onClick={() => { setStyle(''); set({ logo: '' }) }}><X size={16} aria-hidden="true" /> Bỏ logo</button>}</div></div>
    <Err>{error}</Err>
    {open && <div className="logo-make"><div className="logo-icons" role="group" aria-label="Chọn hình">{list.map(([k, n]) => <button type="button" key={k} aria-label={n} title={n} aria-pressed={k === now} onClick={() => { setIcon(k); if (!style) setStyle('dau') }}>{pics[k] && <img src={pics[k]} alt="" />}</button>)}</div>
      <div className="logo-styles" role="group" aria-label="Chọn kiểu logo">{STYLES.map(([k, n]) => <Option key={k} style={k} name={n} icon={now} v={v} on={style === k} pick={(png) => (png ? set({ logo: png }) : setStyle(k))} />)}</div>
      <p className="muted">Logo dùng tên, màu và kiểu chữ bạn chọn ở trên.{style && v.logo && <> <a href={logoSrc(v.logo)} download="logo.png">Tải logo về máy</a></>}</p></div>}
    <small>Chỉ dùng logo của bạn. Logo, nhãn hiệu của người khác sẽ bị gỡ.</small>
  </fieldset>
}
