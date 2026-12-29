import { COVERS } from './photos.ts'
// Giao diện web của shop. Dùng chung cho máy chủ và trình duyệt, nên không gọi hàm nào của Node.
export type Section = { id: string; type: SectionType; hidden?: boolean; set: Record<string, any> }
export type Theme = { preset: PresetId; bg: string; ink: string; accent: string; font: FontId; notice: string; sections: Section[] }
export type SectionType = 'banner' | 'products' | 'collections' | 'story' | 'text' | 'faq' | 'contact'
export type PresetId = 'pho' | 'lua' | 'cho' | 'dem'
export type FontId = 'archivo' | 'lora' | 'playfair' | 'nunito'

export const FONTS: Record<FontId, { name: string; css: string }> = {
  archivo: { name: 'Archivo, gọn và chắc', css: "'Archivo Variable', system-ui, sans-serif" },
  nunito: { name: 'Nunito, tròn và thân thiện', css: "'Nunito Variable', system-ui, sans-serif" },
  lora: { name: 'Lora, có chân, dễ đọc', css: "'Lora Variable', Georgia, serif" },
  playfair: { name: 'Playfair Display, sang và mảnh', css: "'Playfair Display Variable', Georgia, serif" },
}
export const PRESETS: Record<PresetId, { name: string; note: string; bg: string; ink: string; accent: string; font: FontId }> = {
  pho: { name: 'Phố', note: 'Chữ lớn, đen trắng, để ảnh nói. Hợp thời trang, giày, phụ kiện.', bg: '#ffffff', ink: '#16181d', accent: '#16181d', font: 'archivo' },
  lua: { name: 'Lụa', note: 'Nhiều khoảng trắng, ảnh đứng. Hợp mỹ phẩm, trang sức, đồ thiết kế.', bg: '#fbf9fa', ink: '#2b2127', accent: '#6b3450', font: 'playfair' },
  cho: { name: 'Chợ', note: 'Bày được nhiều hàng, giá nổi. Hợp đồ ăn, tạp hoá, đồ gia dụng.', bg: '#ffffff', ink: '#2a1a12', accent: '#c23b12', font: 'nunito' },
  dem: { name: 'Đêm', note: 'Nền tối, sản phẩm nổi bật. Hợp đồ điện tử, cà phê, đồ nam.', bg: '#14161a', ink: '#f1efe9', accent: '#e9b44c', font: 'archivo' },
}
type Kind = 'line' | 'text' | 'image' | 'collection' | 'pick' | 'faq'
export const SECTIONS: Record<SectionType, { name: string; fields: { k: string; n: string; kind: Kind; opts?: [string, string][] }[]; set: Record<string, any> }> = {
  banner: { name: 'Ảnh bìa', set: { title: 'Hàng mới về', text: 'Xem những món vừa lên kệ.', button: 'Xem hàng', link: '/tat-ca', image: '', look: 'phu' }, fields: [
    { k: 'title', n: 'Tiêu đề', kind: 'line' }, { k: 'text', n: 'Câu phụ', kind: 'text' }, { k: 'button', n: 'Chữ trên nút', kind: 'line' }, { k: 'link', n: 'Nút dẫn tới', kind: 'line' }, { k: 'image', n: 'Ảnh', kind: 'image' }, { k: 'look', n: 'Bố cục', kind: 'pick', opts: [['phu', 'Ảnh phủ kín'], ['canh', 'Ảnh một bên']] }] },
  products: { name: 'Sản phẩm', set: { title: 'Sản phẩm', collection: 0, count: 8 }, fields: [
    { k: 'title', n: 'Tiêu đề', kind: 'line' }, { k: 'collection', n: 'Lấy từ', kind: 'collection' }, { k: 'count', n: 'Số món', kind: 'pick', opts: [['4', '4 món'], ['8', '8 món'], ['12', '12 món']] }] },
  collections: { name: 'Bộ sưu tập', set: { title: 'Mua theo nhóm' }, fields: [{ k: 'title', n: 'Tiêu đề', kind: 'line' }] },
  story: { name: 'Ảnh kèm chữ', set: { title: 'Về chúng tôi', text: 'Kể ngắn gọn shop bán gì, làm ra sao, vì sao khách nên mua.', image: '', side: 'trai' }, fields: [
    { k: 'title', n: 'Tiêu đề', kind: 'line' }, { k: 'text', n: 'Nội dung', kind: 'text' }, { k: 'image', n: 'Ảnh', kind: 'image' }, { k: 'side', n: 'Ảnh nằm bên', kind: 'pick', opts: [['trai', 'Trái'], ['phai', 'Phải']] }] },
  text: { name: 'Đoạn chữ', set: { title: '', text: 'Viết điều bạn muốn khách đọc.' }, fields: [{ k: 'title', n: 'Tiêu đề', kind: 'line' }, { k: 'text', n: 'Nội dung', kind: 'text' }] },
  faq: { name: 'Hỏi đáp', set: { title: 'Câu hỏi thường gặp', items: [{ q: 'Bao lâu thì nhận được hàng?', a: 'Ghi thời gian giao của shop ở đây.' }] }, fields: [{ k: 'title', n: 'Tiêu đề', kind: 'line' }, { k: 'items', n: 'Câu hỏi', kind: 'faq' }] },
  contact: { name: 'Liên hệ', set: { title: 'Liên hệ', text: 'Gọi hoặc ghé shop.' }, fields: [{ k: 'title', n: 'Tiêu đề', kind: 'line' }, { k: 'text', n: 'Câu phụ', kind: 'text' }] },
}
export function newTheme(shop: string): Theme {
  const { name: _, note: __, ...look } = PRESETS.pho
  return { preset: 'pho', ...look, notice: '', sections: [
    { id: 'a1', type: 'banner', set: { ...SECTIONS.banner.set, title: shop, text: 'Cửa hàng vừa mở. Mời bạn xem hàng.', image: '/anh/' + COVERS[0] } },
    { id: 'a2', type: 'products', set: { ...SECTIONS.products.set } },
    { id: 'a3', type: 'contact', set: { ...SECTIONS.contact.set } }] }
}
const lum = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05) }
const mix = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')
/** Dịch màu về phía đen hoặc trắng tới khi đọc được trên nền */
function readable(c: string, on: string, min = 4.5) { const to = lum(on) > .18 ? '#000000' : '#ffffff'; for (let t = 0; t <= 1; t += .05) { const m = mix(c, to, t); if (contrast(m, on) >= min) return m } return to }
/** Biến CSS cho web của shop. Shop chọn màu nào thì chữ vẫn đọc được */
export function vars(t: Theme): Record<string, string> {
  const ink = readable(t.ink, t.bg, 7), on = contrast('#ffffff', t.accent) >= contrast('#111111', t.accent) ? '#ffffff' : '#111111'
  const acc = readable(t.accent, on), bg2 = mix(t.bg, ink, .05)
  return { '--bg': t.bg, '--bg2': bg2, '--line': mix(t.bg, ink, .14), '--tint': mix(t.bg, t.accent, lum(t.bg) < .2 ? .1 : .12), '--ink': ink, '--ink2': readable(mix(ink, t.bg, .35), bg2), '--acc': acc, '--on': on, '--acct': readable(t.accent, bg2), '--font': FONTS[t.font].css, '--body': FONTS[t.font === 'playfair' ? 'lora' : t.font].css }
}
export const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '')
