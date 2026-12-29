// Cấu hình giao diện cửa hàng riêng. Tệp này không đụng tới Node hay cơ sở dữ liệu vì trình duyệt cũng dùng.
type Row = Record<string, any>

export const LAYOUTS: Record<string, { name: string; note: string }> = {
  quay: { name: 'Quầy hàng', note: 'Ảnh bìa lớn, hàng xếp lưới. Hợp mọi ngành' },
  tapchi: { name: 'Tạp chí', note: 'Ảnh to, ít chữ. Hợp quần áo, đồ thủ công' },
  thucdon: { name: 'Thực đơn', note: 'Danh sách gọn theo nhóm. Hợp quán ăn, tạp hoá' },
}
export const TONES: Record<string, string> = { sang: 'Trắng', nhat: 'Nhạt theo màu shop', toi: 'Tối' }
export const BLOCKS: Record<string, string> = { hang: 'Hàng đang bán', voucher: 'Voucher', live: 'Lịch live', 'danh-gia': 'Đánh giá của khách', 'gioi-thieu': 'Giới thiệu shop', 'lien-he': 'Liên hệ' }
export type Site = { layout: string; tone: string; accent: string; headline: string; about: string; notice: string; phone: string; blocks: string[] }

/** Màu chính lấy từ màu đại diện; nền gần trắng thì lấy màu chữ, vì nút màu trắng sẽ chìm */
export const ownColor = (s: Row): string => [s.sign_bg, s.sign_fg].find((c) => /^#[0-9a-f]{6}$/i.test(c) && contrast(c, '#ffffff') >= 1.4) ?? '#2637f5'
/** Kiểu trang ban đầu theo ngành, chủ shop chưa chỉnh gì vẫn có cửa hàng dùng được */
export const defaultSite = (s: Row): Site => ({ layout: ({ food: 'thucdon', fashion: 'tapchi', craft: 'tapchi' } as Row)[s.kind] ?? 'quay', tone: 'sang', accent: ownColor(s), headline: '', about: '', notice: '', phone: '', blocks: Object.keys(BLOCKS) })
export function siteOf(s: Row): Site {
  let saved: Row = {}
  try { saved = typeof s.site === 'string' ? JSON.parse(s.site || '{}') : s.site ?? {} } catch { /* dữ liệu hỏng thì về mặc định */ }
  return { ...defaultSite(s), ...saved }
}

/* ---------- màu ---------- */
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const hex = (c: number[]) => '#' + c.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('')
const lum = (h: string) => { const [r, g, b] = rgb(h).map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)) }
/** Chữ trên nền màu shop: trắng hoặc đen, bên nào rõ hơn */
export const onColor = (h: string) => (contrast(h, '#ffffff') >= 4.5 || contrast(h, '#ffffff') > contrast(h, '#14151c') ? '#ffffff' : '#14151c')
/** Kéo màu shop về phía đậm hoặc nhạt tới khi đọc được trên nền */
export function readable(h: string, bg: string) {
  const to = lum(bg) > 0.4 ? '#000000' : '#ffffff'
  for (let t = 0; t < 1; t += 0.06) { const c = mix(h, to, t); if (contrast(c, bg) >= 4.5) return c }
  return to
}
export function palette(s: Site): Record<string, string> {
  const dark = s.tone === 'toi', bg = dark ? mix('#111217', s.accent, 0.06) : s.tone === 'nhat' ? mix('#ffffff', s.accent, 0.07) : '#ffffff', ink = dark ? '#f6f6f8' : '#14151c'
  // Màu quá gần nền thì nút chìm mất, nên đẩy màu nút ra xa nền
  const main = contrast(s.accent, bg) >= 1.6 ? s.accent : readable(s.accent, bg)
  return { '--c': main, '--c-on': onColor(main), '--c-chu': readable(s.accent, bg), '--bg': bg, '--bg-2': mix(bg, dark ? '#ffffff' : s.tone === 'nhat' ? s.accent : '#14151c', dark ? 0.08 : 0.05), '--chu-1': ink, '--chu-2': mix(ink, bg, dark ? 0.3 : 0.28), '--ke-1': mix(bg, ink, 0.16) }
}
